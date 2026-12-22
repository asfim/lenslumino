<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * A clean start: the admin and the roles only. The website text comes from App\Services\SiteContent
 * and config/lenslumino.php until it is changed in the CMS, so it needs no rows.
 * Sample business data: php artisan db:seed --class=DemoSeeder (into an empty database).
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(AdminSeeder::class);
        $this->call(RolePermissionSeeder::class);
    }
}
