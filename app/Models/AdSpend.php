<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AdSpend extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['day' => 'date:Y-m-d', 'usd' => 'float', 'rate' => 'float', 'fee_percent' => 'float', 'amount' => 'integer', 'messages' => 'integer'];

    public static function toBdt(float $usd, float $rate, float $feePercent): int
    {
        return (int) round($usd * $rate * (1 + $feePercent / 100));
    }
}
