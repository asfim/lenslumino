<?php

namespace App\Services;

use App\Models\AccountTxn;
use App\Models\AuditLog;
use App\Models\Client;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\Quotation;
use App\Models\User;
use App\Support\Bangla;
use Illuminate\Support\Facades\DB;

/** Quotation → booking → advance → sale, and what happens when that goes wrong. */
class SalesFlow
{
    public function __construct(private Production $production) {}

    /** A confirmed quotation is a booking: it creates the client code and both invoices. */
    public function confirm(Quotation $quotation, string $by): Client
    {
        return DB::transaction(function () use ($quotation, $by) {
            $quotation = Quotation::lockForUpdate()->findOrFail($quotation->id);

            if ($quotation->status === Quotation::CONFIRMED) {
                return $quotation->client;
            }

            $total = $quotation->total();
            $advance = (int) round($total / 2);
            $quotation->update(['status' => Quotation::CONFIRMED, 'accepted_at' => now(), 'accepted_by' => $by]);

            $client = Client::create([
                'number' => max(1000, (int) Client::lockForUpdate()->max('number')) + 1,
                'lead_id' => $quotation->lead_id,
                'quotation_id' => $quotation->id,
                'member_id' => $quotation->member_id,
                'joined_at' => now(),
            ]);
            $quotation->invoices()->createMany([
                [
                    'client_id' => $client->id, 'installment' => 1, 'amount' => $advance,
                    'status' => $by === 'client' ? Invoice::SEEN : Invoice::SENT,
                    'issued_at' => now(), 'due_at' => now()->addDays(3),
                ],
                ['client_id' => $client->id, 'installment' => 2, 'amount' => $total - $advance, 'status' => Invoice::NOT_SENT],
            ]);

            $this->moveLead($quotation->lead, Lead::PROPOSED);
            $quotation->lead->timeline($by === 'client'
                ? 'বুকিং: ক্লায়েন্ট লিংক থেকে কোটেশন কনফার্ম করেছেন, ক্লায়েন্ট কোড '.$client->code
                : 'বুকিং: কোটেশন কনফার্ম, ক্লায়েন্ট কোড '.$client->code.'। অ্যাডভান্স এলে সেল গোনা হবে');
            AuditLog::record('বুকিং: '.$quotation->lead->business.' · '.Bangla::money($total), $by === 'client' ? 'ক্লায়েন্ট' : null);

            return $client;
        });
    }

    /** The client (or a member on their behalf) reports a payment. It still needs checking. */
    public function reportPayment(Invoice $invoice, int $method, string $trxId, ?string $screenshot): Invoice
    {
        return DB::transaction(function () use ($invoice, $method, $trxId, $screenshot) {
            $invoice = Invoice::lockForUpdate()->findOrFail($invoice->id);
            abort_unless($invoice->isOpen(), 422, 'এই ইনভয়েসে এখন পেমেন্ট জমা দেওয়া যাবে না');

            $trxId = strtoupper(trim($trxId));
            abort_if(
                $trxId !== '' && Invoice::where('trx_id', $trxId)->whereKeyNot($invoice->id)->whereIn('status', [Invoice::CHECKING, Invoice::PAID])->exists(),
                422, 'এই TrxID আগেই আরেকটা পেমেন্টে ব্যবহার হয়েছে। নম্বরটা মিলিয়ে দেখুন'
            );

            $invoice->update([
                'status' => Invoice::CHECKING, 'method' => $method, 'trx_id' => $trxId ?: null,
                'screenshot' => $screenshot ?? $invoice->screenshot,
            ]);
            $invoice->quotation->lead->timeline('পেমেন্টের তথ্য জমা হয়েছে: '.$invoice->number().($trxId ? ' · TrxID '.$trxId : ''));

            return $invoice;
        });
    }

    /** "টাকা পেয়েছি". For the advance this is the moment a booking becomes a sale. */
    public function confirmPayment(Invoice $invoice, User $user): string
    {
        return DB::transaction(function () use ($invoice, $user) {
            $invoice = Invoice::lockForUpdate()->findOrFail($invoice->id);
            abort_unless($invoice->status === Invoice::CHECKING, 422, 'এই ইনভয়েসে যাচাই করার মতো পেমেন্ট নেই');

            $invoice->update(['status' => Invoice::PAID, 'paid_at' => now(), 'confirmed_by' => $user->id]);
            $quotation = $invoice->quotation;
            $client = $invoice->client;

            if ($quotation->locked) {
                $quotation->update(['locked' => false]);
                AuditLog::record($client->code.': পেমেন্ট আসায় কাজের লক নিজে থেকে খুলে গেছে', '');
            }

            $isAdvance = $invoice->installment === 1;
            AuditLog::record($client->code.': '.($isAdvance ? 'অ্যাডভান্স' : '২য় কিস্তি').' '.Bangla::money($invoice->amount).' পাওয়া গেছে');

            if (! $isAdvance) {
                $quotation->lead->timeline('২য় কিস্তি '.Bangla::money($invoice->amount).' পাওয়া গেছে');

                return '';
            }

            $this->moveLead($quotation->lead, Lead::SOLD);
            $quotation->lead->timeline('অ্যাডভান্স '.Bangla::money($invoice->amount).' পাওয়া গেছে, সেলস কনফার্ম করেছেন: সেল গোনা হলো');

            return $this->production->onboard($client);
        });
    }

