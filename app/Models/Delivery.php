<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Delivery extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['due_on' => 'date:Y-m-d', 'type' => 'integer'];
}
