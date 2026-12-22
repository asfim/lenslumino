<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

/** The one account a fresh database starts with. Everyone else is added from the Members page. */
class AdminSeeder extends Seeder
{
    public const EMAIL = 'admin@example.com';

    public const PASSWORD = 'admin123';

    public function run(): void
    {
        if (app()->isProduction()) {
            throw new RuntimeException('This admin has a known password. In production run: php artisan lenslumino:admin "Name" email');
        }

        // The accounts department keeps the admin off the sales, design and content boards.
        User::firstOrCreate(['email' => self::EMAIL], [
            'name' => 'অ্যাডমিন', 'password' => self::PASSWORD, 'role' => 'admin', 'department' => 'acc', 'menus' => [], 'active' => true,
        ]);
    }
}
