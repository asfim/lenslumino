<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Models\Setting;
use App\Services\SiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class LandingController extends Controller
{
    private const SOURCE_LABELS = ['fb-ad' => 'মেটা অ্যাডস', 'youtube' => 'YouTube / পার্টনার লিংক', 'direct' => 'ল্যান্ডিং পেজ (সরাসরি)'];

    /** The landing page opens only through the link the admin shares. */
    public function show(string $token)
    {
        abort_unless(hash_equals(SiteContent::landingToken(), $token), 404);

        return view('landing.index', [
            'state' => ['offer' => Setting::read('offer'), 'company' => Setting::read('company')],
            'partners' => $this->partners(),
            'cms' => SiteContent::all(),
        ]);
    }

    public function site()
    {
        return view('site.index', [
            'state' => [
                'company' => Setting::read('company'),
                'work' => Setting::read('work_samples'),
            ],
            'partners' => $this->partners(),
            'cms' => SiteContent::all(),
        ]);
    }

    /**
     * The saved Marketing Partners, or the sample brands until someone saves the list.
     *
     * @return list<array{0: string, 1: string, 2: string}>
     */
    private function partners(): array
    {
        return Setting::read('partners') ?? array_map(fn ($p) => [$p[0], $p[1], ''], config('lenslumino.partners'));
    }

    public function submit(Request $request): JsonResponse
    {
        // People never see this field, so anything in it came from a bot. Answer as if all went well.
        if ($request->filled('website')) {
            return response()->json(['ok' => true], 201);
        }

        $request->merge(['phone' => preg_replace('/[\s-]/', '', (string) $request->input('phone'))]);
        $choice = fn (int $options) => ['nullable', 'integer', 'between:0,'.($options - 1)];
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'phone' => ['required', 'regex:/^01\d{9}$/'],
            'biz' => 'required|string|max:160',
            'link' => 'nullable|string|max:255',
            'cat' => 'required|integer|between:0,9',
            'prod' => 'nullable|string|max:255',
            'age' => 'required|integer|between:0,5',
            'ageO' => 'nullable|required_if:age,5|string|max:120',
            'sq' => 'array|max:6', 'sq.*' => 'integer|between:0,5',
            'vol' => $choice(4),
            'lsr' => 'array|max:5', 'lsr.*' => 'integer|between:0,4',
            'ch' => 'required|array|max:3', 'ch.*' => 'integer|between:0,2',
            'adb' => 'required|integer|between:0,4',
            'mk' => 'required|integer|between:0,4',
            'pr' => 'array|max:5', 'pr.*' => 'integer|between:0,4',
            'prO' => ['nullable', 'string', 'max:1000', Rule::requiredIf(! $request->input('pr'))],
            'goal' => 'required|integer|between:0,3',
            'sv' => 'required|array|max:3', 'sv.*' => 'integer|between:0,2',
            'cq' => $choice(4), 'ct' => 'array|max:4', 'ct.*' => 'integer|between:0,3',
            'kt' => $choice(3), 'kd' => $choice(3),
            'ap' => 'array|max:4', 'ap.*' => 'integer|between:0,3', 'ab' => $choice(4), 'ag' => $choice(4),
            'sp' => 'required|integer|between:0,2',
            'tm' => 'required|integer|between:0,3',
            'src' => 'nullable|string',
        ]);
        // A new partner link only needs a new ?src= value, so any simple tag is kept as it is.
        $source = strtolower($data['src'] ?? '');
        $source = preg_match('/^[a-z0-9][a-z0-9_-]{0,39}$/', $source) && $source !== 'manual' ? $source : 'direct';
        $unasked = [0 => ['cq', 'ct'], 1 => ['kt', 'kd'], 2 => ['ap', 'ab', 'ag']];
        foreach ($unasked as $service => $fields) {
            if (! in_array($service, array_map('intval', $data['sv']), true)) {
                $data = array_diff_key($data, array_flip($fields));
            }
        }
        $answers = array_filter(
            array_intersect_key($data, array_flip(['prod', 'ageO', 'sq', 'vol', 'lsr', 'ch', 'mk', 'pr', 'prO', 'goal', 'sv', 'cq', 'ct', 'kt', 'kd', 'ap', 'ab', 'ag', 'tm'])),
            fn ($value) => $value !== null,
        );

        // A double tap or a retry after a slow connection should not make a second lead.
        $recent = Lead::where('phone', $data['phone'])->where('source', '!=', 'manual')->where('arrived_at', '>=', now()->subMinutes(10))->exists();
        if (! $recent) {
            DB::transaction(function () use ($data, $answers, $source) {
                $lead = Lead::create([
                    'name' => trim($data['name']), 'phone' => $data['phone'], 'business' => trim($data['biz']), 'link' => $data['link'] ?? '',
                    'category' => $data['cat'], 'business_age' => $data['age'], 'ad_budget' => $data['adb'], 'start_speed' => $data['sp'],
                    'answers' => $answers, 'source' => $source, 'arrived_at' => now(),
                ]);
                $lead->timeline('ফর্ম জমা দিয়েছে ('.(self::SOURCE_LABELS[$source] ?? $source).')');
            });
        }

        return response()->json(['ok' => true], 201);
    }
}
