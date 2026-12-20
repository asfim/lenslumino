<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Invoice extends Model
{
    public const WRITTEN_OFF = -3;

    public const CANCELLED = -2;

    public const NOT_SENT = -1;

    public const SENT = 0;

    public const SEEN = 1;

    public const CHECKING = 2;

    public const PAID = 3;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return [
            'status' => 'integer',
            'amount' => 'integer',
            'installment' => 'integer',
            'method' => 'integer',
            'issued_at' => 'datetime',
            'due_at' => 'datetime',
            'paid_at' => 'datetime',
            'written_off_at' => 'datetime',
        ];
    }

    public function quotation(): BelongsTo
    {
        return $this->belongsTo(Quotation::class);
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function isOpen(): bool
    {
        return in_array($this->status, [self::SENT, self::SEEN], true);
    }

    public function number(): string
    {
        return 'INV-'.($this->created_at ?? now())->year.'-'.str_pad((string) $this->id, 4, '0', STR_PAD_LEFT);
    }
}
