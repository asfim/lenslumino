<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Traits\HasRoles;

/** A LensLumino team member. */
class User extends Authenticatable
{
    use HasFactory, HasRoles;

    protected string $guard_name = 'web';

    public const DEPARTMENTS = ['sales', 'design', 'content', 'acc'];

    public const MENUS = ['admin', 'acc', 'sales', 'content', 'design'];

    protected $guarded = ['id'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'positions' => 'array',
            'menus' => 'array',
            'can_view_portals' => 'boolean',
            'own_only' => 'boolean',
            'can_view_money' => 'boolean',
            'active' => 'boolean',
            'last_login_at' => 'datetime',
        ];
    }

    public function isAdmin(): bool
    {
        return $this->hasRole('admin');
    }

    public function isHead(): bool
    {
        return $this->hasRole('head');
    }

    public function hasMenu(string ...$menus): bool
    {
        if ($this->isAdmin()) {
            return true;
        }

        foreach ($menus as $menu) {
            if ($this->checkPermissionTo("menu.$menu", $this->guard_name)) {
                return true;
            }
        }

        return false;
    }

    public function canViewPortals(): bool
    {
        return $this->isAdmin() || $this->checkPermissionTo('portals.view', $this->guard_name);
    }

    /** Dues need the accounts menu or the separate "can see money" permission. */
    public function seesDues(): bool
    {
        return $this->hasMenu('acc') || $this->checkPermissionTo('money.view', $this->guard_name);
    }

    /** Works only with their own records inside a department. */
    public function seesOnlyOwn(): bool
    {
        if ($this->isAdmin() || $this->isHead()) {
            return false;
        }

        return $this->department !== 'sales' || $this->checkPermissionTo('work.own_only', $this->guard_name);
    }

    /** Syncs Spatie roles and permissions from the legacy user columns (for seeders/backfill). */
    public function syncAccessFromLegacyColumns(): void
    {
        $roleName = in_array($this->role, ['admin', 'head', 'member'], true) ? $this->role : 'member';
        $role = Role::firstOrCreate(['name' => $roleName, 'guard_name' => $this->guard_name]);
        $this->syncRoles([$role]);

        $permissions = [];
        foreach (array_intersect($this->menus ?? [], self::MENUS) as $menu) {
            $permissions[] = "menu.$menu";
        }
        if ($this->can_view_portals) {
            $permissions[] = 'portals.view';
        }
        if ($this->own_only) {
            $permissions[] = 'work.own_only';
        }
        if ($this->can_view_money) {
            $permissions[] = 'money.view';
        }

        foreach ($permissions as $name) {
            Permission::firstOrCreate(['name' => $name, 'guard_name' => $this->guard_name]);
        }

        $this->syncPermissions($permissions);
    }

    public function hasPosition(string $position): bool
    {
        return in_array($position, $this->positions ?? [], true);
    }

    public function scopeActive(Builder $query): void
    {
        $query->where('active', true);
    }
}
