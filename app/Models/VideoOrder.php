<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class VideoOrder extends Model
{
    protected $guarded = ['id'];

    protected $casts = ['onboarded_at' => 'datetime', 'closed' => 'boolean'];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function jobs(): HasMany
    {
        return $this->hasMany(VideoJob::class)->orderBy('id');
    }
}
