<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Vehicle extends Model
{
    public const TYPES = ['sedan', 'suv', 'microbus'];

    private const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

    private const ASCII_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

    protected $fillable = [
        'user_id',
        'client_id',
        'registration',
        'registration_key',
        'car',
        'vehicle_type',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Client, $this>
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public static function normalizeRegistration(string $value): string
    {
        $value = str_replace(self::BANGLA_DIGITS, self::ASCII_DIGITS, $value);
        $value = preg_replace('/\s+/u', ' ', trim($value)) ?? '';

        return mb_strtoupper($value);
    }

    public static function registrationKey(string $value): string
    {
        return preg_replace('/[^A-Z0-9]/', '', self::normalizeRegistration($value)) ?? '';
    }

    /**
     * @return array<string, mixed>
     */
    public function toClientArray(): array
    {
        return [
            'id' => $this->id,
            'registration' => $this->registration,
            'car' => $this->car,
            'vehicleType' => $this->vehicle_type,
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}
