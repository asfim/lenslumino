<?php

namespace App\Http\Controllers\Dashboard;

use App\Models\Lead;
use App\Models\Quotation;
use App\Models\User;
use App\Support\Bangla;
use App\Support\SheetReader;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/** Every sales member sees and works on every lead; each change of owner is logged. */
class LeadController extends DashboardController
{
    private const MANUAL_SOURCES = ['WhatsApp / ইনবক্স', 'ফোন কল', 'রেফারেল (পরিচিত কেউ)', 'ইভেন্ট / মিটআপ', 'অফিসে এসেছেন', 'অন্য'];

    public function store(Request $request): JsonResponse
    {
        $request->merge(['phone' => preg_replace('/[\s-]/', '', (string) $request->input('phone'))]);
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'phone' => ['required', 'regex:/^01\d{9}$/'],
            'biz' => 'nullable|string|max:160',
            'link' => 'nullable|string|max:255',
            'cat' => 'nullable|integer|between:0,9',
            'age' => 'nullable|integer|between:0,4',
            'adb' => 'nullable|integer|between:0,4',
            'sv' => 'array|max:3',
            'sv.*' => 'integer|between:0,2',
            'src' => 'required|integer|between:0,5',
            'st' => 'required|integer|between:0,3',
            'owner' => 'nullable|integer',
            'note' => 'nullable|string|max:2000',
        ]);
        $user = $this->user();
        $owner = $user->seesOnlyOwn() ? $user : $this->salesMember($data['owner'] ?? null);
        $source = self::MANUAL_SOURCES[$data['src']];

        DB::transaction(function () use ($data, $user, $owner, $source) {
            $lead = Lead::create([
                'name' => $data['name'], 'phone' => $data['phone'], 'business' => ($data['biz'] ?? '') ?: $data['name'],
                'link' => $data['link'] ?? '', 'category' => $data['cat'] ?? null, 'business_age' => $data['age'] ?? null,
                'ad_budget' => $data['adb'] ?? null, 'answers' => ['sv' => array_values($data['sv'] ?? [])],
                'source' => 'manual', 'manual_source' => $source, 'status' => $data['st'],
                'owner_id' => $owner?->id, 'arrived_at' => now(),
            ]);
            $lead->timeline("$user->name হাতে যোগ করেছেন ($source)");
            if ($owner) {
                $lead->timeline($owner->name.'-কে অ্যাসাইন করা হয়েছে');
            }
            if (! empty($data['note'])) {
                $lead->note($data['note'], $user->name);
            }
        });

        return $this->state(['leads']);
    }

    public function assign(Request $request, Lead $lead): JsonResponse
    {
        $owner = $this->salesMember($request->validate(['owner' => 'nullable|integer'])['owner'] ?? null);
        $old = $lead->owner?->name ?? 'কেউ না';

        if ($lead->owner_id !== $owner?->id) {
            $lead->update(['owner_id' => $owner?->id]);
            $by = ' ('.$this->user()->name.')';
            $lead->timeline(($owner ? $owner->name.'-কে অ্যাসাইন করা হয়েছে' : 'অ্যাসাইন সরানো হয়েছে').$by);
            $this->log("লিড অ্যাসাইন: $lead->business · $old থেকে ".($owner?->name ?? 'কেউ না'));
        }

        return $this->state(['leads']);
    }

    public function status(Request $request, Lead $lead): JsonResponse
    {
        $status = (int) $request->validate(['st' => 'required|integer|between:0,5'])['st'];
        $sold = $lead->quotations()->where('status', Quotation::CONFIRMED)->whereNull('cancelled_at')->exists();

        abort_if($status === Lead::SOLD && $lead->status !== Lead::SOLD, 422, 'অ্যাডভান্স পেমেন্ট কনফার্ম হলে "সেল হয়েছে" নিজে থেকে বসে, হাতে দেওয়া যায় না');
        abort_if($lead->status === Lead::SOLD && $status !== Lead::SOLD && $sold, 422, 'এই লিডে সেল হয়ে গেছে। বাতিল করতে হলে ক্লায়েন্ট কার্ড থেকে ক্যানসেল করুন');

        if ($status !== $lead->status) {
            $lead->update(['status' => $status, 'lost_reason' => $status === Lead::LOST ? $lead->lost_reason : null]);
            $lead->timeline('স্ট্যাটাস: '.Lead::STATUSES[$status]);
        }

        return $this->state(['leads']);
    }

    public function followUp(Request $request, Lead $lead): JsonResponse
    {
        $date = $request->validate(['date' => 'nullable|date_format:Y-m-d'])['date'] ?? null;
        $at = $date ? Carbon::parse($date)->setTime(10, 0) : null;
        $lead->update(['follow_up_at' => $at]);
        $lead->timeline($at ? 'পরের ফলো-আপ: '.Bangla::date($at) : 'ফলো-আপের তারিখ সরানো হয়েছে');

        return $this->state(['leads']);
    }

    public function lost(Request $request, Lead $lead): JsonResponse
    {
        $reason = $request->validate(['reason' => 'required|string|max:160'])['reason'];
        abort_unless($lead->status === Lead::LOST, 422, 'আগে স্ট্যাটাস "হারানো" করুন');
        $lead->update(['lost_reason' => $reason]);
        $lead->timeline('হারানোর কারণ: '.$reason);

        return $this->state(['leads']);
    }

    public function note(Request $request, Lead $lead): JsonResponse
    {
        $lead->note($request->validate(['x' => 'required|string|max:2000'])['x'], $this->user()->name);
        $lead->timeline('নোট যোগ হয়েছে');

        return $this->state(['leads']);
    }

    /** First row holds the headings. Name and phone are required, anything else is optional. */
    public function import(Request $request, SheetReader $reader): JsonResponse
    {
        $request->validate(['file' => ['required', 'file', 'max:5120', Rule::file()->extensions(['csv', 'txt', 'xlsx'])]]);
        $rows = $reader->read($request->file('file'));
        $names = [
            'name' => ['নাম', 'name', 'customer', 'কাস্টমার'], 'phone' => ['ফোন', 'মোবাইল', 'নম্বর', 'phone', 'mobile', 'whatsapp', 'number'],
            'biz' => ['বিজনেস', 'পেজ', 'business', 'page', 'company'], 'link' => ['লিংক', 'link', 'url', 'website'], 'note' => ['নোট', 'note', 'comment'],
        ];
        $heading = array_map(fn ($cell) => mb_strtolower(trim((string) $cell)), array_shift($rows) ?? []);
        $columns = [];
        foreach ($names as $field => $words) {
            foreach ($heading as $i => $cell) {
                if (! isset($columns[$field]) && ! in_array($i, $columns, true) && collect($words)->contains(fn ($word) => str_contains($cell, $word))) {
                    $columns[$field] = $i;
                }
            }
        }
        abort_unless(isset($columns['name'], $columns['phone']), 422, 'প্রথম সারিতে "নাম" আর "ফোন" কলাম থাকতে হবে');
        abort_if(count($rows) > 3000, 422, 'একবারে সর্বোচ্চ ৩০০০ সারি আমদানি করা যায়');

        $owner = $this->user()->seesOnlyOwn() ? $this->user() : null;
        $known = Lead::pluck('phone')->flip();
        $added = $duplicate = $invalid = 0;

        DB::transaction(function () use ($rows, $columns, $owner, &$known, &$added, &$duplicate, &$invalid) {
            foreach ($rows as $row) {
                $cell = fn (string $field, int $max) => mb_substr(trim((string) ($row[$columns[$field] ?? -1] ?? '')), 0, $max);
                if (implode('', array_map('trim', array_map('strval', $row))) === '') {
                    continue;
                }
                // Excel drops the leading zero, and numbers often arrive with +88.
                $phone = preg_replace('/\D/', '', strtr($cell('phone', 40), array_flip(config('lenslumino.digits'))));
                $phone = preg_replace('/^(88)?0?(1\d{9})$/', '0$2', $phone);
                if ($cell('name', 120) === '' || ! preg_match('/^01\d{9}$/', $phone)) {
                    $invalid++;

                    continue;
                }
                if (isset($known[$phone])) {
                    $duplicate++;

                    continue;
                }
                $known[$phone] = true;
                $lead = Lead::create([
                    'name' => $cell('name', 120), 'phone' => $phone, 'business' => $cell('biz', 160) ?: $cell('name', 120), 'link' => $cell('link', 255),
                    'source' => 'manual', 'manual_source' => 'ফাইল আমদানি', 'owner_id' => $owner?->id, 'arrived_at' => now(),
                ]);
                $lead->timeline('ফাইল থেকে আমদানি ('.$this->user()->name.')');
                if ($cell('note', 2000) !== '') {
                    $lead->note($cell('note', 2000), $this->user()->name);
                }
                $added++;
            }
        });
        $this->log("ফাইল থেকে লিড আমদানি: {$added}টা");

        return $this->state(['leads'], compact('added', 'duplicate', 'invalid'));
    }

    private function salesMember(?int $id): ?User
    {
        return $id === null ? null : User::active()->where('department', 'sales')->find($id) ?? abort(422, 'এই মেম্বারকে অ্যাসাইন করা যাবে না');
    }
}
