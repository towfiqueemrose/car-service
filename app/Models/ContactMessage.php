<?php

namespace App\Models;

use Database\Factories\ContactMessageFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    /** @use HasFactory<ContactMessageFactory> */
    use HasFactory;

    public const STATUSES = ['new', 'read', 'replied', 'archived'];

    protected $fillable = [
        'reference',
        'name',
        'phone',
        'email',
        'car',
        'service',
        'preferred_date',
        'slot',
        'message',
        'status',
        'admin_notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'preferred_date' => 'date',
        ];
    }

    public static function nextReference(): string
    {
        do {
            $reference = 'CV-'.random_int(10000, 99999);
        } while (self::query()->where('reference', $reference)->exists());

        return $reference;
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminArray(): array
    {
        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'name' => $this->name,
            'phone' => $this->phone,
            'email' => $this->email,
            'car' => $this->car,
            'service' => $this->service,
            'preferredDate' => $this->preferred_date?->format('Y-m-d'),
            'slot' => $this->slot,
            'message' => $this->message,
            'status' => $this->status,
            'adminNotes' => $this->admin_notes,
            'createdAt' => $this->created_at?->toDateTimeString(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'reference' => $this->reference,
            'name' => $this->name,
            'phone' => $this->phone,
            'car' => $this->car,
            'service' => $this->service,
            'date' => $this->preferred_date?->format('Y-m-d'),
            'slot' => $this->slot,
            'notes' => $this->message,
        ];
    }
}
