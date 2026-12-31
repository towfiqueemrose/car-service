<?php

namespace App\Support;

use App\Models\Booking;
use App\Models\JobCard;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class BookingCreator
{
    /**
     * @param  array<string, mixed>  $data
     */
    public static function create(array $data, ?User $user = null): Booking
    {
        $slugs = BookingForm::normalizeSlugs(
            $data['services'] ?? null,
            $data['service'] ?? $data['serviceSlug'] ?? null,
        );
        $vehicleType = (string) $data['vehicleType'];
        $lines = BookingForm::buildServiceLines($slugs, $vehicleType);

        return DB::transaction(function () use ($data, $user, $lines, $vehicleType): Booking {
            $booking = Booking::query()->create([
                'user_id' => $user?->id,
                'vehicle_id' => filled($data['vehicleId'] ?? null) ? (int) $data['vehicleId'] : null,
                'reference' => Booking::nextReference(),
                'name' => trim((string) $data['name']),
                'phone' => BdPhone::normalize((string) $data['phone']),
                'email' => array_key_exists('email', $data) ? $data['email'] : $user?->email,
                'car' => trim((string) $data['car']),
                'vehicle_type' => $vehicleType,
                'service_slug' => $lines[0]['service_slug'] ?? null,
                'preferred_date' => (string) ($data['date'] ?? $data['preferredDate'] ?? ''),
                'slot' => (string) $data['slot'],
                'notes' => filled($data['notes'] ?? null) ? (string) $data['notes'] : null,
                'status' => (string) ($data['status'] ?? 'pending'),
                'admin_notes' => filled($data['adminNotes'] ?? null) ? (string) $data['adminNotes'] : null,
            ]);

            foreach ($lines as $index => $line) {
                $booking->serviceItems()->create([
                    'service_id' => $line['service_id'],
                    'service_slug' => $line['service_slug'],
                    'name' => $line['name'],
                    'price' => $line['price'],
                    'vehicle_type' => $line['vehicle_type'],
                    'sort_order' => $index,
                ]);
            }

            JobCard::createForBooking($booking);

            return $booking->load(['jobCard', 'serviceItems']);
        });
    }
}
