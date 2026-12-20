<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\Quotation;
use App\Models\Setting;
use App\Services\PortalState;
use App\Services\SalesFlow;
use App\Services\StateBuilder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** The private link a client gets on WhatsApp: read the quotation, confirm it, report the payment. */
class QuoteController extends Controller
{
    public function show(string $token)
    {
        $quotation = $this->find($token);
        $quotation->invoices->filter(fn (Invoice $invoice) => $invoice->status === Invoice::SENT && ! auth()->check())
            ->each(fn (Invoice $invoice) => $invoice->update(['status' => Invoice::SEEN]));

        return response()->view('quote.index', ['state' => $this->state($quotation)])->header('Referrer-Policy', 'no-referrer');
    }

    public function confirm(string $token, SalesFlow $flow): JsonResponse
    {
        $quotation = $this->find($token);
        abort_unless(in_array($quotation->status, [Quotation::SENT, Quotation::CONFIRMED], true), 422, 'এই কোটেশন এখনো তৈরি হচ্ছে');
        $flow->confirm($quotation, 'client');

        return response()->json(['state' => $this->state($this->find($token))]);
    }

    public function pay(Request $request, string $token, SalesFlow $flow): JsonResponse
    {
        $quotation = $this->find($token);
        $invoice = $quotation->invoices->firstWhere('id', (int) $request->input('invoice')) ?? abort(404);
        self::acceptPayment($request, $invoice, $flow);

        return response()->json(['state' => $this->state($this->find($token))]);
    }

    /** Shared with the portal. A TrxID or a screenshot is enough; the team checks either one. */
    public static function acceptPayment(Request $request, Invoice $invoice, SalesFlow $flow): void
    {
        $data = $request->validate([
            'pm' => 'required|integer|between:0,1',
            'trx' => ['nullable', 'required_without:shot', 'string', 'min:6', 'max:60', 'regex:/^[A-Za-z0-9]+$/'],
            'shot' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:6144',
        ]);
        abort_unless($invoice->isOpen(), 422, 'এই ইনভয়েসে এখন পেমেন্ট জমা দেওয়া যাবে না');
        $flow->reportPayment($invoice, (int) $data['pm'], $data['trx'] ?? '', $request->file('shot')?->store('payments'));
    }

    private function find(string $token): Quotation
    {
        $quotation = Quotation::with(['lead', 'member', 'items', 'invoices', 'client'])->firstWhere('token', $token);
        abort_if($quotation === null || $quotation->status === Quotation::DRAFT && ! auth()->check(), 404);

        return $quotation;
    }

    private function state(Quotation $quotation): array
    {
        return [
            'token' => $quotation->token,
            'no' => $quotation->number(),
            'ts' => StateBuilder::ms($quotation->issued_at),
            'st' => $quotation->status,
            'off' => $quotation->cancelled_at !== null,
            'biz' => $quotation->lead->business,
            'name' => $quotation->lead->name,
            'by' => $quotation->member->name ?? 'LensLumino',
            'items' => $quotation->items->map(fn ($item) => ['n' => $item->service, 'q' => $item->qty, 'p' => $item->price]),
            'disc' => $quotation->discount,
            'dl' => $quotation->delivery_days,
            'code' => $quotation->client?->code,
            'doc' => $quotation->client ? PortalState::document($quotation->client) : null,
            'inv' => $quotation->invoices->where('status', '>=', Invoice::NOT_SENT)
                ->map(fn (Invoice $invoice) => array_replace(StateBuilder::invoice($invoice), [
                    'shot' => $invoice->screenshot ? route('quote.shot', [$quotation->token, $invoice]) : '',
                ]))->values(),
            'company' => Setting::read('company'),
        ];
    }
}
