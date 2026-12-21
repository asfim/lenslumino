<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;

/** The first admin of a real installation. Everyone else is added from the Members page. */
class CreateAdmin extends Command
{
    protected $signature = 'lenslumino:admin {name} {email}';

    protected $description = 'Create an admin account, or give an existing one a new password';

    public function handle(): int
    {
        $data = ['name' => $this->argument('name'), 'email' => $this->argument('email'), 'password' => $this->secret('Password (at least 8 characters)')];
        $check = Validator::make($data, [
            'name' => ['required', 'max:80', 'not_regex:/[<>&"\'\x60]/'], 'email' => 'required|email', 'password' => 'required|string|min:8',
        ]);
        if ($check->fails()) {
            foreach ($check->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        $user = User::firstOrNew(['email' => $data['email']]);
        if (! $user->exists) {
            $user->department = 'acc'; // keeps admins out of the sales, design and content boards
        }
        $user->fill($data + ['role' => 'admin', 'active' => true, 'menus' => []])->save();
        $user->syncAccessFromLegacyColumns();
        $this->info($user->email.' can now sign in at '.route('login', ['as' => 'admin']));

        return self::SUCCESS;
    }
}
