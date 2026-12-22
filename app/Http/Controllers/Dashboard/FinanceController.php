<?php

namespace App\Http\Controllers\Dashboard;

use App\Models\AccountTxn;
use App\Models\AdSpend;
use App\Models\DollarRate;
use App\Models\Expense;
use App\Models\Setting;
use App\Services\StateBuilder;
use App\Support\Bangla;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/** Master and sub accounts, expenses, salaries and the daily ad spend. */
class FinanceController extends DashboardController
{
    /** Loans, investments, repayments and transfers. */
    public function transaction(Request $request): JsonResponse
    {
        $data = $request->validate([
            'type' => 'required|in:loan,invest,repay,transfer',
            'amount' => 'required|integer|between:1,1000000000',
            'note' => 'required|string|max:200',
        ]);
        $amount = Bangla::money($data['amount']);
        [$note, $log] = match ($data['type']) {
            'loan' => [$data['note'].'-এর কাছ থেকে লোন', "মাস্টার অ্যাকাউন্টে $amount লোন যোগ · {$data['note']}"],
            'invest' => [$data['note'].'-এর বিনিয়োগ', "মাস্টার অ্যাকাউন্টে $amount বিনিয়োগ যোগ · {$data['note']}"],
            'repay' => [$data['note'].'-কে লোন পরিশোধ', "লোন পরিশোধ $amount · {$data['note']}"],
            'transfer' => [$data['note'], "সাব অ্যাকাউন্টে $amount ট্রান্সফার · {$data['note']}"],
        };

        DB::transaction(function () use ($data, $note, $log) {
            if ($data['type'] === 'repay') {
                $due = (int) AccountTxn::where('type', 'loan')->lockForUpdate()->sum('amount')
                    - (int) AccountTxn::where('type', 'repay')->sum('amount');
                abort_if($data['amount'] > $due, 422, 'লোন বাকি '.Bangla::money($due).', এর বেশি পরিশোধ লেখা যাবে না');
            }
            AccountTxn::create([
                'type' => $data['type'], 'amount' => $data['amount'], 'note' => $note, 'user_id' => $this->user()->id, 'at' => now(),
            ]);
            $this->log($log);
        });

        return $this->state(['fin']);
    }

    public function expense(Request $request): JsonResponse
    {
        $data = $request->validate([
            'amount' => 'required|integer|between:1,1000000000',
            'category' => ['required', Rule::in(Expense::CATEGORIES)],
            'project' => ['required', Rule::in(Setting::read('projects'))],
            'wallet' => ['required', Rule::in(Setting::read('wallets'))],
            'note' => 'nullable|string|max:255',
            'receipt' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:6144',
        ]);
        Expense::create([
            'amount' => $data['amount'], 'category' => $data['category'], 'project' => $data['project'], 'wallet' => $data['wallet'],
            'note' => ($data['note'] ?? '') ?: $data['category'],
            'receipt' => $request->file('receipt')?->store('receipts'),
            'user_id' => $this->user()->id, 'at' => now(),
        ]);
        $this->log('সাব অ্যাকাউন্টে '.Bangla::money($data['amount']).' খরচ · '.$data['category'].' · '.$data['project']);

        return $this->state(['fin']);
    }

    public function updateExpense(Request $request, Expense $expense): JsonResponse
    {
        $data = $request->validate([
            'amount' => 'required|integer|between:1,1000000000',
            'category' => ['required', Rule::in(Expense::CATEGORIES)],
            'project' => ['required', Rule::in(Setting::read('projects'))],
            'wallet' => ['required', Rule::in(Setting::read('wallets'))],
            'note' => 'nullable|string|max:255',
            'receipt' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:6144',
        ]);
        $receipt = $expense->receipt;
        if ($request->hasFile('receipt')) {
            $receipt = $request->file('receipt')->store('receipts');
        }
        $expense->update([
            'amount' => $data['amount'],
            'category' => $data['category'],
            'project' => $data['project'],
            'wallet' => $data['wallet'],
            'note' => ($data['note'] ?? '') ?: $data['category'],
            'receipt' => $receipt,
        ]);
        $this->log('খরচ আপডেট: '.Bangla::money($data['amount']).' · '.$data['category'].' · '.$data['project']);

        return $this->state(['fin']);
    }

    public function removeExpense(Expense $expense): JsonResponse
    {
        $amt = Bangla::money($expense->amount);
        $cat = $expense->category;
        $expense->delete();
        $this->log('খরচ মুছে ফেলা হয়েছে: '.$amt.' · '.$cat);

        return $this->state(['fin']);
    }

