<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PaymentReceipt extends Model
{
    protected $fillable = [
        'job_card_id',
        'receipt_number',
        'subtotal',
        'discount',
        'total',
        'notes',
        'issued_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'integer',
            'discount' => 'integer',
            'total' => 'integer',
            'issued_at' => 'datetime',
        ];
    }

    public static function nextReceiptNumber(): string
    {
        for ($i = 0; $i < 20; $i++) {
            $number = 'RCPT-'.now()->format('Y').'-'.str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
            if (! self::query()->where('receipt_number', $number)->exists()) {
                return $number;
            }
        }

        return 'RCPT-'.now()->format('Y').'-'.strtoupper(substr(uniqid(), -6));
    }

    public function jobCard(): BelongsTo
    {
        return $this->belongsTo(JobCard::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(PaymentReceiptItem::class)->orderBy('sort_order')->orderBy('id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function recalculateTotal(): void
    {
        $subtotal = max(0, (int) $this->subtotal);
        $discount = min(max(0, (int) $this->discount), $subtotal);
        $this->subtotal = $subtotal;
        $this->discount = $discount;
        $this->total = max(0, $subtotal - $discount);
    }

    /**
     * @return array<string, mixed>
     */
    public function toReceiptArray(): array
    {
        return [
            'id' => $this->id,
            'receiptNumber' => $this->receipt_number,
            'subtotal' => (int) $this->subtotal,
            'discount' => (int) $this->discount,
            'total' => (int) $this->total,
            'notes' => $this->notes,
            'issuedAt' => $this->issued_at?->toDateTimeString(),
            'createdAt' => $this->created_at?->toDateTimeString(),
            'items' => $this->items->map(fn (PaymentReceiptItem $item): array => $item->toArrayPayload())->all(),
        ];
    }
}
