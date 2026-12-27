<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PartnersTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_dashboard_edits_the_same_partners_the_site_shows(): void
    {
        $admin = User::factory()->admin()->create(['active' => true]);
        $admin->syncAccessFromLegacyColumns();
        $sample = config('lenslumino.partners')[0][0];

        // Before anything is saved, the dashboard gets the sample list the site shows, so its rows can be edited.
        $this->actingAs($admin)->getJson('/dashboard/state')->assertOk()->assertJsonPath('state.partners.0.0', $sample);
        $this->get('/')->assertSee($sample);

        $this->actingAs($admin)->postJson('/dashboard/partners', ['partners' => [['Glow Skin', 'Skincare', '']]])->assertOk()->assertJsonPath('partners', [['Glow Skin', 'Skincare', '']]);
        $this->get('/')->assertSee('Glow Skin')->assertDontSee($sample);

        $this->actingAs($admin)->postJson('/dashboard/partners', ['partners' => []])->assertOk()->assertJsonPath('partners', []);
        $this->get('/')->assertDontSee('Glow Skin');
    }
}
