<?php

namespace App\Http\Controllers\Dashboard;

use App\Models\Client;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\Quotation;
use App\Models\Setting;
use App\Services\SalesFlow;
use App\Support\Bangla;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/** Quotations, invoices and client cards. */
class SalesController extends DashboardController
{
    private const AFTER_PAYMENT = ['leads', 'sales', 'fin', 'design', 'content'];

    public function __construct(private SalesFlow $flow) {}

    /* ---------- quotations ---------- */

    public function storeQuotation(Request $request): JsonResponse
    {
        $lead = Lead::findOrFail($request->validate(['lid' => 'required|integer'])['lid']);
        [$fields, $items] = $this->quotationInput($request);
        $user = $this->user();

        $quotation = DB::transaction(function () use ($lead, $fields, $items, $user) {
            $quotation = Quotation::create($fields + [
                'lead_id' => $lead->id,
                'member_id' => $user->department === 'sales' && $user->seesOnlyOwn() ? $user->id : ($lead->owner_id ?? ($user->department === 'sales' ? $user->id : null)),
                'issued_at' => now(),
            ]);
            $quotation->items()->createMany($items);

            return $quotation;
        });

        return $this->state(['sales'], ['id' => $quotation->id]);
    }

    public function updateQuotation(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotation($quotation);
        [$fields, $items] = $this->quotationInput($request);

        DB::transaction(function () use ($quotation, $fields, $items) {
            $quotation = Quotation::lockForUpdate()->findOrFail($quotation->id);
            $booked = $quotation->status === Quotation::CONFIRMED;
            abort_if($booked && ($quotation->cancelled_at || $quotation->pay_later_at || ! $quotation->invoice(1)?->isOpen()), 422,
                'অ্যাডভান্সের টাকা এসে গেছে বা কাজ শুরু হয়েছে, তাই কোটেশন আর বদলানো যাবে না');

            $quotation->update($fields);
            $quotation->items()->delete();
            $quotation->items()->createMany($items);
            if ($booked) {
                $this->flow->rebalance($quotation);
            }
            $this->log('কোটেশন এডিট: '.$quotation->number().' · '.Bangla::money($quotation->load('items')->total()));
        });

        return $this->state(['sales'], ['id' => $quotation->id]);
    }

    /** Marks it as sent and returns the WhatsApp link; the member's own WhatsApp does the sending. */
    public function sendQuotation(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotation($quotation);
        abort_if($quotation->status === Quotation::CONFIRMED, 422, 'এই কোটেশন আগেই কনফার্ম হয়েছে');
        $message = $request->validate(['msg' => 'required|string|max:4000'])['msg'];
        $lead = $quotation->lead;

        DB::transaction(function () use ($quotation, $message, $lead) {
            $quotation->update(['status' => Quotation::SENT, 'issued_at' => now(), 'message' => $message]);
            if ($lead->status < Lead::PROPOSED) {
                $lead->update(['status' => Lead::PROPOSED]);
            }
            $lead->timeline('কোটেশন WhatsApp-এ পাঠানো: '.$quotation->number());
        });

        return $this->state(['leads', 'sales'], ['whatsapp' => $this->whatsapp($lead->phone, $message)]);
    }

    public function confirmQuotation(Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotation($quotation);
        $client = $this->flow->confirm($quotation, 'team');

        return $this->state(['leads', 'sales'], ['code' => $client->code]);
    }

    /* ---------- invoices ---------- */

    public function sendInvoice(Invoice $invoice): JsonResponse
    {
        $quotation = $this->authorizeQuotation($invoice->quotation);
        abort_if($invoice->status < Invoice::NOT_SENT, 422, 'এই ইনভয়েস বাতিল হয়েছে');

        if ($invoice->status === Invoice::NOT_SENT) {
            $invoice->update(['status' => Invoice::SENT, 'issued_at' => now(), 'due_at' => $invoice->due_at ?? now()->addDays(3)]);
            $this->log($invoice->number().' পাঠানো হয়েছে · '.$quotation->lead->business);
        }
        $text = "আসসালামু আলাইকুম, {$quotation->lead->name}।\n"
            .($invoice->status === Invoice::PAID ? 'আপনার পেমেন্টের রিসিট: ' : 'LensLumino-এর ইনভয়েস: ').$invoice->number()."\n"
            .'টাকা: '.Bangla::money($invoice->amount)
            .($invoice->isOpen() && $invoice->due_at ? "\nশেষ তারিখ: ".Bangla::date($invoice->due_at) : '')
            ."\n\n".$quotation->publicUrl();

        return $this->state(['sales'], ['whatsapp' => $this->whatsapp($quotation->lead->phone, $text)]);
    }

