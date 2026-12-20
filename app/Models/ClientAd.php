<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClientAd extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['spend' => 'integer', 'messages' => 'integer', 'running' => 'boolean'];
}
