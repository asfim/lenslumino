<?php

namespace App\Services;

use App\Models\AccountTxn;
use App\Models\AdSpend;
use App\Models\AuditLog;
use App\Models\Client;
use App\Models\DesignJob;
use App\Models\DesignOrder;
use App\Models\DollarRate;
use App\Models\Expense;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\NewsletterSubscriber;
use App\Models\Quotation;
use App\Models\Restriction;
use App\Models\Setting;
use App\Models\User;
use App\Models\VideoJob;
use App\Models\VideoOrder;
use Carbon\CarbonInterface;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Support\Collection;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

/**
 * Builds the dashboard's data in the shape public/js/app reads.
 * Each part is cut to what the member may see, so nothing private reaches their browser.
 */
class StateBuilder
{
    public const PARTS = ['team', 'settings', 'leads', 'sales', 'fin', 'design', 'content', 'disc', 'rbac'];

    public const DEPARTMENT_LABELS = ['sales' => 'সেলস', 'design' => 'গ্রাফিক ডিজাইন', 'content' => 'কনটেন্ট', 'acc' => 'অ্যাকাউন্টস'];

    private const ROLE_LABELS = ['admin' => 'অ্যাডমিন', 'head' => 'ডিপার্টমেন্ট হেড', 'member' => 'মেম্বার'];

    private const VIEW_ROLES = ['sales' => 'sales', 'design' => 'designer', 'content' => 'content', 'acc' => 'acc'];

    private ?Collection $members = null;

    public function __construct(private Production $production) {}

    public function build(User $user, ?array $parts = null): array
    {
        $this->members = null;
        $state = [];
        foreach (array_intersect(self::PARTS, $parts ?? self::PARTS) as $part) {
            $state += $this->{$part}($user);
        }

        return $state;
    }

    public static function ms(?CarbonInterface $date): ?int
    {
        return $date?->getTimestampMs();
    }

    /** Everyone, active members first, so a departed member's records keep their name. */
    private function members(): Collection
    {
        return $this->members ??= User::with(['roles', 'permissions'])->orderByDesc('active')->orderBy('id')->get();
    }

    private function department(string $department): Collection
    {
        return $this->members()->where('department', $department)->values();
    }

    /** Member id → position in the department list, which is how the front end refers to people. */
    private function positions(string $department): Collection
    {
        return $this->department($department)->pluck('id')->flip();
    }

    private function name(?int $id): string
    {
        return $id ? ($this->members()->firstWhere('id', $id)->name ?? '') : 'অ্যাডমিন';
    }

    private function team(User $user): array
    {
        $list = fn (string $department) => [
            'n' => $this->department($department)->pluck('name'),
            'id' => $this->department($department)->pluck('id'),
            'on' => $this->department($department)->where('active', true)->count(),
        ];

        return ['team' => [
            'me' => [
                'id' => $user->id,
                'n' => $user->name,
                'dep' => $user->department,
                'role' => $user->isAdmin() ? 'admin' : self::VIEW_ROLES[$user->department],
                'spatie_roles' => $user->getRoleNames()->values(),
                'head' => $user->isHead(),
                'self' => $user->seesOnlyOwn(),
                'menus' => array_values(array_filter(User::MENUS, fn (string $m) => $user->hasMenu($m))),
                'perms' => $user->getAllPermissions()->pluck('name')->values(),
                'money' => $user->seesDues(),
                'portals' => $user->canViewPortals(),
                'sales' => $this->positions('sales')[$user->id] ?? null,
                'design' => $this->positions('design')[$user->id] ?? null,
                'pos' => $user->positions ?? [],
            ],
            'sales' => $list('sales'),
            'design' => $list('design'),
        ]];
    }

    private function settings(User $user): array
    {
        return [
            'offer' => Setting::read('offer'),
            'tg' => (bool) Setting::read('telegram'),
            'company' => Setting::read('company'),
            'services' => Setting::read('services'),
            'cms' => $user->hasMenu('sales', 'admin') ? SiteContent::forDashboard() : null,
            'work' => $user->hasMenu('sales', 'admin') ? Setting::read('work_samples') : null,
            'partners' => $user->hasMenu('sales', 'admin') ? Setting::read('partners') : null,
            'subscribers' => $user->hasMenu('sales', 'admin')
                ? NewsletterSubscriber::latest('id')->get()->map(fn (NewsletterSubscriber $s) => ['id' => $s->id, 'email' => $s->email, 'at' => self::ms($s->created_at)])
                : [],
            'sources' => $user->hasMenu('sales', 'acc')
                ? Lead::whereNotIn('source', ['fb-ad', 'youtube', 'direct', 'manual'])->distinct()->pluck('source')
                : [],
        ];
    }