    public function remind(Invoice $invoice): JsonResponse
    {
        $quotation = $this->authorizeQuotation($invoice->quotation);
        abort_unless($invoice->isOpen(), 422, 'এই ইনভয়েসে বকেয়া নেই');
        $this->log('বকেয়া রিমাইন্ডার: '.$quotation->lead->business.' · '.$invoice->number());
        $text = "আসসালামু আলাইকুম, {$quotation->lead->name}।\n{$invoice->number()}-এর ".Bangla::money($invoice->amount)
            .' এখনো বাকি আছে'.($invoice->due_at ? ' (শেষ তারিখ '.Bangla::date($invoice->due_at).')' : '').'। সুবিধামতো নিচের লিংক থেকে পরিশোধ করে TrxID দিন।'
            ."\n\n".$quotation->publicUrl();

        return $this->state([], ['whatsapp' => $this->whatsapp($quotation->lead->phone, $text)]);
    }

    public function updateInvoice(Request $request, Invoice $invoice): JsonResponse
    {
        $data = $request->validate(['amt' => 'required|integer|min:0', 'due' => 'nullable|date_format:Y-m-d', 'note' => 'nullable|string|max:255']);
        $quotation = $this->authorizeQuotation($invoice->quotation);

        DB::transaction(function () use ($data, $invoice, $quotation) {
            $invoice = Invoice::lockForUpdate()->findOrFail($invoice->id);
            $other = $quotation->invoice($invoice->installment === 1 ? 2 : 1);
            $total = $quotation->total();
            abort_if($invoice->status < Invoice::NOT_SENT || $invoice->status >= Invoice::CHECKING, 422, 'এই ইনভয়েস আর বদলানো যাবে না');
            abort_if($data['amt'] > $total, 422, 'প্যাকেজের মোটের চেয়ে বেশি দেওয়া যাবে না');
            abort_if($other->status >= Invoice::CHECKING && $data['amt'] !== $total - $other->amount, 422,
                'অন্য কিস্তির পেমেন্ট এসে গেছে, তাই মোট ঠিক রাখতে এই টাকা '.Bangla::money($total - $other->amount).' হতে হবে');

            $invoice->update([
                'amount' => $data['amt'],
                'due_at' => empty($data['due']) ? $invoice->due_at : Carbon::parse($data['due'])->setTime(23, 59),
                'note' => $data['note'] ?? null,
            ]);
            if ($other->status < Invoice::CHECKING) {
                $other->update(['amount' => $total - $data['amt']]);
            }
            $this->log('ইনভয়েস এডিট: '.$invoice->number().' · '.Bangla::money($data['amt']));
        });

        return $this->state(['sales']);
    }

    /** The client told the team about a payment instead of using the link. */
    public function recordPayment(Request $request, Invoice $invoice): JsonResponse
    {
        $this->authorizeQuotation($invoice->quotation);
        $data = $request->validate(['pm' => 'required|integer|between:0,3', 'trx' => ['nullable', 'string', 'max:60', 'regex:/^[A-Za-z0-9 ._\/-]+$/']]);
        abort_if($data['pm'] < 2 && mb_strlen(trim($data['trx'] ?? '')) < 6, 422, 'বিকাশ বা নগদের TrxID দিন (কমপক্ষে ৬ অক্ষর)');
        $this->flow->reportPayment($invoice, (int) $data['pm'], $data['trx'] ?? '', null);

        return $this->state(['leads', 'sales']);
    }

    public function confirmPayment(Invoice $invoice): JsonResponse
    {
        $this->authorizeQuotation($invoice->quotation);
        $made = $this->flow->confirmPayment($invoice, $this->user());

        return $this->state(self::AFTER_PAYMENT, ['made' => $made]);
    }

    public function writeOff(Invoice $invoice): JsonResponse
    {
        $this->adminOnly();
        abort_unless($invoice->isOpen(), 422, 'শুধু বাকি থাকা ইনভয়েস রাইট-অফ করা যায়');
        $invoice->update(['status' => Invoice::WRITTEN_OFF, 'written_off_at' => now()]);
        $this->log('রাইট-অফ: '.$invoice->client->code.' · '.Bangla::money($invoice->amount));

        return $this->state(['sales']);
    }

    /* ---------- client cards ---------- */

    /** The login details to pass on. The temporary password exists only until the client changes it. */
    public function welcome(Client $client): JsonResponse
    {
        $this->authorizeClient($client);
        abort_unless($client->portalOpen(), 422, 'অ্যাডভান্স কনফার্ম হলে পোর্টাল চালু হবে');
        if ($client->password === null) {
            $this->issuePassword($client);
        }

        return $this->loginDetails($client);
    }

    public function resetPassword(Client $client): JsonResponse
    {
        $this->authorizeClient($client);
        abort_unless($client->portalOpen(), 422, 'এই ক্লায়েন্টের পোর্টাল চালু নেই');
        $this->issuePassword($client);
        $this->log($client->code.': পোর্টালের নতুন পাসওয়ার্ড তৈরি করা হয়েছে');

        return $this->loginDetails($client);
    }

    public function payLater(Quotation $quotation): JsonResponse
    {
        $this->adminOnly();
        $made = $this->flow->payLater($quotation);

        return $this->state(self::AFTER_PAYMENT, ['made' => $made]);
    }

