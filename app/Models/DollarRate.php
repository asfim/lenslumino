<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DollarRate extends Model
{
    protected $primaryKey = 'day';

    protected $keyType = 'string';

    public $incrementing = false;

    protected $guarded = [];

    protected $casts = ['rate' => 'float'];

    /** The rate of that day, or the latest one before it. */
    public static function forDay(string $day): float
    {
        return (float) (static::where('day', '<=', $day)->orderByDesc('day')->value('rate') ?? 125);
    }
}
