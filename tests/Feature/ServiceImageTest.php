<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class ServiceImageTest extends TestCase
{
    use RefreshDatabase;

    public function test_each_main_site_service_shows_its_own_uploaded_picture(): void
    {
        $admin = User::factory()->admin()->create(['active' => true]);
        $admin->syncAccessFromLegacyColumns();
        $png = UploadedFile::fake()->createWithContent('a.png', base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='));
        $path = $this->actingAs($admin)->post('/dashboard/cms/case-image', ['image' => $png], ['Accept' => 'application/json'])->assertOk()->json('path');
        $saveServices = fn (array $items) => $this->actingAs($admin)->postJson('/dashboard/cms', ['section' => 'site_services', 'payload' => ['title' => 'What We Do', 'items' => $items, 'tags' => []]])->assertOk();

        try {
            $saveServices([
                ['tab' => 'Reels', 'h1' => 'Reels', 'h2' => 'Lab', 'desc' => 'Videos', 'img' => $path],
                ['tab' => 'Ads', 'h1' => 'Ads', 'h2' => 'Lab', 'desc' => 'Ads', 'img' => '../.env'],
            ])->assertJsonPath('state.cms.site.site_services.0.img_url', asset($path))
                ->assertJsonPath('state.cms.site.site_services.1.img', '');
            $this->get('/')->assertSee(asset($path), false)->assertDontSee('.env', false);

            // Saving the case studies keeps pictures that a service still uses.
            $this->actingAs($admin)->postJson('/dashboard/cms', ['section' => 'cases', 'payload' => ['title' => 'Cases', 'items' => []]])->assertOk();
            $this->assertFileExists(public_path($path));
        } finally {
            $saveServices([]);
        }
        $this->assertFileDoesNotExist(public_path($path));
    }

    public function test_the_portfolio_pictures_can_each_be_replaced(): void
    {
        $admin = User::factory()->admin()->create(['active' => true]);
        $admin->syncAccessFromLegacyColumns();
        $png = UploadedFile::fake()->createWithContent('a.png', base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='));
        $path = $this->actingAs($admin)->post('/dashboard/cms/case-image', ['image' => $png], ['Accept' => 'application/json'])->assertOk()->json('path');
        $save = fn (array $images) => $this->actingAs($admin)->postJson('/dashboard/cms', ['section' => 'site_portfolio', 'payload' => ['title' => 'Our Work', 'btn' => 'Quote', 'images' => $images]])->assertOk();

        try {
            $save(['', $path, 'https://evil.test/x.png'])
                ->assertJsonPath('state.cms.site.portfolio_images', ['', $path, '', '', '', ''])
                ->assertJsonPath('state.cms.site.portfolio_image_urls.1', asset($path));
            $this->get('/')->assertSee(asset($path), false)->assertDontSee('evil.test');
        } finally {
            $save([]);
        }
        $this->assertFileDoesNotExist(public_path($path));
    }
}