    private function leads(User $user): array
    {
        if (! $user->hasMenu('sales')) {
            // Dues and account pages only need to name the client.
            return ['leads' => $user->seesDues()
                ? Lead::orderByDesc('arrived_at')->get()->map(fn (Lead $lead) => self::blankAnswers() + [
                    'id' => $lead->id, 'ts' => self::ms($lead->arrived_at), 'biz' => $lead->business, 'name' => $lead->name,
                    'phone' => '', 'src' => $lead->source, 'st' => $lead->status, 'owner' => null, 'notes' => [], 'tl' => [],
                ])
                : []];
        }

        $owners = $this->positions('sales');
        $events = fn (Lead $lead, string $kind) => $lead->events->where('kind', $kind)
            ->map(fn ($event) => ['t' => self::ms($event->at), 'by' => $event->author, 'x' => $event->body])->values();

        return ['leads' => Lead::with('events')->orderByDesc('arrived_at')->orderByDesc('id')->get()->map(fn (Lead $lead) => [
            ...self::blankAnswers(),
            ...($lead->answers ?? []),
            'id' => $lead->id,
            'ts' => self::ms($lead->arrived_at),
            'name' => $lead->name,
            'phone' => $lead->phone,
            'biz' => $lead->business,
            'link' => $lead->link,
            'cat' => $lead->category,
            'age' => $lead->business_age,
            'adb' => $lead->ad_budget,
            'sp' => $lead->start_speed,
            'src' => $lead->source,
            'msrc' => $lead->manual_source,
            'owner' => $lead->owner_id ? $owners[$lead->owner_id] ?? null : null,
            'st' => $lead->status,
            'nf' => self::ms($lead->follow_up_at),
            'lr' => $lead->lost_reason,
            'notes' => $events($lead, 'note'),
            'tl' => $events($lead, 'timeline'),
        ])];
    }

    public static function blankAnswers(): array
    {
        return [
            'prod' => '', 'ageO' => '', 'ch' => [], 'mk' => null, 'pr' => [], 'prO' => '', 'goal' => null, 'sv' => [],
            'cq' => null, 'ct' => [], 'kt' => null, 'kd' => null, 'ap' => [], 'ab' => null, 'ag' => null, 'tm' => null,
            'sq' => [], 'vol' => null, 'lsr' => [],
        ];
    }

    private function sales(User $user): array
    {
        $target = Setting::read('target');
        if (! $user->hasMenu('sales') && ! $user->seesDues()) {
            return ['sales' => ['q' => [], 'inv' => [], 'cl' => [], 'tgt' => $target, 'rn' => (object) []]];
        }

        $index = $this->positions('sales');
        $by = fn (?int $id) => $id ? $index[$id] ?? null : null;
        $clients = Client::withCount(['feedback as new_feedback' => fn ($query) => $query->where('status', 0)])->orderBy('id')->get();
        $codes = $clients->mapWithKeys(fn (Client $client) => [$client->id => $client->code]);
        $renewed = $clients->whereNotNull('renewal_contacted_at')
            ->mapWithKeys(fn (Client $client) => [$client->code => self::ms($client->renewal_contacted_at)])->all();

        return ['sales' => [
            'q' => Quotation::with('items')->orderBy('id')->get()->map(fn (Quotation $q) => [
                'id' => $q->id,
                'no' => $q->number(),
                'lid' => $q->lead_id,
                'items' => $q->items->map(fn ($item) => ['n' => $item->service, 'q' => $item->qty, 'p' => $item->price, 'k' => $item->kind]),
                'disc' => $q->discount,
                'dl' => $q->delivery_days,
                'ts' => self::ms($q->issued_at),
                'st' => $q->status,
                'acc' => self::ms($q->accepted_at),
                'by' => $by($q->member_id),
                'msg' => $q->message,
                'cby' => $q->accepted_by,
                'url' => $q->publicUrl(),
                'pl' => self::ms($q->pay_later_at),
                'lock' => $q->locked,
                'cx' => $q->cancelled_at
                    ? ['ts' => self::ms($q->cancelled_at), 'why' => $q->cancel_reason, 'ref' => $q->refund_amount, 'wo' => $q->write_off_amount]
                    : null,
            ]),
            'inv' => Invoice::orderBy('id')->get()
                ->map(fn (Invoice $v) => self::invoice($v) + ['q' => $v->quotation_id, 'code' => $codes[$v->client_id] ?? '']),
            'cl' => $clients->map(fn (Client $client) => [
                'id' => $client->id,
                'code' => $client->code,
                'lid' => $client->lead_id,
                'q' => $client->quotation_id,
                'ts' => self::ms($client->joined_at),
                'by' => $by($client->member_id),
                'ask' => self::ms($client->reset_requested_at),
                'fb' => $client->new_feedback,
            ]),
            'tgt' => $target,
            'rn' => (object) (Setting::read('renewals') + $renewed),
        ]];
    }

