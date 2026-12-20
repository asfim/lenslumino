<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class AuditLog extends Model
{
    public $timestamps = false;

    protected $guarded = [];

    protected $casts = ['at' => 'datetime'];

    /** Record who changed what. The signed-in member's name is added automatically. */
    public static function record(string $body, ?string $actor = null): void
    {
        $actor ??= Auth::guard('web')->user()?->name;

        static::create([
            'user_id' => Auth::guard('web')->id(),
            'body' => Str::limit($body, 500).($actor ? " ($actor)" : ''),
            'at' => now(),
        ]);
    }
}
