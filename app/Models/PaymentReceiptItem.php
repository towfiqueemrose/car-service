<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentReceiptItem extends Model
{
    protected $fillable = [
        'payment_receipt_id',
        'job_card_service_id',
        'name',
        'price',
        'vehicle_type',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'name' => 'array',
            'price' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    public function receipt(): BelongsTo
    {
        return $this->belongsTo(PaymentReceipt::class, 'payment_receipt_id');
    }

    /**
     * @return array<string, mixed>
     */
    public function toArrayPayload(): array
    {
        return [
            'id' => $this->id,
            'jobCardServiceId' => $this->job_card_service_id,
            'name' => $this->name,
            'price' => (int) $this->price,
            'vehicleType' => $this->vehicle_type,
        ];
    }
}