    public static function invoice(Invoice $invoice): array
    {
        return [
            'id' => $invoice->id,
            'no' => $invoice->number(),
            'k' => $invoice->installment,
            'amt' => $invoice->amount,
            'ts' => self::ms($invoice->issued_at),
            'due' => self::ms($invoice->due_at),
            'st' => $invoice->status,
            'paid' => self::ms($invoice->paid_at),
            'trx' => $invoice->trx_id,
            'pm' => $invoice->method,
            'shot' => $invoice->screenshot ? route('media.payment', $invoice) : '',
            'note' => $invoice->note,
            'wo' => self::ms($invoice->written_off_at),
        ];
    }

    private function fin(User $user): array
    {
        $fin = [
            'kpi' => Setting::read('kpi'),
            'mem' => $this->members()->where('active', true)->map(fn (User $member) => [
                'id' => $member->id,
                'n' => $member->name,
                'dep' => self::DEPARTMENT_LABELS[$member->department],
                'role' => self::ROLE_LABELS[$member->getRoleNames()->first() ?? $member->role] ?? self::ROLE_LABELS['member'],
                'spatie_role' => $member->getRoleNames()->first() ?? $member->role,
                'pos' => $member->positions ?: null,
                'perm' => [
                    'g' => array_values(array_filter(User::MENUS, fn (string $m) => $member->hasMenu($m))),
                    'pv' => $member->canViewPortals(),
                    'own' => $member->seesOnlyOwn(),
                    'money' => $member->seesDues(),
                    'spatie' => $member->getAllPermissions()->pluck('name')->values(),
                ],
            ] + ($user->isAdmin() ? ['sal' => $member->salary, 'email' => $member->email] : []))->values(),
            'log' => $user->isAdmin()
                ? AuditLog::orderByDesc('id')->limit(200)->get()->map(fn (AuditLog $log) => ['ts' => self::ms($log->at), 'x' => $log->body])
                : [],
            'rates' => (object) [], 'mk' => [], 'inv' => [], 'lr' => [], 'rf' => [], 'tr' => [], 'ex' => [],
            'prj' => [], 'wal' => [], 'fee' => 0, 'warn' => 0, 'pay' => ['tot' => 0, 'done' => 0],
        ];

        if ($user->hasMenu('sales', 'acc')) {
            $fin['rates'] = (object) DollarRate::orderBy('day')->get()->mapWithKeys(fn (DollarRate $rate) => [substr($rate->day, 0, 10) => $rate->rate])->all();
            $fin['fee'] = (float) Setting::read('card_fee');
            $fin['mk'] = AdSpend::orderBy('day')->orderBy('id')->get()->map(fn (AdSpend $ad) => [
                'id' => $ad->id,
                'ts' => self::ms($ad->day->setTime(12, 0)),
                'cmp' => $ad->campaign, 'cid' => $ad->campaign_id,
                'usd' => $ad->usd, 'rate' => $ad->rate, 'fee' => $ad->fee_percent, 'amt' => $ad->amount,
                'msg' => $ad->messages, 'note' => 'Meta Ads', 'src' => 'fb-ad',
            ]);
        }

        if ($user->hasMenu('acc')) {
            $txns = AccountTxn::orderBy('at')->orderBy('id')->get()->map(fn (AccountTxn $txn) => [
                'type' => $txn->type, 'ts' => self::ms($txn->at), 'amt' => $txn->amount, 'note' => $txn->note,
                'ty' => $txn->type === 'invest' ? 'inv' : 'loan',
            ]);
            $fin['inv'] = $txns->whereIn('type', ['loan', 'invest'])->values();
            $fin['lr'] = $txns->where('type', 'repay')->values();
            $fin['rf'] = $txns->where('type', 'refund')->values();
            $fin['tr'] = $txns->where('type', 'transfer')->values();
            $fin['ex'] = Expense::orderBy('at')->orderBy('id')->get()->map(fn (Expense $expense) => [
                'id' => $expense->id, 'ts' => self::ms($expense->at), 'amt' => $expense->amount, 'cat' => $expense->category,
                'note' => $expense->note, 'prj' => $expense->project, 'wal' => $expense->wallet,
                'rc' => $expense->receipt ? route('media.receipt', $expense) : '',
            ]);
            $fin['prj'] = Setting::read('projects');
            $fin['wal'] = Setting::read('wallets');
            $fin['warn'] = (int) Setting::read('sub_warning');
            $fin['pay'] = self::payroll();
        }

        return ['fin' => $fin];
    }

