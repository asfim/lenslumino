<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LeadEvent extends Model
{
    public $timestamps = false;

    protected $guarded = ['id'];

    protected $casts = ['at' => 'datetime'];
}
