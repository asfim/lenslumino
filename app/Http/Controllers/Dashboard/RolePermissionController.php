<?php

namespace App\Http\Controllers\Dashboard;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

/** Full CRUD for roles and permissions powered by spatie/laravel-permission. Admin only. */
class RolePermissionController extends DashboardController
{
    private const CORE_ROLES = ['admin', 'head', 'member'];

    private const CORE_PERMISSIONS = [
        'menu.admin', 'menu.acc', 'menu.sales', 'menu.content', 'menu.design',
        'portals.view', 'work.own_only', 'money.view',
    ];

    public function storeRole(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:60', 'regex:/^[a-z0-9._-]+$/', Rule::unique('roles', 'name')->where('guard_name', 'web')],
            'permissions' => 'array',
            'permissions.*' => ['string', Rule::exists('permissions', 'name')->where('guard_name', 'web')],
        ]);

        $role = Role::create(['name' => $data['name'], 'guard_name' => 'web']);
        $role->syncPermissions($data['permissions'] ?? []);
        app()[PermissionRegistrar::class]->forgetCachedPermissions();
        $this->log('Role created (Spatie): '.$role->name);

        return $this->state(['rbac', 'team', 'fin']);
    }

    public function updateRole(Request $request, Role $role): JsonResponse
    {
        $data = $request->validate([
            'name' => ['nullable', 'string', 'max:60', 'regex:/^[a-z0-9._-]+$/', Rule::unique('roles', 'name')->where('guard_name', 'web')->ignore($role->id)],
            'permissions' => 'present|array',
            'permissions.*' => ['string', Rule::exists('permissions', 'name')->where('guard_name', 'web')],
        ]);

        if (! empty($data['name']) && ! in_array($role->name, self::CORE_ROLES, true)) {
            $role->update(['name' => $data['name']]);
        }

        $permissions = $data['permissions'];
        if ($role->name === 'admin') {
            $permissions = array_values(array_unique(array_merge($permissions, ['menu.admin'])));
        }

        $role->syncPermissions($permissions);
        app()[PermissionRegistrar::class]->forgetCachedPermissions();
        $this->log('Role updated (Spatie): '.$role->name);

        return $this->state(['rbac', 'team', 'fin']);
    }

    public function destroyRole(Role $role): JsonResponse
    {
        abort_if(in_array($role->name, self::CORE_ROLES, true), 422, 'Core roles (admin, head, member) cannot be deleted');
        $name = $role->name;
        $role->delete();
        app()[PermissionRegistrar::class]->forgetCachedPermissions();
        $this->log('Role deleted (Spatie): '.$name);

        return $this->state(['rbac', 'team', 'fin']);
    }

    public function storePermission(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80', 'regex:/^[a-z0-9._-]+$/', Rule::unique('permissions', 'name')->where('guard_name', 'web')],
        ]);

        $permission = Permission::create(['name' => $data['name'], 'guard_name' => 'web']);
        app()[PermissionRegistrar::class]->forgetCachedPermissions();
        $this->log('Permission created (Spatie): '.$permission->name);

        return $this->state(['rbac', 'team', 'fin']);
    }

    public function updatePermission(Request $request, Permission $permission): JsonResponse
    {
        abort_if(in_array($permission->name, self::CORE_PERMISSIONS, true), 422, 'Core permissions cannot be renamed');
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80', 'regex:/^[a-z0-9._-]+$/', Rule::unique('permissions', 'name')->where('guard_name', 'web')->ignore($permission->id)],
        ]);

        $old = $permission->name;
        $permission->update(['name' => $data['name']]);
        app()[PermissionRegistrar::class]->forgetCachedPermissions();
        $this->log("Permission edited (Spatie): $old → {$permission->name}");

        return $this->state(['rbac', 'team', 'fin']);
    }

    public function destroyPermission(Permission $permission): JsonResponse
    {
        abort_if(in_array($permission->name, self::CORE_PERMISSIONS, true), 422, 'Core permissions cannot be deleted');
        $name = $permission->name;
        $permission->delete();
        app()[PermissionRegistrar::class]->forgetCachedPermissions();
        $this->log('Permission deleted (Spatie): '.$name);

        return $this->state(['rbac', 'team', 'fin']);
    }
}
