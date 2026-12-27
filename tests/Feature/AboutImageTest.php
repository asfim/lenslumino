<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class AboutImageTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        foreach (['webp', 'png', 'jpg', 'jpeg'] as $ext) {
            @unlink(public_path("images/about.$ext"));
            @unlink(public_path("images/stats-bg.$ext"));
        }
        parent::tearDown();
    }

    public function test_the_admin_uploads_and_removes_the_about_picture(): void
    {
        $admin = User::factory()->admin()->create(['active' => true]);
        $admin->syncAccessFromLegacyColumns();
        $png = UploadedFile::fake()->createWithContent('a.png', base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='));

        $this->actingAs($admin)->post('/dashboard/cms/hero-image', ['target' => 'about', 'image' => $png], ['Accept' => 'application/json'])->assertOk();
        $this->assertFileExists(public_path('images/about.png'));
        $this->get('/')->assertSee(asset('images/about.png'), false);

        $this->actingAs($admin)->postJson('/dashboard/cms/hero-image/remove', ['target' => 'about'])->assertOk();
        $this->assertFileDoesNotExist(public_path('images/about.png'));
        $this->get('/')->assertDontSee(asset('images/about.png'), false);
    }

    public function test_the_admin_uploads_and_removes_the_stats_background(): void
    {
        $admin = User::factory()->admin()->create(['active' => true]);
        $admin->syncAccessFromLegacyColumns();
        $png = UploadedFile::fake()->createWithContent('s.png', base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='));

        $this->actingAs($admin)->post('/dashboard/cms/hero-image', ['target' => 'stats', 'image' => $png], ['Accept' => 'application/json'])->assertOk();
        $this->get('/')->assertSee(asset('images/stats-bg.png'), false);

        $this->actingAs($admin)->postJson('/dashboard/cms/hero-image/remove', ['target' => 'stats'])->assertOk();
        $this->assertFileDoesNotExist(public_path('images/stats-bg.png'));
        $this->get('/')->assertDontSee(asset('images/stats-bg.png'), false);
    }
}