    public function lock(Quotation $quotation): JsonResponse
    {
        $this->adminOnly();
        abort_unless($quotation->pay_later_at && ! $quotation->cancelled_at, 422, 'শুধু পে-লেটার ক্লায়েন্টের কাজ লক করা যায়');
        $quotation->update(['locked' => ! $quotation->locked]);
        $this->log($quotation->lead->business.': কাজ '.($quotation->locked ? 'লক করা হয়েছে' : 'লক খোলা হয়েছে'));

        return $this->state(['sales']);
    }

    public function cancel(Request $request, Quotation $quotation): JsonResponse
    {
        $this->adminOnly();
        $data = $request->validate(['why' => 'required|string|max:160', 'refund' => 'required|integer|min:0']);
        $this->flow->cancel($quotation, $data['why'], (int) $data['refund']);

        return $this->state(self::AFTER_PAYMENT);
    }

    public function renewed(Request $request): JsonResponse
    {
        $key = $request->validate(['key' => 'required|string|max:160'])['key'];

        if ($client = Client::findByCode($key)) {
            $client->update(['renewal_contacted_at' => now()]);
            $client->lead->timeline('রিনিউ নিয়ে যোগাযোগ করা হয়েছে ('.$this->user()->name.')');
        } else {
            Setting::write('renewals', Setting::read('renewals') + [$key => now()->getTimestampMs()]);
        }
        $this->log('রিনিউ ফলো-আপ: '.($client?->lead->business ?? $key));

        return $this->state(['leads', 'sales']);
    }

    /* ---------- helpers ---------- */

    private function quotationInput(Request $request): array
    {
        $data = $request->validate([
            'items' => 'required|array|min:1|max:30',
            'items.*.n' => 'required|string|max:160',
            'items.*.q' => 'required|integer|between:1,1000',
            'items.*.p' => 'required|integer|between:0,10000000',
            'disc' => 'required|integer|min:0',
            'dl' => 'required|integer|between:1,365',
        ]);
        $kinds = collect(Setting::read('services'))->mapWithKeys(fn (array $service) => [$service[0] => $service[2]]);
        $items = array_map(fn (array $item) => [
            'service' => $item['n'], 'qty' => $item['q'], 'price' => $item['p'], 'kind' => $kinds[$item['n']] ?? 'other',
        ], $data['items']);
        $sum = array_sum(array_map(fn (array $item) => $item['qty'] * $item['price'], $items));
        abort_if($sum - $data['disc'] <= 0, 422, 'মোট টাকা শূন্যের বেশি হতে হবে, ডিসকাউন্ট মিলিয়ে দেখুন');

        return [['discount' => $data['disc'], 'delivery_days' => $data['dl']], $items];
    }

    /** A member limited to their own work cannot change another member's deals. */
    private function authorizeQuotation(Quotation $quotation): Quotation
    {
        $user = $this->user();
        abort_if($user->seesOnlyOwn() && $quotation->member_id !== null && $quotation->member_id !== $user->id, 403, 'এটা অন্য সেলস মেম্বারের কাজ');

        return $quotation;
    }

    private function authorizeClient(Client $client): void
    {
        $this->authorizeQuotation($client->quotation);
    }

    private function issuePassword(Client $client): void
    {
        $password = 'LL'.random_int(100000, 999999);
        $client->forceFill([
            'password' => $password, 'temp_password' => $password, 'remember_token' => null, 'reset_requested_at' => null,
        ])->save();
    }

    private function loginDetails(Client $client): JsonResponse
    {
        $name = $client->lead->business;
        $password = $client->temp_password;
        $message = "স্বাগতম, $name!\n\nLensLumino-তে আপনার ক্লায়েন্ট পোর্টাল চালু হয়েছে। এখানে কাজের অগ্রগতি, সম্পন্ন কাজ, অ্যাড রিপোর্ট ও পেমেন্ট দেখতে পাবেন।\n\n"
            .'পোর্টাল লিংক: '.route('portal')."\nক্লায়েন্ট কোড: $client->code\nফোন নম্বর: {$client->lead->phone}\n"
            .($password ? "পাসওয়ার্ড: $password\n\nপ্রথমবার লগইনের সময় নিজের পাসওয়ার্ড দিয়ে নেবেন।" : "পাসওয়ার্ড: আপনার নিজের দেওয়া পাসওয়ার্ড\n")
            .' কোনো প্রশ্ন থাকলে এই নম্বরে জানাবেন।';

        return $this->state(['sales'], ['login' => [
            'id' => $client->id, 'code' => $client->code, 'name' => $name, 'phone' => $client->lead->phone, 'password' => $password,
            'message' => $message, 'whatsapp' => $this->whatsapp($client->lead->phone, $message),
        ]]);
    }

    private function whatsapp(string $phone, string $text): string
    {
        return 'https://wa.me/88'.$phone.'?text='.rawurlencode($text);
    }
}
