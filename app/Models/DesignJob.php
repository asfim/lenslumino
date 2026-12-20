<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** One design the client has approved. */
class DesignJob extends Model
{
    public const CATEGORIES = ['রেগুলার পোস্ট ডিজাইন', 'অ্যাড কপি ডিজাইন', 'লোগো / ব্র্যান্ড', 'কভার / ব্যানার', 'অন্যান্য', 'মোশন গ্রাফিক্স'];

    public const AD_COPY = 1;

    public const MOTION = 5;

    protected $guarded = ['id'];

    protected $casts = ['approved_at' => 'datetime', 'category' => 'integer', 'round' => 'integer'];

    /** An image that can be shown small. A video uploaded without a thumbnail has none. */
    public function preview(): string
    {
        return $this->file && ($this->thumb || ! str_ends_with($this->file, '.mp4')) ? route('media.design', [$this, 'thumb' => 1]) : '';
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(DesignOrder::class, 'design_order_id');
    }
}
