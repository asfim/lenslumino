<?php

namespace Database\Seeders;

use App\Models\AccountTxn;
use App\Models\AdSpend;
use App\Models\AuditLog;
use App\Models\Client;
use App\Models\DesignOrder;
use App\Models\DollarRate;
use App\Models\Expense;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\Quotation;
use App\Models\Restriction;
use App\Models\Setting;
use App\Models\User;
use App\Models\VideoOrder;
use App\Services\Production;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * The sample business from the original design, moved so that "today" in it is today.
 * For trying the system only. `php artisan lenslumino:clear-demo` removes it again.
 */
class DemoSeeder extends Seeder
{
    public const PASSWORD = 'admin123';

    public const EMAIL_DOMAIN = '@lenslumino.test';

    private int $shift;

    private array $users = [];

    public function run(): void
    {
        if (app()->isProduction()) {
            throw new RuntimeException('The demo accounts have a known password, so they are not created in production.');
        }
        if (User::exists() || Lead::exists()) {
            throw new RuntimeException('The database already has records. Demo data only goes into an empty one.');
        }

        $data = json_decode(file_get_contents(__DIR__.'/demo.json'), true);
        $this->shift = (int) Carbon::createFromTimestampMs($data['now'], config('app.timezone'))->startOfDay()->diffInDays(today());

        DB::transaction(fn () => Model::unguarded(function () use ($data) {
            $this->staff($data['fin']['mem']);
            $this->sales($data);
            $this->accounts($data['fin']);
            $this->production($data);
            $this->sampleClient($data['portal']);
            Setting::write('demo', true);
        }));
        app(Production::class)->rebuildPlan();
    }

    /** A recorded moment, never later than now. */
    private function past(int|float|null $ms): ?Carbon
    {
        return $this->at($ms)?->min(now());
    }

    private function at(int|float|null $ms): ?Carbon
    {
        return $ms ? Carbon::createFromTimestampMs((int) $ms, config('app.timezone'))->addDays($this->shift) : null;
    }

    private function staff(array $members): void
    {
        $add = fn (string $name, string $login, array $fields) => $this->users[$name] = User::create($fields + [
            'name' => $name, 'email' => $login.self::EMAIL_DOMAIN, 'password' => self::PASSWORD, 'role' => 'member', 'menus' => [],
        ])->id;

        $add('অ্যাডমিন', 'admin', ['role' => 'admin', 'department' => 'acc', 'email' => 'admin@example.com']);
        $logins = ['tania', 'fahim', 'rafi', 'nusrat', 'sakib', 'mou', 'tanvir', 'ria'];
        $departments = ['সেলস' => 'sales', 'গ্রাফিক ডিজাইন' => 'design', 'কনটেন্ট' => 'content'];
        foreach ($members as $i => $member) {
            $department = $departments[$member['dep']];
            $add($member['n'], $logins[$i], [
                'department' => $department,
                'menus' => [$department],
                'positions' => $department === 'content' ? (array) $member['pos'] : null,
                'can_view_portals' => $department === 'sales',
                'salary' => $member['sal'],
            ]);
        }
        $add('হিসাব বিভাগ', 'accounts', ['department' => 'acc', 'menus' => ['acc'], 'can_view_money' => true, 'salary' => 18000]);
    }

