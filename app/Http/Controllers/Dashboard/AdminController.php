<?php

namespace App\Http\Controllers\Dashboard;

use App\Models\Restriction;
use App\Models\Setting;
use App\Models\User;
use App\Services\Production;
use App\Services\SiteContent;
use App\Support\Bangla;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/** Members, targets, restrictions and the business settings. Routes are admin only, except the offer. */
class AdminController extends DashboardController
{
    private const EVERYTHING = ['team', 'leads', 'sales', 'content', 'design', 'disc', 'rbac'];

    /* ---------- members ---------- */

    public function storeMember(Request $request): JsonResponse
    {
        $member = User::create($this->memberInput($request));
        $member->syncAccessFromLegacyColumns();
        $this->log($member->name.' মেম্বার হিসেবে যোগ হয়েছে');

        return $this->state(self::EVERYTHING);
    }

    public function updateMember(Request $request, User $member, Production $production): JsonResponse
    {
        $data = $this->memberInput($request, $member);
        abort_if($member->is($this->user()) && $data['role'] !== 'admin', 422, 'নিজের অ্যাডমিন রোল নিজে সরানো যাবে না');

        DB::transaction(function () use ($member, $data, $production) {
            $lostPosition = $member->department === 'content'
                && array_diff($member->positions ?? [], $data['positions'] ?? []) !== [];
            $member->update($data);
            $member->syncAccessFromLegacyColumns();
            if ($lostPosition) {
                $production->reassignFrom($member);
            }
            $this->log($member->name.'-এর তথ্য ও পারমিশন বদলানো হয়েছে');
        });

        return $this->state(self::EVERYTHING);
    }

    /** They can no longer sign in, but every record keeps their name. */
    public function removeMember(User $member, Production $production): JsonResponse
    {
        abort_if($member->is($this->user()), 422, 'নিজের অ্যাকাউন্ট নিজে মোছা যাবে না');

        DB::transaction(function () use ($member, $production) {
            $member->forceFill(['active' => false, 'remember_token' => null])->save();
            $production->reassignFrom($member);
            $this->log($member->name.' মেম্বার তালিকা থেকে বাদ');
        });

        return $this->state(self::EVERYTHING);
    }

    private function memberInput(Request $request, ?User $member = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80', 'not_regex:/[<>&"\'\x60]/', Rule::unique('users')->ignore($member)],
            'email' => ['required', 'email', 'max:160', Rule::unique('users')->ignore($member)],
            'password' => [$member ? 'nullable' : 'required', 'string', 'min:8', 'max:255'],
            'department' => ['required', Rule::in(User::DEPARTMENTS)],
            'role' => 'required|in:admin,head,member',
            'salary' => 'nullable|integer|between:0,100000000',
            'positions' => 'array',
            'positions.*' => 'in:ed,cam,sw',
            'menus' => 'array',
            'menus.*' => [Rule::in(User::MENUS)],
            'can_view_portals' => 'boolean',
            'own_only' => 'boolean',
            'can_view_money' => 'boolean',
        ]);
        // The admin menu holds salaries and permissions, so it only comes with the admin role.
        $menus = array_values(array_diff($data['menus'] ?? [], ['admin']));
        abort_if($data['role'] !== 'admin' && $menus === [], 422, 'অন্তত একটি মেনু বাছুন');

        $fields = [
            'menus' => $menus,
            'salary' => (int) ($data['salary'] ?? 0),
            'positions' => $data['department'] === 'content' ? (array_values($data['positions'] ?? []) ?: ['ed']) : null,
            'can_view_portals' => (bool) ($data['can_view_portals'] ?? false),
            'own_only' => (bool) ($data['own_only'] ?? false),
            'can_view_money' => (bool) ($data['can_view_money'] ?? false),
        ] + $data;
        if (empty($fields['password'])) {
            unset($fields['password']);
        }

