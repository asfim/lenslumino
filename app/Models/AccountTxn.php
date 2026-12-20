<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AccountTxn extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['at' => 'datetime', 'amount' => 'integer'];
}
