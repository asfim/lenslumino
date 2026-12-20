<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Str;

class Quotation extends Model
{
    public const DRAFT = 0;

    public const SENT = 1;

    public const CONFIRMED = 2;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'status' => 'integer',
            'locked' => 'boolean',
            'issued_at' => 'datetime',
            'accepted_at' => 'datetime',
            'pay_later_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(fn (Quotation $quotation) => $quotation->token ??= Str::random(40));
    }

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(User::class, 'member_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(QuotationItem::class)->orderBy('id');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class)->orderBy('installment');
    }

    public function client(): HasOne
    {
        return $this->hasOne(Client::class);
    }

    public function total(): int
    {
        return (int) $this->items->sum(fn (QuotationItem $item) => $item->qty * $item->price) - $this->discount;
    }

    public function invoice(int $installment): ?Invoice
    {
        return $this->invoices->firstWhere('installment', $installment);
    }

    public function number(): string
    {
        return 'Q-'.($this->created_at ?? $this->issued_at)->year.'-'.str_pad((string) $this->id, 4, '0', STR_PAD_LEFT);
    }

    public function publicUrl(): string
    {
        return route('quote', $this->token);
    }
}
