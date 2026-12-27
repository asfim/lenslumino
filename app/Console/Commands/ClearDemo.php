<?php

namespace App\Console\Commands;

use App\Models\Client;
use App\Models\Lead;
use App\Models\Setting;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/** Empty the records before real use. Works once, and only on a database the demo seeder filled. */
class ClearDemo extends Command
{
    // Children first, so no foreign key is left pointing at a deleted row.
    private const TABLES = [
        'restrictions', 'corrections', 'video_stages', 'video_jobs', 'video_orders', 'design_jobs', 'design_orders',
        'ad_spends', 'dollar_rates', 'expenses', 'account_txns', 'deliveries', 'client_ads', 'feedback', 'invoices',
        'clients', 'quotation_items', 'quotations', 'lead_events', 'leads', 'audit_logs',
    ];

    protected $signature = 'lenslumino:clear-demo {--force : Do not ask}';

    protected $description = 'Delete the demo records and demo accounts, keeping settings and your own accounts';

    public function handle(): int
    {
        if (! Setting::read('demo')) {
            $this->error('This database does not hold demo data, so nothing was deleted.');

            return self::FAILURE;
        }
        if (! User::active()->where('role', 'admin')->where('email', 'not like', '%'.DemoSeeder::EMAIL_DOMAIN)->where('email', '!=', 'admin@example.com')->exists()) {
            $this->error('Create your own admin first: php artisan lenslumino:admin "Name" you@example.com');

            return self::FAILURE;
        }
        $this->warn('This deletes ALL '.Lead::count().' leads and '.Client::count().' clients with their money and work records, including any you added yourself.');
        if (! $this->option('force') && ! $this->confirm('Continue?')) {
            return self::FAILURE;
        }

        $files = DB::table('design_jobs')->pluck('file')
            ->merge(DB::table('design_jobs')->pluck('thumb'))
            ->merge(DB::table('invoices')->pluck('screenshot'))
            ->merge(DB::table('feedback')->pluck('screenshot'))
            ->merge(DB::table('expenses')->pluck('receipt'))
            ->filter()->all();
        DB::transaction(function () {
            foreach (self::TABLES as $table) {
                DB::table($table)->delete();
            }
            User::where('email', 'like', '%'.DemoSeeder::EMAIL_DOMAIN)->orWhere('email', 'admin@example.com')->delete();
            Setting::whereIn('key', ['demo', 'design_plan', 'renewals'])->delete();
        });
        Storage::delete($files);
        $this->info('Done. The system is empty and ready for real records.');

        return self::SUCCESS;
    }
}
