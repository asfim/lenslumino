<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/** Seeds Spatie roles & granular (view/create/edit/delete) menu-grouped permissions. */
class RolePermissionSeeder extends Seeder
{
    public const GROUPS = [
        [
            'key' => 'admin',
            'label' => 'Admin',
            'color' => '#15179e',
            'items' => [
                'menu.admin' => 'Admin menu access',
                'admin.overview' => 'View business overview',
                'admin.performance' => 'View team performance',
                'admin.members.view' => 'View members',
                'admin.members.create' => 'Create members',
                'admin.members.edit' => 'Edit members',
                'admin.members.delete' => 'Delete members',
                'admin.roles.view' => 'View roles',
                'admin.roles.create' => 'Create roles',
                'admin.roles.edit' => 'Edit roles & assign permissions',
                'admin.roles.delete' => 'Delete custom roles',
                'admin.permissions.view' => 'View permissions',
                'admin.permissions.create' => 'Create permissions',
                'admin.permissions.edit' => 'Edit permissions',
                'admin.permissions.delete' => 'Delete custom permissions',
                'admin.kpi.view' => 'View KPI & targets',
                'admin.kpi.edit' => 'Edit KPI & targets',
                'admin.discipline.view' => 'View restrictions & strikes',
                'admin.discipline.create' => 'Add restriction',
                'admin.discipline.edit' => 'Edit restriction rules',
                'admin.discipline.delete' => 'Delete restriction',
                'admin.settings.view' => 'View business settings & integrations',
                'admin.settings.edit' => 'Edit business settings & services',
            ],
        ],
        [
            'key' => 'acc',
            'label' => 'Accounts',
            'color' => '#2447d6',
            'items' => [
                'menu.acc' => 'Accounts menu access',
                'acc.master.view' => 'View master account',
                'acc.master.create' => 'Add loan, investment, repay & transfer',
                'acc.sub.view' => 'View sub account',
                'acc.expenses.view' => 'View expenses',
                'acc.expenses.create' => 'Add expense & receipt',
                'acc.payroll.create' => 'Post monthly salaries',
                'acc.dues.view' => 'View dues & installments',
                'acc.dues.write_off' => 'Write off due invoices',
            ],
        ],
        [
            'key' => 'sales',
            'label' => 'Sales & CRM',
            'color' => '#2955d7',
            'items' => [
                'menu.sales' => 'Sales menu access',
                'sales.leads.view' => 'View lead list',
                'sales.leads.create' => 'Add lead',
                'sales.leads.edit' => 'Edit lead status, follow-up & notes',
                'sales.leads.assign' => 'Assign lead to member',
                'sales.leads.import' => 'Import leads (CSV/Excel)',
                'sales.quotations.view' => 'View quotations',
                'sales.quotations.create' => 'Create quotation',
                'sales.quotations.edit' => 'Edit quotation',
                'sales.quotations.send' => 'Send quotation',
                'sales.quotations.confirm' => 'Confirm quotation (booking)',
                'sales.quotations.cancel' => 'Cancel quotation & refund',
                'sales.invoices.view' => 'View invoices',
                'sales.invoices.edit' => 'Edit invoice',
                'sales.invoices.send' => 'Send invoice & reminder',
                'sales.invoices.confirm' => 'Confirm payment received',
                'sales.clients.view' => 'View clients & portal status',
                'sales.clients.reset_password' => 'Reset client portal password',
                'sales.clients.pay_later' => 'Enable pay-later (trusted client)',
                'sales.clients.lock' => 'Lock / unlock pay-later work',
                'sales.marketing.view' => 'View marketing spend',
                'sales.marketing.create' => 'Add ad spend & dollar rate',
                'sales.marketing.edit' => 'Edit ad spend',
                'sales.cms.view' => 'View landing & CMS settings',
                'sales.cms.edit' => 'Edit landing & website content',
                'sales.cms.upload' => 'Upload hero & card images',
                'sales.cms.delete' => 'Delete hero & card images',
            ],
        ],
        [
            'key' => 'content',
            'label' => 'Content',
            'color' => '#1a33b0',
            'items' => [
                'menu.content' => 'Content menu access',
                'content.overview' => 'View overview & leaderboard',
                'content.tracking.view' => 'View video tracking',
                'content.tracking.hold' => 'Pause / resume client wait',
                'content.tracking.urgent' => 'Mark video urgent',
                'content.tracking.correction' => 'Add correction request',
                'content.upload.create' => 'Submit / upload work',
                'content.roadmap.view' => 'View 3-day roadmap',
                'content.calendar.view' => 'View delivery calendar',
                'content.kpi.view' => 'View KPI & time',
            ],
        ],
        [
            'key' => 'design',
            'label' => 'Graphic Design',
            'color' => '#2f6fde',
            'items' => [
                'menu.design' => 'Design menu access',
                'design.overview' => 'View overview & leaderboard',
                'design.upload.create' => 'Upload approved design',
                'design.roadmap.view' => 'View 3-day roadmap',
                'design.roadmap.edit' => 'Edit roadmap & capacity',
                'design.kpi.view' => 'View weekly KPI',
            ],
        ],
        [
            'key' => 'extra',
            'label' => 'Reports & Special',
            'color' => '#15179e',
            'items' => [
                'reports.view' => 'View reports page',
                'reports.export' => 'Export Excel / CSV',
                'portals.view' => 'View all client portals',
                'work.own_only' => 'Own leads & work only',
                'money.view' => 'View financial figures',
            ],
        ],
    ];

    /** Old combined permissions replaced by separate view/create/edit/delete permissions. */
    private const LEGACY_PERMISSIONS = [
        'admin.members', 'admin.roles', 'admin.kpi', 'admin.discipline', 'admin.settings',
        'acc.master', 'acc.sub', 'acc.expenses', 'acc.payroll', 'acc.dues', 'acc.write_off',
        'sales.leads.manage', 'sales.quotations', 'sales.invoices', 'sales.clients', 'sales.marketing', 'sales.offer',
        'content.tracking', 'content.upload', 'content.roadmap', 'content.calendar', 'content.kpi',
        'design.upload', 'design.roadmap', 'design.kpi',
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

        Permission::where('guard_name', 'web')->whereIn('name', self::LEGACY_PERMISSIONS)->delete();

        $all = self::allPermissionNames();
        foreach ($all as $name) {
            Permission::firstOrCreate(['name' => $name, 'guard_name' => 'web']);
        }

        foreach (self::ROLES as $roleName) {
            Role::firstOrCreate(['name' => $roleName, 'guard_name' => 'web']);
        }

        $adminRole = Role::findByName('admin', 'web');
        $adminRole->syncPermissions(array_values(array_diff($all, ['work.own_only'])));

        User::orderBy('id')->each(function (User $user) {
            $user->syncAccessFromLegacyColumns();
        });

        app()[PermissionRegistrar::class]->forgetCachedPermissions();
    }
}
