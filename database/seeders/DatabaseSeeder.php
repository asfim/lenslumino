<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/** Settings need no rows: their starting values are in config/lenslumino.php. */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(DemoSeeder::class);
        $this->call(RolePermissionSeeder::class);
    }
}
