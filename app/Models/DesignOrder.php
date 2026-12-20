<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DesignOrder extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['onboarded_at' => 'datetime', 'closed' => 'boolean', 'total' => 'integer', 'done' => 'integer', 'motion_total' => 'integer', 'motion_done' => 'integer'];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function jobs(): HasMany
    {
        return $this->hasMany(DesignJob::class);
    }
}