    /** This month's salary bill and how much of it is already in expenses. */
    public static function payroll(): array
    {
        return [
            'tot' => (int) User::active()->sum('salary'),
            'done' => (int) Expense::where('category', Expense::SALARY)->where('at', '>=', now()->startOfMonth())->sum('amount'),
        ];
    }

    private function design(User $user): array
    {
        $full = $user->hasMenu('design');
        $state = ['cap' => (int) Setting::read('design_capacity'), 'cls' => [], 'w' => [], 'plan' => [[], [], []]];
        if (! $full && ! $user->hasMenu('sales')) {
            return ['design' => $state];
        }

        $orders = DesignOrder::with('client')->orderBy('id')->get();
        $index = $orders->pluck('id')->flip();
        $state['cls'] = $orders->map(fn (DesignOrder $order) => [
            'id' => $order->id,
            'n' => $order->name,
            // A cancelled package owes nothing more, but its progress is still measured on the original total.
            't' => $order->closed ? $order->done : $order->total,
            't0' => $order->total,
            'd' => $order->done,
            'ob' => (int) $order->onboarded_at->copy()->startOfDay()->diffInDays(today()),
            'dlD' => $order->deadline_days,
            'code' => $order->client?->code,
            'po' => $order->client !== null && ($user->isAdmin() || $user->can_view_portals),
        ]);

        if ($full) {
            $by = $this->positions('design');
            $state['w'] = DesignJob::orderBy('approved_at')->orderBy('id')->get()->map(fn (DesignJob $job) => [
                'id' => $job->id,
                'c' => $index[$job->design_order_id],
                'cat' => $job->category,
                't' => $job->title,
                'by' => $job->member_id ? $by[$job->member_id] ?? null : null,
                'ts' => self::ms($job->approved_at),
                'rd' => $job->round,
                'img' => $job->preview(),
                'file' => $job->file ? route('media.design', $job) : '',
            ]);
            $state['plan'] = collect($this->production->plan())->map(fn (array $day) => collect($day)
                ->filter(fn (array $row) => isset($index[$row['o']]))
                ->map(fn (array $row) => ['i' => $index[$row['o']], 'n' => $row['n'], 'o' => $row['o']])->values());
        }

        return ['design' => $state];
    }

    private function content(User $user): array
    {
        $full = $user->hasMenu('content');
        $state = ['sla' => Setting::read('stage_days'), 'cls' => [], 'jobs' => []];
        if (! $full && ! $user->hasMenu('sales')) {
            return ['content' => $state];
        }

        $orders = VideoOrder::with(['client', 'jobs.stages', 'jobs.corrections'])->orderBy('id')->get();
        $delivered = fn (VideoOrder $order) => $order->jobs->where('stage', VideoJob::DELIVERED)->count();
        $state['cls'] = $orders->map(fn (VideoOrder $order) => [
            'id' => $order->id,
            'n' => $order->name,
            't' => $order->closed ? $delivered($order) : $order->jobs->count(),
            't0' => $order->jobs->count(),
            'd' => $delivered($order),
            'ob' => (int) $order->onboarded_at->copy()->startOfDay()->diffInDays(today()),
            'obts' => self::ms($order->onboarded_at),
            'dld' => $order->deadline_days,
            'code' => $order->client?->code,
            'po' => $order->client !== null && ($user->isAdmin() || $user->can_view_portals),
        ]);
        $state['jobs'] = $orders->flatMap(fn (VideoOrder $order, int $c) => $order->jobs
            ->reject(fn (VideoJob $job) => $order->closed && $job->stage < VideoJob::DELIVERED)
            ->map(fn (VideoJob $job) => $full
                ? $this->videoJob($job, $c)
                : ['id' => $job->id, 'c' => $c, 'st' => $job->stage, 'stg' => [], 'cor' => []]))->values();

        return ['content' => $state];
    }

