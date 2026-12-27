<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\Quotation;
use App\Models\Restriction;
use App\Models\User;
use App\Models\VideoJob;
use App\Services\Production;
use App\Services\SiteContent;
use Database\Seeders\AdminSeeder;
use Database\Seeders\DemoSeeder;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/** The rules from the system guide, checked through the same requests the pages send. */
class SystemTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $sales;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->admin = $this->member('অ্যাডমিন', 'sales', ['role' => 'admin']);
        $this->sales = $this->member('তানিয়া', 'sales');
    }

    private function member(string $name, string $department, array $fields = []): User
    {
        $user = User::factory()->create($fields + ['name' => $name, 'department' => $department, 'menus' => [$department]])->fresh();
        $user->syncAccessFromLegacyColumns();

        return $user->fresh(['roles', 'permissions']);
    }

    private function lead(array $fields = []): Lead
    {
        return Lead::create($fields + ['name' => 'রহিম', 'phone' => '01700000001', 'business' => 'রহিম ফ্যাশন', 'arrived_at' => now()]);
    }

    /** 4 designs and 2 videos: 8,000 taka. */
    private function quote(Lead $lead, array $extra = []): Quotation
    {
        $id = $this->actingAs($this->sales)->postJson('/dashboard/quotations', $extra + [
            'lid' => $lead->id, 'disc' => 0, 'dl' => 30,
            'items' => [['n' => 'Regular Post Design', 'q' => 4, 'p' => 500], ['n' => 'Promotional Content / Reel', 'q' => 2, 'p' => 3000]],
        ])->assertOk()->json('id');

        return Quotation::find($id);
    }

    private function paidClient(): Client
    {
        $quotation = $this->quote($this->lead());
        $this->postJson("/dashboard/quotations/$quotation->id/confirm")->assertOk();
        $invoice = $quotation->invoice(1);
        $this->postJson("/dashboard/invoices/$invoice->id/record", ['pm' => 0, 'trx' => 'ABC12345'])->assertOk();
        $this->postJson("/dashboard/invoices/$invoice->id/confirm")->assertOk();

        return $quotation->client()->first();
    }

    private function upload(User $designer, Client $client, array $extra = [])
    {
        $order = $client->designOrder()->first();

        return $this->actingAs($designer)->post('/dashboard/design/upload', $extra + [
            'order' => $order->id, 'category' => 0, 'round' => 0, 'member' => $designer->id,
            'file' => UploadedFile::fake()->createWithContent('a.gif', base64_decode('R0lGODlhAQABAAAAACwAAAAAAQABAAA=')),
        ], ['Accept' => 'application/json']);
    }

    public function test_form_makes_one_lead_without_an_owner(): void
    {
        $form = [
            'name' => 'করিম', 'phone' => '01711-223344', 'biz' => 'করিম স্টোর', 'cat' => 0, 'age' => 3, 'ch' => [0], 'adb' => 3,
            'mk' => 0, 'pr' => [1], 'goal' => 0, 'sv' => [0], 'cq' => 0, 'kt' => 1, 'sp' => 0, 'tm' => 0, 'src' => 'fb-ad',
        ];
        $this->postJson('/leads', $form)->assertCreated();
        $this->postJson('/leads', $form)->assertCreated();
        $this->postJson('/leads', ['website' => 'x'])->assertCreated();
        $this->postJson('/leads', ['phone' => '123'] + $form)->assertStatus(422);

        $lead = Lead::sole();
        $this->assertNull($lead->owner_id);
        $this->assertSame('01711223344', $lead->phone);
        $this->assertSame(8, $lead->score);
        $this->assertArrayNotHasKey('kt', $lead->answers);
    }

    public function test_public_link_books_and_a_confirmed_advance_makes_the_sale(): void
    {
        $quotation = $this->quote($this->lead());
        $url = "/q/$quotation->token";
        $this->app['auth']->logout();
        $this->get($url)->assertNotFound();
        $this->actingAs($this->sales)->postJson("/dashboard/quotations/$quotation->id/send", ['msg' => 'কোটেশন'])->assertOk();
        $this->app['auth']->logout();
        $this->get($url)->assertOk();
        $this->get('/q/'.str_repeat('a', 40))->assertNotFound();
        $this->postJson("$url/confirm")->assertOk();

        $this->assertSame(Lead::PROPOSED, $quotation->lead->fresh()->status);
        $client = $quotation->client()->first();
        $this->assertFalse($client->portalOpen());
        $this->assertNull($client->designOrder);

        $this->postJson("$url/pay", ['invoice' => $quotation->invoice(1)->id, 'pm' => 0, 'trx' => 'TRX98765'])->assertOk();
        $invoice = $quotation->invoice(1)->fresh();
        $this->assertSame(Invoice::CHECKING, $invoice->status);
        $this->assertTrue($invoice->due_at->isSameDay(now()->addDays(3)));

        $this->actingAs($this->sales)->postJson("/dashboard/invoices/$invoice->id/confirm")->assertOk();
        $this->assertSame(Lead::SOLD, $quotation->lead->fresh()->status);
        $this->assertSame(4, $client->fresh()->designOrder->total);
        $this->assertCount(2, $client->fresh()->videoOrder->jobs);
        $this->assertTrue($client->fresh()->portalOpen());
    }

    public function test_sold_status_cannot_be_set_by_hand(): void
    {
        $lead = $this->lead();
        $this->actingAs($this->sales)->postJson("/dashboard/leads/$lead->id/status", ['st' => 4])->assertStatus(422);
    }

    public function test_a_trx_id_works_once(): void
    {
        $this->paidClient();
        $second = $this->quote($this->lead(['phone' => '01700000002']));
        $this->postJson("/dashboard/quotations/$second->id/confirm")->assertOk();
        $this->postJson("/dashboard/invoices/{$second->invoice(1)->id}/record", ['pm' => 1, 'trx' => 'abc12345'])->assertStatus(422);
    }

    public function test_half_the_work_opens_the_second_invoice_and_stops_deliveries_until_paid(): void
    {
        $client = $this->paidClient();
        $designer = $this->member('রাফি', 'design');
        $second = $client->quotation->invoice(2);

        $this->upload($designer, $client)->assertOk();
        $this->upload($designer, $client)->assertOk();
        $this->upload($designer, $client, ['round' => 1])->assertOk();
        $this->assertSame(Invoice::NOT_SENT, $second->fresh()->status);
        $this->assertSame(2, $client->designOrder()->first()->done);

        $this->upload($designer, $client)->assertOk();
        $this->assertSame(Invoice::SENT, $second->fresh()->status);
        $this->upload($designer, $client)->assertStatus(422);
        $this->assertCount(4, Storage::allFiles('designs'));

        $this->actingAs($this->sales)->postJson("/dashboard/invoices/$second->id/record", ['pm' => 3])->assertOk();
        $this->postJson("/dashboard/invoices/$second->id/confirm")->assertOk();
        $this->upload($designer, $client)->assertOk();
        $this->upload($designer, $client)->assertStatus(422);
    }

    public function test_pay_later_lock_and_automatic_unlock(): void
    {
        $quotation = $this->quote($this->lead());
        $this->postJson("/dashboard/quotations/$quotation->id/confirm")->assertOk();
        $this->postJson("/dashboard/quotations/$quotation->id/pay-later")->assertForbidden();
        $this->actingAs($this->admin)->postJson("/dashboard/quotations/$quotation->id/pay-later")->assertOk();

        $first = $quotation->invoice(1)->fresh();
        $this->assertTrue($first->due_at->isSameDay(now()->addDays(30)));
        $this->assertSame(Lead::SOLD, $quotation->lead->fresh()->status);
        $this->postJson("/dashboard/quotations/$quotation->id/lock")->assertOk();
        $this->upload($this->member('রাফি', 'design'), $quotation->client()->first())->assertStatus(422);

        $this->actingAs($this->sales)->postJson("/dashboard/invoices/$first->id/record", ['pm' => 3])->assertOk();
        $this->postJson("/dashboard/invoices/$first->id/confirm")->assertOk();
        $this->assertFalse($quotation->fresh()->locked);
    }

    public function test_only_an_admin_cancels_and_never_refunds_more_than_was_paid(): void
    {
        $client = $this->paidClient();
        $url = "/dashboard/quotations/$client->quotation_id/cancel";
        $this->postJson($url, ['why' => 'x', 'refund' => 0])->assertForbidden();
        $this->actingAs($this->admin)->postJson($url, ['why' => 'মত বদলেছেন', 'refund' => 4001])->assertStatus(422);
        $this->postJson($url, ['why' => 'মত বদলেছেন', 'refund' => 1000])->assertOk();

        $this->assertSame(4000, $client->quotation->fresh()->write_off_amount);
        $this->assertDatabaseHas('account_txns', ['type' => 'refund', 'amount' => 1000]);
        $this->assertTrue($client->designOrder()->first()->closed);
        $this->assertFalse($client->fresh()->portalOpen());
    }

    public function test_portal_needs_code_phone_and_password(): void
    {
        $client = $this->paidClient();
        $login = $this->postJson("/dashboard/clients/$client->id/welcome")->assertOk()->json('login');
        $this->app['auth']->logout();
        $details = ['code' => $login['code'], 'phone' => '01700000001', 'password' => $login['password']];

        $this->postJson('/portal/login', ['phone' => '01799999999'] + $details)->assertStatus(422);
        $this->postJson('/portal/login', ['password' => 'wrong'] + $details)->assertStatus(422);
        $this->postJson('/portal/login', $details)->assertOk()->assertJson(['first' => true]);

        // The temporary password only reaches the page that asks for a new one.
        $this->get('/portal')->assertOk()->assertDontSee('INV-');
        $this->postJson('/portal/password', ['password' => 'amar-pass'])->assertOk();
        $this->get('/portal')->assertOk()->assertSee('INV-');
        $this->get('/login')->assertRedirect('/portal');
        $this->assertNull($client->fresh()->temp_password);

        $other = Invoice::create(['quotation_id' => $this->otherQuotation()->id, 'client_id' => $this->otherClient->id, 'installment' => 1, 'amount' => 5, 'status' => 0]);
        $this->postJson("/portal/invoices/$other->id/pay", ['pm' => 0, 'trx' => 'ZZZ99999'])->assertNotFound();
        $this->postJson('/dashboard/leads', [])->assertUnauthorized();
    }

    private Client $otherClient;

    private function otherQuotation(): Quotation
    {
        $quotation = Quotation::create(['lead_id' => $this->lead()->id, 'issued_at' => now(), 'status' => 2]);
        $this->otherClient = Client::create(['number' => 5000, 'lead_id' => $quotation->lead_id, 'quotation_id' => $quotation->id, 'joined_at' => now()]);

        return $quotation;
    }

    public function test_uploaded_work_is_private(): void
    {
        $client = $this->paidClient();
        $designer = $this->member('রাফি', 'design');
        $this->upload($designer, $client)->assertOk();
        $job = $client->designOrder()->first()->jobs()->first();

        $this->actingAs($designer)->get("/media/design/$job->id")->assertOk();
        $this->app['auth']->logout();
        $this->assertGreaterThanOrEqual(400, $this->get("/media/design/$job->id")->status());
        $this->actingAs($client->fresh(), 'client')->get("/media/design/$job->id")->assertOk();
        $this->otherQuotation();
        $this->assertGreaterThanOrEqual(400, $this->actingAs($this->otherClient, 'client')->get("/media/design/$job->id")->status());
    }

    public function test_video_moves_stage_by_stage_to_the_right_person(): void
    {
        $camera = $this->member('তানভীর', 'content', ['positions' => ['cam']]);
        $writer = $this->member('রিয়া', 'content', ['positions' => ['sw']]);
        $editor = $this->member('মৌ', 'content', ['positions' => ['ed']]);
        $job = VideoJob::find($this->paidClient()->videoOrder->jobs[0]->id);
        $link = ['link' => 'https://drive.google.com/file/d/1/view'];

        $this->actingAs($editor)->postJson("/dashboard/videos/$job->id/accept")->assertForbidden();
        $this->actingAs($camera)->postJson("/dashboard/videos/$job->id/accept")->assertOk();
        $this->postJson("/dashboard/videos/$job->id/submit", ['link' => 'মডেল সারা'])->assertOk();
        $this->postJson("/dashboard/videos/$job->id/submit", $link)->assertForbidden();
        $this->actingAs($writer)->postJson("/dashboard/videos/$job->id/submit", ['link' => 'http://evil.test'])->assertStatus(422);
        $this->postJson("/dashboard/videos/$job->id/submit", $link)->assertOk();

        // A pause needs a reason and moves the deadline by as long as it lasted.
        $due = $job->fresh()->currentStage()->due_at;
        $this->postJson("/dashboard/videos/$job->id/hold", ['reason' => 'x'])->assertForbidden();
        $this->actingAs($this->admin)->postJson("/dashboard/videos/$job->id/hold")->assertStatus(422);
        $this->postJson("/dashboard/videos/$job->id/hold", ['reason' => 'প্রোডাক্ট আসেনি'])->assertOk();
        $this->travel(5)->days();
        $this->assertSame(0, app(Production::class)->penaliseMissedDeadlines());
        $this->postJson("/dashboard/videos/$job->id/hold")->assertOk();
        $this->assertEqualsWithDelta(5 * 86400, $due->diffInSeconds($job->fresh()->currentStage()->due_at), 5);

        $this->actingAs($camera)->postJson("/dashboard/videos/$job->id/submit", $link)->assertOk();
        $this->travel(3)->days();
        $this->actingAs($editor)->postJson("/dashboard/videos/$job->id/submit", $link)->assertOk();
        $this->assertSame(VideoJob::DELIVERED, $job->fresh()->stage);
        $this->assertSame($editor->id, Restriction::sole()->member_id);
        app(Production::class)->penaliseMissedDeadlines();
        $this->assertSame(1, Restriction::count());
    }

    public function test_members_only_receive_what_they_may_see(): void
    {
        $this->paidClient();
        $designer = $this->member('রাফি', 'design', ['salary' => 20000]);
        $state = $this->actingAs($designer)->getJson('/dashboard/state')->assertOk()->json('state');
        $this->assertSame([], $state['leads']);
        $this->assertSame([], $state['sales']['inv']);
        $this->assertSame([], $state['fin']['ex']);
        $this->assertSame([], $state['fin']['log']);
        $this->assertStringNotContainsString('"sal"', json_encode($state));

        foreach (['leads', 'expenses', 'members', 'kpi', 'quotations', 'videos/upload', 'rates'] as $path) {
            $this->postJson("/dashboard/$path", [])->assertForbidden();
        }
        $this->actingAs($this->sales);
        foreach (['expenses', 'transactions', 'members', 'design/upload', 'company'] as $path) {
            $this->postJson("/dashboard/$path", [])->assertForbidden();
        }
    }

    public function test_money_rules(): void
    {
        $this->member('হিসাব', 'acc', ['salary' => 10000]);
        $books = User::firstWhere('name', 'হিসাব');
        $this->actingAs($books)->postJson('/dashboard/transactions', ['type' => 'loan', 'amount' => 5000, 'note' => 'ক'])->assertOk();
        $this->postJson('/dashboard/transactions', ['type' => 'repay', 'amount' => 6000, 'note' => 'ক'])->assertStatus(422);
        $this->postJson('/dashboard/payroll', ['amount' => 10000])->assertOk();
        $this->postJson('/dashboard/payroll', ['amount' => 10000])->assertStatus(422);

        $ad = ['campaign' => 'c', 'usd' => 10, 'fee' => 2, 'messages' => 5];
        $yesterday = today()->subDay()->toDateString();
        $this->actingAs($this->sales)->postJson('/dashboard/rates', ['day' => today()->toDateString(), 'rate' => 120])->assertOk();
        $this->postJson('/dashboard/ads', $ad + ['day' => today()->toDateString()])->assertOk();
        $this->assertDatabaseHas('ad_spends', ['amount' => 1224]);
        $this->postJson('/dashboard/ads', $ad + ['day' => $yesterday])->assertForbidden();
        $this->actingAs($this->admin)->postJson('/dashboard/ads', $ad + ['day' => $yesterday])->assertOk();
    }

    public function test_a_removed_member_is_signed_out_and_keeps_their_history(): void
    {
        $lead = $this->lead(['owner_id' => $this->sales->id]);
        $this->actingAs($this->admin)->postJson("/dashboard/members/{$this->sales->id}/remove")->assertOk();
        $this->assertSame($this->sales->id, $lead->fresh()->owner_id);
        $this->actingAs($this->sales->fresh())->getJson('/dashboard/state')->assertUnauthorized();
    }

    public function test_import_skips_known_and_broken_rows(): void
    {
        $this->lead();
        $csv = "নাম,ফোন,বিজনেস\nরহিম,01700000001,ক\nনতুন,8801812345678,খ\nভুল,123,গ\n";
        $this->actingAs($this->sales)->post('/dashboard/leads/import', ['file' => UploadedFile::fake()->createWithContent('l.csv', $csv)], ['Accept' => 'application/json'])
            ->assertOk()->assertJson(['added' => 1, 'duplicate' => 1, 'invalid' => 1]);
        $this->assertDatabaseHas('leads', ['phone' => '01812345678']);
    }

    public function test_a_fresh_seed_has_only_the_admin_and_the_website_text(): void
    {
        User::query()->delete();
        Lead::query()->delete();
        $this->seed();

        $this->assertSame([AdminSeeder::EMAIL], User::pluck('email')->all());
        $this->assertSame(0, Lead::count() + Client::count() + Quotation::count() + Invoice::count());
        $this->post('/dashboard/login', ['email' => AdminSeeder::EMAIL, 'password' => AdminSeeder::PASSWORD])->assertRedirect('/dashboard');
        $this->get('/dashboard')->assertOk();
        $this->app['auth']->logout();
        $this->get(SiteContent::landingUrl())->assertOk()->assertSee(SiteContent::defaults()['landing']['cases_title']);
    }

    public function test_demo_data_loads_and_clears(): void
    {
        User::query()->delete();
        $this->seed([DemoSeeder::class, RolePermissionSeeder::class]);
        $admin = User::firstWhere('role', 'admin');
        $this->actingAs($admin)->get('/dashboard')->assertOk();
        $this->get('/portal/view/LL-1024')->assertOk()->assertSee('INV-');

        $this->artisan('lenslumino:clear-demo', ['--force' => true])->assertFailed();
        $mine = $this->member('আমি', 'sales', ['role' => 'admin']);
        $this->artisan('lenslumino:clear-demo', ['--force' => true])->assertSuccessful();
        $this->assertSame(0, Lead::count() + Client::count());
        $this->assertSame([$mine->id], User::pluck('id')->all());
        $this->artisan('lenslumino:clear-demo', ['--force' => true])->assertFailed();
    }

    public function test_spatie_role_and_permission_management(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $this->actingAs($this->sales)->postJson('/dashboard/roles', ['name' => 'manager', 'permissions' => []])
            ->assertForbidden();

        $this->actingAs($this->admin)->postJson('/dashboard/permissions', ['name' => 'reports.print'])
            ->assertOk()
            ->assertJsonFragment(['name' => 'reports.print']);

        $response = $this->actingAs($this->admin)->postJson('/dashboard/roles', [
            'name' => 'manager',
            'permissions' => ['menu.sales', 'reports.print'],
        ])->assertOk();

        $this->assertNotEmpty($response->json('state.rbac.groups'));
        $roleId = collect($response->json('state.rbac.roles'))->firstWhere('name', 'manager')['id'];
        $this->assertNotNull($roleId);

        $this->actingAs($this->admin)->postJson("/dashboard/roles/$roleId", [
            'name' => 'sales_manager',
            'permissions' => ['menu.design'],
        ])->assertOk();
        $this->assertDatabaseHas('roles', ['name' => 'sales_manager', 'guard_name' => 'web']);

        $permId = collect($response->json('state.rbac.permissions'))->firstWhere('name', 'reports.print')['id'];
        $this->actingAs($this->admin)->postJson("/dashboard/permissions/$permId", ['name' => 'reports.download'])->assertOk();
        $this->assertDatabaseHas('permissions', ['name' => 'reports.download', 'guard_name' => 'web']);
        $this->actingAs($this->admin)->postJson("/dashboard/permissions/$permId/remove")->assertOk();
        $this->assertDatabaseMissing('permissions', ['name' => 'reports.download']);

        $this->actingAs($this->admin)->postJson("/dashboard/roles/$roleId/remove")->assertOk();
        $this->assertDatabaseMissing('roles', ['name' => 'sales_manager']);

        $adminRoleId = collect($response->json('state.rbac.roles'))->firstWhere('name', 'admin')['id'];
        $this->actingAs($this->admin)->postJson("/dashboard/roles/$adminRoleId/remove")->assertStatus(422);
    }

    public function test_dynamic_cms_updates_landing_and_site(): void
    {
        $this->actingAs($this->admin)->postJson('/dashboard/cms', [
            'section' => 'landing_hero',
            'payload' => [
                'hero_tag' => 'ডাইনামিক ট্যাগ',
                'hero_title' => 'ডাইনামিক ল্যান্ডিং শিরোনাম',
                'hero_sub' => 'ডাইনামিক সাবটাইটেল',
                'hero_btn' => 'শুরু করুন',
                'hero_caption' => 'ডাইনামিক ক্যাপশন',
            ],
        ])->assertOk();

        $this->get(SiteContent::landingUrl())->assertOk()
            ->assertSee('ডাইনামিক ট্যাগ')
            ->assertSee('ডাইনামিক ল্যান্ডিং শিরোনাম');

        $this->actingAs($this->admin)->postJson('/dashboard/cms', [
            'section' => 'site_hero',
            'payload' => [
                'eyebrow' => 'Video Studio',
                'line1' => 'Dynamic Main',
                'line2' => 'Site Headline',
                'subtitle' => 'Reels · Ads',
                'cta1' => 'Start Now',
                'cta2' => 'Talk to Us',
            ],
        ])->assertOk();

        $this->get('/')->assertOk()
            ->assertSee('hero-three-panel-ba', false)
            ->assertSeeInOrder(['Video Studio', 'Dynamic Main', 'Site Headline', 'Reels <i>·</i> Ads', 'Start Now', 'Talk to Us'], false)
            ->assertDontSee('Creative Content Studio');
    }

    public function test_main_site_about_services_portfolio_and_stats_come_from_the_cms(): void
    {
        $save = fn (string $section, array $payload) => $this->actingAs($this->admin)->postJson('/dashboard/cms', ['section' => $section, 'payload' => $payload])->assertOk();
        $save('site_about', ['eyebrow' => 'Who We Are', 'title' => 'Stories That', 'highlight' => 'Sell', 'text' => "First paragraph.\n\nSecond <b>paragraph</b>.", 'btn' => 'Say Hello']);
        $save('site_services', ['title' => 'What We Do', 'items' => [['tab' => 'Reels Lab', 'h1' => 'Reels', 'h2' => 'Lab', 'desc' => 'Short videos that sell.']], 'tags' => ['Fast', '', 'Honest']]);
        $save('site_portfolio', ['title' => "Want Work\nLike This?", 'btn' => 'Ask for a Quote']);
        $save('site_stats', ['items' => [['number' => '120+', 'label' => 'Brands Served']]]);
        $save('site_process', ['title' => 'Our Steps', 'sub' => '', 'items' => [['title' => 'Say Hi', 'text' => 'We talk first.']]]);

        $this->get('/')->assertOk()
            ->assertSee('Who We Are')->assertSee('Stories That')->assertSee('<span>Sell</span>', false)
            ->assertSee('First paragraph.<br />', false)->assertSee('Second &lt;b&gt;paragraph&lt;/b&gt;.', false)->assertSee('Say Hello')
            ->assertSee('What We Do')->assertSee('Reels Lab')->assertSee('Short videos that sell.')->assertSeeInOrder(['<span>Fast</span>', '<span>Honest</span>'], false)
            ->assertDontSee('Meta Ads Service')
            ->assertSee('Want Work<br />', false)->assertSee('Ask for a Quote')
            ->assertSee('120+')->assertSee('Brands Served')->assertDontSee('Client Satisfaction Rate')
            ->assertSee('Our Steps')->assertSee('We talk first.')->assertDontSee('Advance Payment');
    }

    public function test_case_studies_show_uploaded_before_and_after_pictures(): void
    {
        $png = fn () => UploadedFile::fake()->createWithContent('a.png', base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='));
        $upload = fn () => $this->actingAs($this->admin)->post('/dashboard/cms/case-image', ['image' => $png()], ['Accept' => 'application/json'])->assertOk()->json('path');
        $before = $upload();
        $after = $upload();
        $save = fn (array $cases) => $this->actingAs($this->admin)->postJson('/dashboard/cms', ['section' => 'cases', 'payload' => ['title' => 'আগে ও পরে', 'items' => $cases]])->assertOk();

        try {
            $save([
                ['title' => 'ফ্যাশন পেজ', 'work' => 'রিলস', 'result' => 'সেল দ্বিগুণ', 'before' => $before, 'after' => $after],
                ['title' => 'কসমেটিকস', 'work' => 'ফটো', 'result' => '', 'before' => 'https://evil.test/x.png', 'after' => '../.env'],
            ]);

            $this->get(SiteContent::landingUrl())->assertOk()->assertSee(asset($before), false)->assertSee(asset($after), false)
                ->assertSee('সেল দ্বিগুণ')->assertDontSee('evil.test')->assertDontSee('আসল সংখ্যা এখানে বসবে');

            // Taking a picture off a case also deletes its file.
            $save([['title' => 'ফ্যাশন পেজ', 'work' => 'রিলস', 'result' => 'সেল দ্বিগুণ', 'before' => $before, 'after' => '']]);
            $this->assertFileExists(public_path($before));
            $this->assertFileDoesNotExist(public_path($after));
            $this->get(SiteContent::landingUrl())->assertDontSee(asset($after), false);
        } finally {
            $save([]);
        }
        $this->assertFileDoesNotExist(public_path($before));
    }

    public function test_every_landing_and_site_section_takes_its_text_from_the_cms(): void
    {
        $save = fn (string $section, array $payload) => $this->actingAs($this->admin)->postJson('/dashboard/cms', ['section' => $section, 'payload' => $payload])->assertOk();
        $save('landing_hero', ['hero_tag' => 'ট্যাগ', 'hero_title' => 'শিরোনাম', 'hero_points' => ['প্রথম সুবিধা', '', 'তৃতীয় সুবিধা']]);
        $save('logos', ['title' => 'আমাদের ক্লায়েন্ট']);
        $save('form', ['title' => 'ফর্মের শিরোনাম', 'sub' => 'ফর্মের বিবরণ']);
        $save('services', ['landing_title' => 'ল্যান্ডিংয়ের সার্ভিস', 'site_title' => 'সাইটের সার্ভিস', 'items' => [['title' => 'রিলস', 'tagline' => '', 'text' => 'ভিডিও']]]);
        $save('site_partners', ['title' => 'পার্টনার ব্র্যান্ড']);
        $save('contact', ['title' => 'যোগাযোগ করুন', 'text' => 'লেখা', 'btn' => 'ফর্মে যান', 'card_title' => 'কার্ড', 'card_text' => 'কার্ডের লেখা', 'wa_btn' => 'চ্যাট', 'office' => 'অফিস: মিরপুর']);
        $save('footer', ['text' => 'নতুন ফুটার লেখা']);
        $this->actingAs($this->admin)->post('/dashboard/partners', ['partners' => json_encode([['গ্লো স্কিন', 'স্কিনকেয়ার', ''], ['ভেলভেট', 'ক্লোদিং', '']])], ['Accept' => 'application/json'])->assertOk();

        $this->get(SiteContent::landingUrl())->assertOk()->assertSeeInOrder(['প্রথম সুবিধা', 'তৃতীয় সুবিধা'])->assertDontSee('বেশিরভাগ উত্তর ১ ক্লিকে')
            ->assertSee('আমাদের ক্লায়েন্ট')->assertSee('গ্লো স্কিন')->assertSee('ফর্মের শিরোনাম')->assertSee('ফর্মের বিবরণ')
            ->assertSee('ল্যান্ডিংয়ের সার্ভিস')->assertSee('নতুন ফুটার লেখা');
        $this->get('/')->assertOk()->assertSee('id="offer"', false)->assertSee('id="portfolio"', false)->assertDontSee('demo-note', false)
            ->assertSee('পার্টনার ব্র্যান্ড')->assertSee('যোগাযোগ করুন')->assertSee('অফিস: মিরপুর')->assertSee('নতুন ফুটার লেখা');
    }
}
