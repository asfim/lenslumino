<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/** Seeds Spatie roles & menu-grouped permissions and syncs existing users. */
class RolePermissionSeeder extends Seeder
{
    public const GROUPS = [
        [
            'key' => 'admin',
            'label' => 'অ্যাডমিন',
            'color' => '#15179e',
            'items' => [
                'menu.admin' => 'অ্যাডমিন মেনু অ্যাক্সেস',
                'admin.overview' => 'বিজনেস ওভারভিউ দেখা',
                'admin.performance' => 'টিম পারফরম্যান্স দেখা',
                'admin.members' => 'মেম্বার যোগ, এডিট ও ডিলিট',
                'admin.roles' => 'রোল ও পারমিশন ম্যানেজ',
                'admin.kpi' => 'KPI ও টার্গেট বদলানো',
                'admin.discipline' => 'রেস্ট্রিকশন ও স্ট্রাইক ম্যানেজ',
                'admin.settings' => 'ব্যবসার সেটিংস ও সার্ভিস তালিকা',
            ],
        ],
        [
            'key' => 'acc',
            'label' => 'অ্যাকাউন্টস',
            'color' => '#2447d6',
            'items' => [
                'menu.acc' => 'অ্যাকাউন্টস মেনু অ্যাক্সেস',
                'acc.master' => 'মাস্টার অ্যাকাউন্ট দেখা ও ট্রানজাকশন',
                'acc.sub' => 'সাব অ্যাকাউন্ট দেখা',
                'acc.expenses' => 'খরচ যোগ ও রশিদ',
                'acc.payroll' => 'মাসের বেতন খরচে তোলা',
                'acc.dues' => 'বকেয়া ও কিস্তি দেখা',
                'acc.write_off' => 'বকেয়া রাইট-অফ করা',
            ],
        ],
        [
            'key' => 'sales',
            'label' => 'সেলস ও কাস্টমার রিলেশনশিপ',
            'color' => '#2955d7',
            'items' => [
                'menu.sales' => 'সেলস মেনু অ্যাক্সেস',
                'sales.leads.view' => 'লিড লিস্ট দেখা',
                'sales.leads.manage' => 'লিড যোগ, অ্যাসাইন ও স্ট্যাটাস',
                'sales.leads.import' => 'লিড ফাইল আমদানি (CSV/Excel)',
                'sales.quotations' => 'কোটেশন তৈরি, এডিট ও পাঠানো',
                'sales.invoices' => 'ইনভয়েস ও পেমেন্ট কনফার্ম',
                'sales.clients' => 'ক্লায়েন্ট ও পোর্টাল পরিচালনা',
                'sales.marketing' => 'মার্কেটিং খরচ ও ডলার রেট',
                'sales.offer' => 'ল্যান্ডিং পেজের অফার বদলানো',
            ],
        ],
        [
            'key' => 'content',
            'label' => 'কনটেন্ট',
            'color' => '#1a33b0',
            'items' => [
                'menu.content' => 'কনটেন্ট মেনু অ্যাক্সেস',
                'content.overview' => 'ওভারভিউ ও লিডার বোর্ড',
                'content.tracking' => 'ভিডিও ট্র্যাকিং ও কারেকশন',
                'content.upload' => 'কাজ আপলোড / জমা',
                'content.roadmap' => '৩ দিনের রোডম্যাপ',
                'content.calendar' => 'ডেলিভারি ক্যালেন্ডার',
                'content.kpi' => 'KPI ও সময় দেখা',
            ],
        ],
        [
            'key' => 'design',
            'label' => 'গ্রাফিক ডিজাইন',
            'color' => '#2f6fde',
            'items' => [
                'menu.design' => 'গ্রাফিক ডিজাইন মেনু অ্যাক্সেস',
                'design.overview' => 'ওভারভিউ ও লিডার বোর্ড',
                'design.upload' => 'ডিজাইন কাজ আপলোড',
                'design.roadmap' => '৩ দিনের রোডম্যাপ ও ক্ষমতা',
                'design.kpi' => 'সাপ্তাহিক KPI দেখা',
            ],
        ],
        [
            'key' => 'extra',
            'label' => 'রিপোর্ট ও বিশেষ অনুমতি',
            'color' => '#15179e',
            'items' => [
                'reports.view' => 'রিপোর্ট পেজ দেখা',
                'reports.export' => 'Excel / CSV এক্সপোর্ট করা',
                'portals.view' => 'সব ক্লায়েন্টের পোর্টাল দেখা',
                'work.own_only' => 'শুধু নিজের লিড ও কাজ দেখা',
                'money.view' => 'টাকার হিসাব দেখা',
            ],
        ],
    ];

    public const ROLES = ['admin', 'head', 'member'];

    public static function allPermissionNames(): array
    {
        $names = [];
        foreach (self::GROUPS as $group) {
            foreach (array_keys($group['items']) as $name) {
                $names[] = $name;
            }
        }

        return $names;
    }

    public static function labels(): array
    {
        $labels = [];
        foreach (self::GROUPS as $group) {
            foreach ($group['items'] as $name => $label) {
                $labels[$name] = $label;
            }
        }

        return $labels;
    }

    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $all = self::allPermissionNames();
        foreach ($all as $name) {
            Permission::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
        }

        foreach (self::ROLES as $roleName) {
            Role::firstOrCreate(['name' => $roleName, 'guard_name' => 'web']);
        }

        $adminRole = Role::findByName('admin', 'web');
        $adminRole->syncPermissions(array_values(array_diff($all, ['work.own_only'])));

        // Sync every existing user into Spatie roles & direct permissions.
        User::orderBy('id')->each(function (User $user) {
            $user->syncAccessFromLegacyColumns();
        });

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }
}