    private function sales(array $data): void
    {
        $owners = [$this->users['তানিয়া'], $this->users['ফাহিম']];
        $paid = collect($data['sales']['inv'])->where('k', 1)->where('st', Invoice::PAID)->pluck('q');
        $sold = collect($data['sales']['cl'])->whereIn('q', $paid)->pluck('lid')->all();
        $kinds = collect(config('lenslumino.defaults.services'))->mapWithKeys(fn ($row) => [$row[0] => $row[2]]);

        foreach ($data['leads'] as $row) {
            // Only a paid advance makes a sale.
            $status = $row['st'] === Lead::SOLD && ! in_array($row['id'], $sold, true) ? Lead::PROPOSED : $row['st'];
            $lead = Lead::create([
                'id' => $row['id'], 'name' => $row['name'], 'phone' => $row['phone'], 'business' => $row['biz'], 'link' => $row['link'],
                'category' => $row['cat'], 'business_age' => $row['age'], 'ad_budget' => $row['adb'], 'start_speed' => $row['sp'],
                'source' => $row['src'], 'status' => $status, 'lost_reason' => $status === Lead::LOST ? 'এখন বাজেট নেই' : null,
                'owner_id' => $owners[$row['owner']], 'follow_up_at' => $this->at($row['nf'] ?? null), 'arrived_at' => $this->past($row['ts']),
                'answers' => array_filter(
                    array_intersect_key($row, array_flip(['prod', 'ageO', 'sq', 'vol', 'lsr', 'ch', 'mk', 'pr', 'prO', 'goal', 'sv', 'cq', 'ct', 'kt', 'kd', 'ap', 'ab', 'ag', 'tm'])),
                    fn ($value) => $value !== null,
                ),
            ]);
            foreach ($row['tl'] as $event) {
                if ($status === $row['st'] || ! str_contains($event['x'], 'সেল হয়েছে')) {
                    $lead->events()->create(['kind' => 'timeline', 'body' => $event['x'], 'at' => $this->past($event['t'])]);
                }
            }
            foreach ($row['notes'] as $note) {
                $lead->events()->create(['kind' => 'note', 'author' => $note['by'], 'body' => $note['x'], 'at' => $this->past($note['t'])]);
            }
        }

        foreach ($data['sales']['q'] as $row) {
            $quotation = Quotation::create([
                'id' => $row['id'], 'lead_id' => $row['lid'], 'member_id' => $owners[$row['by']], 'status' => $row['st'], 'discount' => $row['disc'],
                'issued_at' => $this->past($row['ts']), 'accepted_at' => $this->past($row['acc']), 'accepted_by' => $row['acc'] ? 'client' : null,
            ]);
            foreach ($row['items'] as $item) {
                $quotation->items()->create(['service' => $item['n'], 'kind' => $kinds[$item['n']] ?? 'other', 'qty' => $item['q'], 'price' => $item['p']]);
            }
        }
        foreach ($data['sales']['cl'] as $row) {
            Client::create([
                'number' => (int) substr($row['code'], 3), 'lead_id' => $row['lid'], 'quotation_id' => $row['q'],
                'member_id' => $owners[$row['by']], 'joined_at' => $this->past($row['ts']),
            ]);
        }
        foreach ($data['sales']['inv'] as $row) {
            Invoice::create([
                'id' => $row['id'], 'quotation_id' => $row['q'], 'client_id' => Client::firstWhere('quotation_id', $row['q'])->id,
                'installment' => $row['k'], 'amount' => $row['amt'], 'status' => $row['st'], 'issued_at' => $this->past($row['ts']),
                'due_at' => $this->at($row['due']), 'paid_at' => $this->past($row['paid'] ?? null),
                'trx_id' => $row['trx'] ?? null, 'method' => $row['pm'] ?? null,
            ]);
        }
    }

    private function accounts(array $fin): void
    {
        $admin = $this->users['অ্যাডমিন'];
        foreach (['inv' => 'loan', 'tr' => 'transfer'] as $list => $type) {
            foreach ($fin[$list] as $row) {
                AccountTxn::create(['type' => $type, 'amount' => $row['amt'], 'note' => $row['note'], 'user_id' => $admin, 'at' => $this->past($row['ts'])]);
            }
        }
        foreach ($fin['ex'] as $row) {
            Expense::create([
                'amount' => $row['amt'], 'category' => $row['cat'], 'note' => $row['note'], 'project' => 'LensLumino',
                'wallet' => 'LensLumino বিকাশ (মার্চেন্ট)', 'user_id' => $admin, 'at' => $this->past($row['ts']),
            ]);
        }
        foreach ($fin['rates'] as $day => $rate) {
            DollarRate::create(['day' => Carbon::parse($day)->addDays($this->shift)->toDateString(), 'rate' => $rate]);
        }
        foreach ($fin['mk'] as $row) {
            AdSpend::create([
                'day' => $this->past($row['ts'])->toDateString(), 'campaign' => $row['cmp'], 'campaign_id' => $row['cid'], 'usd' => $row['usd'],
                'rate' => $row['rate'], 'amount' => AdSpend::toBdt($row['usd'], $row['rate'], 0), 'messages' => $row['msg'], 'user_id' => $this->users['তানিয়া'],
            ]);
        }
        foreach (array_reverse($fin['log']) as $row) {
            AuditLog::create(['body' => $row['x'], 'at' => $this->past($row['ts'])]);
        }
    }

