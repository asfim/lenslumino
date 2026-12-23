<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\SiteContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PagesTest extends TestCase
{
    use RefreshDatabase;

    #[DataProvider('pages')]
    public function test_page_renders(string $url, string $marker): void
    {
        $this->get($url)->assertOk()->assertSee($marker, false);
    }

    public static function pages(): array
    {
        return [
            'home page is the main site' => ['/', 'id="workgrid"'],
            'login' => ['/login', 'id="ploginform"'],
            'client login' => ['/login?as=client', 'id="ploginform"'],
            'employee login' => ['/login?as=employee', 'id="loginform"'],
            'admin login' => ['/login?as=admin', 'id="loginform"'],
            'unknown login type' => ['/login?as=other', 'id="ploginform"'],
        ];
    }

    public function test_guests_are_sent_to_their_own_login(): void
    {
        $this->get('/portal')->assertRedirect('/login?as=client');
        $this->get('/dashboard')->assertRedirect('/login?as=employee');
    }

    public function test_team_signs_in_with_email_and_lands_on_the_dashboard(): void
    {
        $user = User::factory()->create(['menus' => ['sales'], 'active' => true, 'password' => 'team-pass']);

        $this->from('/login?as=admin')->post('/dashboard/login', ['email' => $user->email, 'password' => 'wrong'])
            ->assertRedirect('/login?as=admin')->assertSessionHasErrors('email');
        $this->assertGuest();

        $this->post('/dashboard/login', ['email' => $user->email, 'password' => 'team-pass'])->assertRedirect('/dashboard');
        $this->assertAuthenticatedAs($user);
        $this->get('/login')->assertRedirect('/dashboard');
        $this->get('/login?as=client')->assertOk();
    }

    public function test_removed_member_is_signed_out_to_the_login_page(): void
    {
        $this->actingAs(User::factory()->create(['active' => false]))->get('/dashboard')->assertRedirect('/login?as=employee');
        $this->assertGuest();
    }

    public function test_guide_is_for_the_admin_only(): void
    {
        $this->get('/dashboard/guide')->assertRedirect();
        $this->actingAs(User::factory()->create(['menus' => ['sales'], 'active' => true]))->get('/dashboard/guide')->assertForbidden();
        $this->actingAs($this->admin())
            ->get('/dashboard/guide')->assertOk()->assertHeader('Content-Type', 'text/html; charset=UTF-8');
    }

    public function test_site_header_offers_the_dashboard_to_a_signed_in_member(): void
    {
        $this->get('/')->assertSee(route('login'), false)->assertDontSee('ড্যাশবোর্ড');
        $this->actingAs(User::factory()->create(['menus' => ['sales'], 'active' => true]))
            ->get('/')->assertSee('ড্যাশবোর্ড')->assertSee('href="'.route('dashboard').'"', false);
    }

    public function test_landing_page_opens_only_through_its_private_link(): void
    {
        $this->get(SiteContent::landingUrl())->assertOk()->assertSee('id="fcard"', false)->assertSee('noindex', false);
        $this->get('/p/'.str_repeat('a', 32))->assertNotFound();
        $this->get('/site')->assertRedirect('/');
        $this->get('/')->assertDontSee(SiteContent::landingToken(), false)->assertDontSee('id="fcard"', false);
        $this->get('/login')->assertDontSee(SiteContent::landingToken(), false);
    }

    public function test_a_new_landing_link_shuts_the_old_one(): void
    {
        $old = SiteContent::landingUrl();
        $this->actingAs(User::factory()->create(['menus' => ['sales'], 'active' => true]))->postJson('/dashboard/landing-link')->assertForbidden();
        $this->get($old)->assertOk();

        $new = $this->actingAs($this->admin())->postJson('/dashboard/landing-link')->assertOk()->json('url');
        $this->assertNotSame($old, $new);
        $this->get($old)->assertNotFound();
        $this->get($new)->assertOk();
        $this->get('/dashboard/admin/landing-page')->assertOk()->assertSee(basename($new), false);
    }

    private function admin(): User
    {
        $user = User::factory()->admin()->create(['active' => true]);
        $user->syncAccessFromLegacyColumns();

        return $user->fresh(['roles', 'permissions']);
    }
}
