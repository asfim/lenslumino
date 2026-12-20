<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VideoStage extends Model
{
    public $timestamps = false;

    protected $guarded = ['id'];

    protected $casts = ['stage' => 'integer', 'assigned_at' => 'datetime', 'accepted_at' => 'datetime', 'done_at' => 'datetime', 'due_at' => 'datetime', 'penalised' => 'boolean'];

    public function job(): BelongsTo
    {
        return $this->belongsTo(VideoJob::class, 'video_job_id');
    }
}
