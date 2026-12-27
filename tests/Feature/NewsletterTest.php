<?php

namespace Tests\Feature;

use App\Models\NewsletterSubscriber;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NewsletterTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_visitor_subscribes_once_however_the_address_is_typed(): void
    {
        $this->postJson('/newsletter', ['email' => 'Owner@Shop.test'])->assertOk();
        $this->postJson('/newsletter', ['email' => '  owner@shop.test '])->assertOk();

        $this->assertSame(['owner@shop.test'], NewsletterSubscriber::pluck('email')->all());
    }

    public function test_an_invalid_address_is_refused(): void
    {
        $this->postJson('/newsletter', ['email' => 'not-an-email'])->assertStatus(422)->assertJsonValidationErrors('email');

        $this->assertDatabaseCount('newsletter_subscribers', 0);
    }

    public function test_a_bot_filling_the_hidden_field_is_not_stored(): void
    {
        $this->postJson('/newsletter', ['email' => 'bot@spam.test', 'website' => 'x'])->assertOk();

        $this->assertDatabaseCount('newsletter_subscribers', 0);
    }

    public function test_the_admin_edits_the_form_text_and_sees_and_removes_subscribers(): void
    {
        $admin = $this->admin();
        $subscriber = NewsletterSubscriber::factory()->create(['email' => 'reader@shop.test']);

        $this->actingAs($admin)->postJson('/dashboard/cms', ['section' => 'newsletter', 'payload' => [
            'title' => 'Stay in the Loop', 'text' => 'Monthly tips', 'placeholder' => 'Email', 'btn' => 'Join',
        ]])->assertOk()->assertJsonPath('state.subscribers.0.email', 'reader@shop.test');
        $this->get('/')->assertSee('Stay in the Loop')->assertSee('Monthly tips')->assertSee('Join');

        $this->actingAs($admin)->postJson("/dashboard/cms/subscribers/$subscriber->id/remove")->assertOk()->assertJsonPath('state.subscribers', []);
        $this->assertModelMissing($subscriber);
    }

    public function test_a_member_without_the_sales_menu_cannot_remove_subscribers(): void
    {
        $subscriber = NewsletterSubscriber::factory()->create();
        $designer = User::factory()->create(['menus' => ['design'], 'department' => 'design', 'active' => true]);

        $this->actingAs($designer)->postJson("/dashboard/cms/subscribers/$subscriber->id/remove")->assertForbidden();
        $this->assertModelExists($subscriber);
    }

    private function admin(): User
    {
        $user = User::factory()->admin()->create(['active' => true]);
        $user->syncAccessFromLegacyColumns();

        return $user->fresh(['roles', 'permissions']);
    }
}
