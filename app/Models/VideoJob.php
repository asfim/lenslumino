<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** One video card. It moves promoter → script → shoot → edit → delivered. */
class VideoJob extends Model
{
    public const STAGES = ['Promoter selection', 'Script', 'Shooting', 'Editing'];

    /** The position responsible for each stage. */
    public const STAGE_POSITIONS = ['cam', 'sw', 'cam', 'ed'];

    public const EDIT = 3;

    public const DELIVERED = 4;

    protected $guarded = ['id'];

    protected $casts = ['stage' => 'integer', 'category' => 'integer', 'urgent' => 'boolean', 'urgent_until' => 'datetime', 'hold_since' => 'datetime', 'held_seconds' => 'integer'];

    public function order(): BelongsTo
    {
        return $this->belongsTo(VideoOrder::class, 'video_order_id');
    }

    public function stages(): HasMany
    {
        return $this->hasMany(VideoStage::class)->orderBy('stage');
    }

    public function corrections(): HasMany
    {
        return $this->hasMany(Correction::class)->orderBy('id');
    }

    public function currentStage(): ?VideoStage
    {
        return $this->stages->firstWhere('stage', $this->stage);
    }

    public function openCorrection(): ?Correction
    {
        $last = $this->corrections->last();

        return $last && $last->fixed_at === null ? $last : null;
    }
}