        return $fields;
    }

    /* ---------- targets and rules ---------- */

    public function kpi(Request $request): JsonResponse
    {
        $data = $request->validate(['key' => 'required|in:d,c,cm,cam,camd,sw', 'value' => 'required|integer|between:1,1000']);
        Setting::write('kpi', [$data['key'] => (int) $data['value']] + Setting::read('kpi'));
        $names = ['d' => 'ডিজাইনার', 'c' => 'এডিটর', 'cm' => 'এডিটর মিনিমাম', 'cam' => 'সিনেমাটোগ্রাফার', 'camd' => 'শুটের দিন', 'sw' => 'স্ক্রিপ্ট রাইটার'];
        $this->log('KPI টার্গেট: '.$names[$data['key']].' '.Bangla::digits($data['value']).' করা হয়েছে');

        return $this->state(['fin']);
    }

    public function target(Request $request): JsonResponse
    {
        $data = $request->validate(['amt' => 'required|integer|between:1,1000000000', 'rw' => 'nullable|string|max:200']);
        Setting::write('target', ['amt' => (int) $data['amt'], 'rw' => $data['rw'] ?? '']);
        $this->log('মাসিক সেল লক্ষ্য '.Bangla::money($data['amt']).' ঠিক করা হয়েছে');

        return $this->state(['sales']);
    }

    public function stageDays(Request $request): JsonResponse
    {
        $days = $request->validate(['days' => 'required|array|size:4', 'days.*' => 'required|integer|between:1,30'])['days'];
        Setting::write('stage_days', array_map('intval', array_values($days)));
        $this->log('কনটেন্টের ধাপের সময় '.Bangla::digits(implode(' / ', $days)).' দিন করা হয়েছে');

        return $this->state(['content']);
    }

    public function discipline(Request $request): JsonResponse
    {
        $data = $request->validate([
            'per' => 'required|integer|between:1,50', 'max' => 'required|integer|between:1,50',
            'pun' => 'required|array|size:3', 'pun.*' => 'required|string|max:160',
        ]);
        Setting::write('discipline', ['per' => (int) $data['per'], 'max' => (int) $data['max'], 'pun' => array_values($data['pun'])]);
        $this->log('রেস্ট্রিকশনের নিয়ম বদলানো হয়েছে');

        return $this->state(['disc']);
    }

    public function restrict(Request $request): JsonResponse
    {
        $data = $request->validate(['member' => 'required|integer', 'why' => 'required|string|max:400']);
        $member = User::active()->whereIn('department', ['design', 'content'])->findOrFail($data['member']);
        Restriction::create(['member_id' => $member->id, 'reason' => $data['why'], 'at' => now()]);
        $this->log($member->name.'-কে রেস্ট্রিকশন দেওয়া হয়েছে: '.$data['why']);

        return $this->state(['disc']);
    }

    public function liftRestriction(Request $request, Restriction $restriction): JsonResponse
    {
        $why = $request->validate(['why' => 'required|string|max:300'])['why'];
        $this->log($restriction->member->name.'-এর রেস্ট্রিকশন মুছে ফেলা হয়েছে ('.$restriction->reason.') · কারণ: '.$why);
        $restriction->delete();

        return $this->state(['disc']);
    }

    /* ---------- business settings ---------- */

    public function company(Request $request): JsonResponse
    {
        $phone = ['nullable', 'regex:/^01\d{9}$/'];
        $data = $request->validate([
            'phone' => $phone, 'whatsapp' => $phone, 'bkash' => $phone, 'nagad' => $phone,
            'email' => 'nullable|email|max:120', 'address' => 'nullable|string|max:200',
        ]);
        Setting::write('company', array_map(fn ($value) => $value ?? '', $data));
        $this->log('ব্যবসার নম্বর ও ঠিকানা বদলানো হয়েছে');

        return $this->state(['settings']);
    }

    public function services(Request $request): JsonResponse
    {
        $rows = $request->validate([
            'services' => 'required|array|min:1|max:40',
            'services.*.0' => 'required|string|max:160|distinct',
            'services.*.1' => 'required|integer|between:0,10000000',
            'services.*.2' => 'required|in:post,ad,motion,video,other',
        ])['services'];
        Setting::write('services', array_map(fn (array $row) => [$row[0], (int) $row[1], $row[2]], array_values($rows)));
        $this->log('সার্ভিস ও দামের তালিকা বদলানো হয়েছে');

        return $this->state(['settings']);
    }

    public function workSamples(Request $request): JsonResponse
    {
        $work = $request->input('work');
        if (is_string($work)) {
            $work = json_decode($work, true);
        }
        $request->merge(['work' => $work]);
        $data = $request->validate([
            'work' => 'required|array',
            'work.*' => 'array|max:30',
            'work.*.*.0' => 'required|string|max:120',
            'work.*.*.1' => 'required|string|max:120',
            'work.*.*.2' => 'nullable|string|max:500',
            'media' => 'nullable|file|mimes:jpg,jpeg,png,webp,mp4,webm,mov|max:25600',
        ]);
        $workData = $data['work'];
        if ($request->hasFile('media')) {
            $path = $request->file('media')->store('work-samples', 'public');
            $cat = $request->input('cat');
            $idx = (int) $request->input('idx', 0);
            if ($cat && ! empty($workData[$cat][$idx])) {
                $workData[$cat][$idx][2] = asset('storage/'.$path);
            }
        }
        Setting::write('work_samples', $workData);
        $this->log('পোর্টফোলিওর কাজের নমুনা আপডেট হয়েছে');

        return response()->json(['ok' => true, 'work' => $workData]);
    }

    public function partners(Request $request): JsonResponse
    {
        $partners = $request->input('partners');
        if (is_string($partners)) {
            $partners = json_decode($partners, true);
        }
        $request->merge(['partners' => $partners]);
        $data = $request->validate([
            'partners' => 'required|array|max:40',
            'partners.*.0' => 'required|string|max:120',
            'partners.*.1' => 'nullable|string|max:120',
            'partners.*.2' => 'nullable|string|max:500',
            'logo' => 'nullable|image|mimes:jpg,jpeg,png,webp,svg|max:4096',
        ]);
        $list = array_map(fn ($r) => [$r[0], $r[1] ?? '', $r[2] ?? ''], array_values($data['partners']));
        if ($request->hasFile('logo')) {
            $path = $request->file('logo')->store('partners', 'public');
            $idx = (int) $request->input('idx', 0);
            if (isset($list[$idx])) {
                $list[$idx][2] = asset('storage/'.$path);
            }
        }
        Setting::write('partners', $list);
        $this->log('মার্কেটিং পার্টনার তালিকা আপডেট হয়েছে');

        return response()->json(['ok' => true, 'partners' => $list]);
    }

    /** A new private landing address; the old one stops opening at once. */
    public function newLandingLink(): JsonResponse
    {
        SiteContent::newLandingToken();
        $this->log('ল্যান্ডিং পেজের নতুন লিংক তৈরি হয়েছে, আগের লিংক বন্ধ');

        return response()->json(['url' => SiteContent::landingUrl()]);
    }

    /** Sales manages the landing page headline, so this route is open to the sales menu. */
    public function offer(Request $request): JsonResponse
    {
        $offer = $request->validate(['offer' => 'required|in:default,audit,content,call'])['offer'];
        Setting::write('offer', $offer);
        $this->log('ল্যান্ডিং পেজের অফার বদলানো হয়েছে: '.$offer);

        return $this->state(['settings']);
    }
}
