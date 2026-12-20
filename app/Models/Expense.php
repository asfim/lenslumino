<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Expense extends Model
{
    public const CATEGORIES = ['অফিস ভাড়া', 'ইন্টারনেট ও বিল', 'সফটওয়্যার', 'নাস্তা ও অন্যান্য', 'বেতন'];

    public const SALARY = 'বেতন';

    protected $guarded = ['id'];

    protected $casts = ['at' => 'datetime', 'amount' => 'integer'];
}
