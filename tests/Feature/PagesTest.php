<?php

namespace Tests\Feature;

use App\Models\User;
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
            'landing' => ['/', 'id="fcard"'],
            'site' => ['/site', 'id="workgrid"'],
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

    public function test_guide_is_for_staff_only(): void
    {
        $this->get('/dashboard/guide')->assertRedirect();
        $this->actingAs(User::factory()->create(['menus' => ['sales'], 'active' => true]))
            ->get('/dashboard/guide')->assertOk()->assertHeader('Content-Type', 'text/html; charset=UTF-8');
    }
}