    private function videoJob(VideoJob $job, int $order): array
    {
        return [
            'id' => $job->id,
            'c' => $order,
            't' => $job->title,
            'cat' => $job->category,
            'st' => $job->stage,
            'urg' => $job->urgent ? 1 : 0,
            'udl' => self::ms($job->urgent_until),
            'hold' => self::ms($job->hold_since),
            'hw' => $job->hold_reason,
            'stg' => $job->stages->map(fn ($stage) => [
                'by' => $this->name($stage->member_id), 'as' => self::ms($stage->assigned_at), 'due' => self::ms($stage->due_at),
                'ac' => self::ms($stage->accepted_at), 'dn' => self::ms($stage->done_at), 'link' => $stage->link,
            ])->values(),
            'cor' => $job->corrections->map(fn ($correction) => [
                'ts' => self::ms($correction->requested_at), 'note' => $correction->note, 'by' => $this->name($correction->member_id),
                'fx' => self::ms($correction->fixed_at), 'link' => $correction->link, 'rd' => $correction->round,
            ])->values(),
        ];
    }

    private function disc(User $user): array
    {
        $this->production->penaliseMissedDeadlines();

        $list = Restriction::with('member')
            ->where('at', '>=', now()->subDays(90)->min(now()->startOfMonth()))
            ->when(! $user->isAdmin(), fn ($query) => $user->isHead()
                ? $query->whereHas('member', fn ($member) => $member->where('department', $user->department))
                : $query->where('member_id', $user->id))
            ->orderBy('at')->get();

        return ['disc' => Setting::read('discipline') + ['list' => $list->map(fn (Restriction $restriction) => [
            'id' => $restriction->id,
            'n' => $restriction->member->name,
            'dep' => self::DEPARTMENT_LABELS[$restriction->member->department],
            'ts' => self::ms($restriction->at),
            'why' => $restriction->reason,
            'auto' => $restriction->automatic ? 1 : 0,
        ])]];
    }

    private function rbac(User $user): array
    {
        if (! $user->isAdmin()) {
            return ['rbac' => ['roles' => [], 'permissions' => [], 'groups' => []]];
        }

        $corePermissions = ['menu.admin', 'menu.acc', 'menu.sales', 'menu.content', 'menu.design', 'portals.view', 'work.own_only', 'money.view'];
        $definedGroups = RolePermissionSeeder::GROUPS;
        $labels = RolePermissionSeeder::labels();
        $groupByPermission = [];
        foreach ($definedGroups as $group) {
            foreach (array_keys($group['items']) as $name) {
                $groupByPermission[$name] = $group['key'];
            }
        }

        $allPermissions = Permission::orderBy('id')->get()->map(fn (Permission $permission) => [
            'id' => $permission->id,
            'name' => $permission->name,
            'label' => $labels[$permission->name] ?? $permission->name,
            'group' => $groupByPermission[$permission->name] ?? (str_contains($permission->name, '.') ? explode('.', $permission->name)[0] : 'custom'),
            'core' => in_array($permission->name, $corePermissions, true),
        ])->values();

        $knownKeys = array_column($definedGroups, 'key');
        $groups = collect($definedGroups)->map(fn (array $group) => [
            'key' => $group['key'],
            'label' => $group['label'],
            'color' => $group['color'],
            'permissions' => $allPermissions->where('group', $group['key'])->values(),
        ])->values();

        $custom = $allPermissions->reject(fn (array $p) => in_array($p['group'], $knownKeys, true))->values();
        if ($custom->isNotEmpty()) {
            $groups->push([
                'key' => 'custom',
                'label' => 'কাস্টম পারমিশন',
                'color' => '#475467',
                'permissions' => $custom,
            ]);
        }

        return ['rbac' => [
            'roles' => Role::with('permissions')->withCount('users')->orderBy('id')->get()->map(fn (Role $role) => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->permissions->pluck('name')->values(),
                'users_count' => $role->users_count,
                'core' => in_array($role->name, ['admin', 'head', 'member'], true),
            ])->values(),
            'permissions' => $allPermissions,
            'groups' => $groups,
        ]];
    }
}
