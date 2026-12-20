<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;

/** A confirmed package, and the portal login that belongs to it. */
class Client extends Authenticatable
{
    protected $guarded = ['id'];

    protected $hidden = ['password', 'temp_password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'temp_password' => 'encrypted',
            'terms' => 'array',
            'joined_at' => 'datetime',
            'renewal_contacted_at' => 'datetime',
            'reset_requested_at' => 'datetime',
        ];
    }

    protected function code(): Attribute
    {
        return Attribute::get(fn () => 'LL-'.$this->number);
    }

    public static function findByCode(string $code): ?self
    {
        return preg_match('/^LL-(\d{1,9})$/', strtoupper(trim($code)), $match)
            ? static::firstWhere('number', (int) $match[1])
            : null;
    }

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }

    public function quotation(): BelongsTo
    {
        return $this->belongsTo(Quotation::class);
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(User::class, 'member_id');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class)->orderBy('installment');
    }

    public function designOrder(): HasOne
    {
        return $this->hasOne(DesignOrder::class);
    }

    public function videoOrder(): HasOne
    {
        return $this->hasOne(VideoOrder::class);
    }

    public function feedback(): HasMany
    {
        return $this->hasMany(Feedback::class);
    }

    public function ads(): HasMany
    {
        return $this->hasMany(ClientAd::class);
    }

    public function deliveries(): HasMany
    {
        return $this->hasMany(Delivery::class)->orderBy('due_on');
    }

    /** The portal opens once the advance is paid, or when an admin allows pay-later. */
    public function portalOpen(): bool
    {
        return $this->quotation->cancelled_at === null
            && ($this->quotation->pay_later_at !== null || $this->quotation->invoice(1)?->status === Invoice::PAID);
    }
}