    /** Trusted client: start work now, give 30 days for the invoice. Admin only. */
    public function payLater(Quotation $quotation): string
    {
        return DB::transaction(function () use ($quotation) {
            $quotation = Quotation::lockForUpdate()->findOrFail($quotation->id);
            $first = $quotation->invoice(1);
            abort_if($quotation->status !== Quotation::CONFIRMED || $quotation->cancelled_at || $quotation->pay_later_at || ! $first || $first->status === Invoice::PAID, 422, 'এই ক্লায়েন্টে পে-লেটার চালু করা যাবে না');

            $quotation->update(['pay_later_at' => now(), 'locked' => false]);
            $first->update([
                'status' => max($first->status, Invoice::SENT),
                'issued_at' => $first->issued_at ?? now(),
                'due_at' => now()->addDays(30),
            ]);
            $this->moveLead($quotation->lead, Lead::SOLD);
            $quotation->lead->timeline('পে-লেটার (ট্রাস্টেড ক্লায়েন্ট): কাজ আগে শুরু, ইনভয়েসের শেষ তারিখ '.Bangla::date($first->due_at));
            AuditLog::record('পে-লেটার চালু: '.$quotation->lead->business);

            return $this->production->onboard($quotation->client);
        });
    }

    public function cancel(Quotation $quotation, string $reason, int $refund): void
    {
        DB::transaction(function () use ($quotation, $reason, $refund) {
            $quotation = Quotation::lockForUpdate()->findOrFail($quotation->id);
            abort_if($quotation->cancelled_at !== null || $quotation->status !== Quotation::CONFIRMED, 422, 'এই প্যাকেজ আগেই বাতিল হয়েছে বা এখনো কনফার্ম হয়নি');

            $paid = (int) $quotation->invoices->where('status', Invoice::PAID)->sum('amount');
            abort_if($refund > $paid, 422, 'পরিশোধ হয়েছে '.Bangla::money($paid).', এর বেশি ফেরত দেওয়া যাবে না');
            $writeOff = $quotation->total() - $paid;

            $quotation->update([
                'cancelled_at' => now(), 'cancel_reason' => $reason, 'refund_amount' => $refund,
                'write_off_amount' => $writeOff, 'locked' => false,
            ]);
            $quotation->invoices()->where('status', '!=', Invoice::PAID)->update(['status' => Invoice::CANCELLED]);

            $lead = $quotation->lead;
            if ($refund > 0) {
                AccountTxn::create([
                    'type' => 'refund', 'amount' => $refund, 'note' => $lead->business.' · '.$reason,
                    'quotation_id' => $quotation->id, 'user_id' => auth()->id(), 'at' => now(),
                ]);
            }
            $lead->update(['status' => Lead::LOST, 'lost_reason' => $reason]);
            $detail = $reason.($refund ? ' · রিফান্ড '.Bangla::money($refund) : '').' · রাইট-অফ '.Bangla::money($writeOff);
            $lead->timeline('ক্যানসেল: '.$detail);
            AuditLog::record('ক্যানসেল: '.$lead->business.' · '.$detail);

            $this->production->close($quotation->client);
        });
    }

    /** New quantities or prices on a booking flow into the invoices that are still open. */
    public function rebalance(Quotation $quotation): void
    {
        $quotation->load('items', 'invoices');
        $total = $quotation->total();
        $first = $quotation->invoice(1);
        $first->update(['amount' => (int) round($total / 2)]);
        $quotation->invoice(2)->update(['amount' => $total - $first->amount]);
    }

    private function moveLead(Lead $lead, int $status): void
    {
        // Reaching the proposal step never pulls back a lead that is already further along.
        if ($status === Lead::SOLD || $lead->status < $status || $lead->status === Lead::LOST) {
            $lead->update(['status' => $status, 'lost_reason' => null]);
        }
    }
}
