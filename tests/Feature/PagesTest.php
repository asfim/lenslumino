<?php

namespace Tests\Feature;

use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PagesTest extends TestCase
{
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
            'portal' => ['/portal', 'id="ploginform"'],
            'dashboard' => ['/dashboard', 'id="loginform"'],
        ];
    }

    public function test_guide_is_served_as_html(): void
    {
        $this->get('/dashboard/guide')->assertOk()->assertHeader('Content-Type', 'text/html; charset=UTF-8');
    }
}