    private function production(array $data): void
    {
        $clients = Client::all()->keyBy('code');
        $designers = [$this->users['রাফি'], $this->users['নুসরাত']];

        // The first client in both lists is the sample portal client, added in sampleClient().
        $orders = [];
        foreach (array_slice($data['design']['cls'], 1, null, true) as $i => $row) {
            $client = $clients[$row['code'] ?? ''] ?? null;
            // This client's second invoice is already out, which needs half the work delivered.
            $done = $row['d'] + (($row['code'] ?? '') === 'LL-1032' ? 1 : 0);
            $orders[$i] = DesignOrder::create([
                'client_id' => $client?->id, 'name' => $row['n'], 'total' => $row['t'], 'done' => $done,
                'motion_total' => (int) $client?->quotation->items->where('kind', 'motion')->sum('qty'),
                'onboarded_at' => today()->subDays($row['ob'])->addHours(10)->min(now()),
            ]);
        }
        foreach ($data['design']['w'] as $row) {
            if (isset($orders[$row['c']])) {
                $orders[$row['c']]->jobs()->create([
                    'member_id' => $designers[$row['by']], 'category' => $row['cat'], 'title' => $row['t'], 'approved_at' => $this->past($row['ts']),
                ]);
            }
        }

        $videoOrders = [];
        foreach ($data['content']['cls'] as $i => $row) {
            $videoOrders[$i] = VideoOrder::create([
                'client_id' => ($clients[$row['code'] ?? ''] ?? null)?->id, 'name' => $row['n'],
                'deadline_days' => $row['dld'], 'onboarded_at' => $this->past($row['obts']),
            ]);
        }
        foreach ($data['content']['jobs'] as $row) {
            $job = $videoOrders[$row['c']]->jobs()->create([
                'title' => $row['t'], 'category' => $row['cat'], 'stage' => $row['st'], 'urgent' => (bool) $row['urg'], 'urgent_until' => $this->at($row['udl']),
            ]);
            foreach ($row['stg'] as $stage => $step) {
                $job->stages()->create([
                    'stage' => $stage, 'member_id' => $this->users[$step['by']] ?? null, 'assigned_at' => $this->past($step['as']),
                    'accepted_at' => $this->past($step['ac']), 'done_at' => $this->past($step['dn']), 'due_at' => $this->at($step['due']),
                    'link' => $step['link'], 'penalised' => $this->at($step['due'])->lessThan($this->past($step['dn']) ?? now()),
                ]);
            }
            foreach ($row['cor'] as $round => $fix) {
                $job->corrections()->create([
                    'member_id' => $this->users[$fix['by']] ?? null, 'note' => $fix['note'], 'round' => $round + 1,
                    'requested_at' => $this->past($fix['ts']), 'fixed_at' => $this->past($fix['fx']), 'link' => $fix['link'],
                ]);
            }
        }
        foreach ($data['disc'] as $row) {
            Restriction::create(['member_id' => $this->users[$row['n']], 'reason' => $row['why'], 'automatic' => (bool) $row['auto'], 'at' => $this->past($row['ts'])]);
        }
    }

