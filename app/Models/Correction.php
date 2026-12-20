<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Correction extends Model
{
    public $timestamps = false;

    protected $guarded = ['id'];

    protected $casts = ['requested_at' => 'datetime', 'fixed_at' => 'datetime', 'round' => 'integer'];
}
