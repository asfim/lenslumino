<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Lead extends Model
{
    public const STATUSES = ['নতুন', 'কল করা হয়েছে', 'আগ্রহী', 'প্রপোজাল পাঠানো', 'সেল হয়েছে', 'হারানো'];

    public const PROPOSED = 3;

    public const SOLD = 4;

    public const LOST = 5;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'answers' => 'array',
            'category' => 'integer',
            'business_age' => 'integer',
            'ad_budget' => 'integer',
            'start_speed' => 'integer',
            'status' => 'integer',
            'score' => 'integer',
            'follow_up_at' => 'datetime',
            'arrived_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::saving(fn (Lead $lead) => $lead->score = self::scoreOf($lead->ad_budget, $lead->business_age, $lead->start_speed));
    }

    /** Ad budget 0-3, business age 0-2, how soon they start 0-3. 6+ is Hot, 3-5 Warm. */
    public static function scoreOf(?int $budget, ?int $age, ?int $speed): int
    {
        return ([0, 1, 2, 3, 0][$budget] ?? 0) + ([0, 0, 1, 2, 2, 1][$age] ?? 0) + ([3, 2, 0][$speed] ?? 0);
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function events(): HasMany
    {
        return $this->hasMany(LeadEvent::class)->orderBy('at')->orderBy('id');
    }

    public function quotations(): HasMany
    {
        return $this->hasMany(Quotation::class);
    }

    public function timeline(string $body): void
    {
        $this->events()->create(['kind' => 'timeline', 'body' => $body, 'at' => now()]);
    }

    public function note(string $body, string $author): void
    {
        $this->events()->create(['kind' => 'note', 'body' => $body, 'author' => $author, 'at' => now()]);
    }
}