    /** Puts what is left of this month's salaries into expenses, so it can never go in twice. */
    public function payroll(Request $request): JsonResponse
    {
        $amount = (int) $request->validate(['amount' => 'required|integer|min:1'])['amount'];

        DB::transaction(function () use ($amount) {
            Setting::firstOrCreate(['key' => 'payroll_lock'], ['value' => true]);
            Setting::whereKey('payroll_lock')->lockForUpdate()->first();
            ['tot' => $total, 'done' => $done] = StateBuilder::payroll();
            abort_if($done >= $total, 422, 'এই মাসের বেতন আগেই খরচে তোলা হয়েছে');
            abort_if($amount > $total - $done, 422, 'এই মাসে আর '.Bangla::money($total - $done).' বেতন বাকি, এর বেশি তোলা যাবে না');

            Expense::create([
                'amount' => $amount, 'category' => Expense::SALARY, 'note' => now()->format('m/Y').' মাসের বেতন',
                'project' => 'LensLumino', 'wallet' => 'ব্যাংক', 'user_id' => $this->user()->id, 'at' => now(),
            ]);
            $this->log('বেতন '.Bangla::money($amount).' সাব অ্যাকাউন্টে খরচ হিসেবে উঠেছে');
        });

        return $this->state(['fin']);
    }

    public function lists(Request $request): JsonResponse
    {
        $data = $request->validate([
            'projects' => 'required|array|min:1|max:30', 'projects.*' => 'required|string|max:80',
            'wallets' => 'required|array|min:1|max:30', 'wallets.*' => 'required|string|max:80',
            'warn' => 'nullable|integer|min:0',
        ]);
        Setting::write('projects', array_values(array_unique($data['projects'])));
        Setting::write('wallets', array_values(array_unique($data['wallets'])));
        Setting::write('sub_warning', (int) ($data['warn'] ?? 0));
        $this->log('প্রজেক্ট ও অ্যাকাউন্টের তালিকা বদলানো হয়েছে');

        return $this->state(['fin']);
    }

    /** A new rate recalculates every ad entry of that day. */
    public function rate(Request $request): JsonResponse
    {
        $data = $request->validate(['day' => 'required|date_format:Y-m-d|before_or_equal:today', 'rate' => 'required|numeric|between:1,1000']);
        $this->guardPastDay($data['day']);
        $rate = round((float) $data['rate'], 2);

        $count = DB::transaction(function () use ($data, $rate) {
            DollarRate::updateOrCreate(['day' => $data['day']], ['rate' => $rate]);
            $entries = AdSpend::whereDate('day', $data['day'])->lockForUpdate()->get();
            foreach ($entries as $ad) {
                $ad->update(['rate' => $rate, 'amount' => AdSpend::toBdt($ad->usd, $rate, $ad->fee_percent)]);
            }
            $this->log($data['day'].' তারিখের ডলার রেট ৳'.$rate.' সেট · '.$entries->count().'টি এন্ট্রি নতুন রেটে');

            return $entries->count();
        });

        return $this->state(['fin'], ['count' => $count]);
    }

    public function storeAd(Request $request): JsonResponse
    {
        $data = $this->adInput($request);
        AdSpend::create($data + ['user_id' => $this->user()->id]);
        Setting::write('card_fee', $data['fee_percent']);
        $this->log('Meta অ্যাড খরচ $'.$data['usd'].' ('.Bangla::money($data['amount']).') যোগ · '.$data['campaign']);

        return $this->state(['fin']);
    }

    public function updateAd(Request $request, AdSpend $ad): JsonResponse
    {
        $this->guardPastDay($ad->day->toDateString());
        $data = $this->adInput($request);
        $ad->update($data);
        $this->log('Meta অ্যাড খরচ বদলানো হয়েছে: $'.$data['usd'].' ('.Bangla::money($data['amount']).') · '.$data['campaign']);

        return $this->state(['fin']);
    }

    private function adInput(Request $request): array
    {
        $data = $request->validate([
            'day' => 'required|date_format:Y-m-d|before_or_equal:today',
            'campaign' => 'required|string|max:160',
            'campaign_id' => 'nullable|string|max:60',
            'usd' => 'required|numeric|between:0.01,1000000',
            'fee' => 'nullable|numeric|between:0,100',
            'messages' => 'nullable|integer|between:0,10000000',
        ]);
        $this->guardPastDay($data['day']);
        $rate = DollarRate::forDay($data['day']);
        $fee = (float) ($data['fee'] ?? 0);

        return [
            'day' => $data['day'], 'campaign' => $data['campaign'], 'campaign_id' => $data['campaign_id'] ?? '',
            'usd' => round((float) $data['usd'], 2), 'rate' => $rate, 'fee_percent' => $fee,
            'amount' => AdSpend::toBdt((float) $data['usd'], $rate, $fee), 'messages' => (int) ($data['messages'] ?? 0),
        ];
    }

    /** Earlier days are locked for everyone except admins. */
    private function guardPastDay(string $day): void
    {
        abort_if(! $this->user()->isAdmin() && Carbon::parse($day)->lt(today()), 403, 'আগের দিনের এন্ট্রি লক। ভুল হলে অ্যাডমিনকে বলুন');
    }
}