    /** LL-1024: a package past the halfway mark, with a portal password, to try the client side. */
    private function sampleClient(array $portal): void
    {
        $start = today()->subDays(14)->addHours(11);
        $owner = $this->users['তানিয়া'];
        $lead = Lead::create([
            'name' => 'সাদিয়া আফরিন', 'phone' => '01711000000', 'business' => 'গ্লো স্কিন বিডি', 'source' => 'direct', 'category' => 0,
            'business_age' => 2, 'ad_budget' => 2, 'start_speed' => 0, 'status' => Lead::SOLD, 'owner_id' => $owner, 'arrived_at' => $start->copy()->subDays(2),
        ]);
        $lead->events()->create(['kind' => 'timeline', 'body' => 'ফর্ম জমা দিয়েছে (ল্যান্ডিং পেজ (সরাসরি))', 'at' => $lead->arrived_at]);
        $quotation = $lead->quotations()->create([
            'member_id' => $owner, 'status' => Quotation::CONFIRMED, 'discount' => 6600,
            'issued_at' => $start->copy()->subDay(), 'accepted_at' => $start, 'accepted_by' => 'client',
        ]);
        foreach ([[0, 8], [1, 2], [2, 2], [3, 2]] as [$service, $qty]) {
            [$name, $price, $kind] = config('lenslumino.defaults.services')[$service];
            $quotation->items()->create(['service' => $name, 'kind' => $kind, 'qty' => $qty, 'price' => $price]);
        }
        $client = $quotation->client()->create([
            'number' => 1024, 'lead_id' => $lead->id, 'member_id' => $owner, 'password' => self::PASSWORD, 'joined_at' => $start,
            'terms' => [
                'lines' => ['প্রতিটি কাজে সর্বোচ্চ ২ বার রিভিশন করা যাবে।', '৫০% অগ্রিম, বাকি ৫০% কাজ অর্ধেক শেষ হলে।', 'অনুমোদনের পর কাজের মূল ফাইল পোর্টাল থেকে ডাউনলোড করা যাবে।'],
                'at' => $start->getTimestampMs(),
            ],
        ]);
        $quotation->invoices()->createMany([
            ['client_id' => $client->id, 'installment' => 1, 'amount' => 5000, 'status' => Invoice::PAID, 'issued_at' => $start, 'due_at' => $start->copy()->addDays(3), 'paid_at' => $start->copy()->addHours(2), 'method' => 0, 'trx_id' => 'DEMO1024A1'],
            ['client_id' => $client->id, 'installment' => 2, 'amount' => 5000, 'status' => Invoice::SENT, 'issued_at' => now()->subDay(), 'due_at' => now()->addDays(2)],
        ]);

        $done = collect($portal['done'])->where('d', '>=', -14)->where('ty', '<', 2)->sortBy('d');
        $order = DesignOrder::create([
            'client_id' => $client->id, 'name' => $lead->business, 'total' => 12, 'done' => $done->count(),
            'motion_total' => 2, 'motion_done' => $done->where('ty', 1)->count(), 'onboarded_at' => $start->copy()->addHours(2),
        ]);
        foreach ($done->values() as $i => $work) {
            $order->jobs()->create([
                'member_id' => [$this->users['রাফি'], $this->users['নুসরাত']][$i % 2], 'title' => $work['t'],
                'category' => $work['ty'] === 1 ? 5 : ($work['sub'] === 'ad' ? 1 : 0),
                'approved_at' => today()->addDays($work['d'])->addHours(15),
            ]);
        }
        VideoOrder::where('name', $lead->business)->update(['client_id' => $client->id]);
        foreach ($portal['up'] as $row) {
            $client->deliveries()->create(['title' => $row['t'], 'type' => $row['ty'], 'due_on' => today()->addDays($row['d'])]);
        }
        foreach ($portal['fb'] as $row) {
            $client->feedback()->create(['subject' => $row['w'], 'body' => $row['x'], 'status' => $row['st'], 'at' => $this->past($row['t'])]);
        }
        $client->ads()->createMany([
            ['campaign' => 'শীতের অফার, মেসেজ', 'platform' => 'Facebook', 'spend' => 4200, 'messages' => 138, 'running' => true],
            ['campaign' => 'ফেসওয়াশ রিল', 'platform' => 'Instagram', 'spend' => 1800, 'messages' => 41, 'running' => false],
        ]);
    }
}
