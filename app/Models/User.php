<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;

/** A LensLumino team member. */
class User extends Authenticatable
{
    use HasFactory;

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
        return $this->role === 'admin';
    }

    public function isHead(): bool
    {
        return $this->role === 'head';
    }

    public function hasMenu(string ...$menus): bool
    {
        return $this->isAdmin() || array_intersect($menus, $this->menus ?? []) !== [];
    }

    /** Dues need the accounts menu or the separate "can see money" permission. */
    public function seesDues(): bool
    {
        return $this->hasMenu('acc') || $this->can_view_money;
    }

    /** Works only with their own records inside a department. */
    public function seesOnlyOwn(): bool
    {
        if ($this->isAdmin() || $this->isHead()) {
            return false;
        }

        return $this->department !== 'sales' || $this->own_only;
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
