<?php

namespace App\Support;

use App\Models\Booking;
use App\Models\Client;
use App\Models\JobCard;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Support\Facades\DB;

final class BookingCreator
{
    /**
     * @param  array<string, mixed>  $data
     */
    public static function create(array $data, User|Client|null $user = null): Booking
    {
        $slugs = BookingForm::normalizeSlugs(
            $data['services'] ?? null,
            $data['service'] ?? $data['serviceSlug'] ?? null,
        );
        $vehicleType = (string) $data['vehicleType'];
        $lines = BookingForm::buildServiceLines($slugs, $vehicleType);

        return DB::transaction(function () use ($data, $user, $lines, $vehicleType): Booking {
            $parsedVehicle = Booking::parseVehicle(trim((string) $data['car']));
            $snapshot = Booking::resolveServiceSnapshot($lines[0]['service_slug'] ?? null, $vehicleType);

            $email = self::normalizeEmail($data['email'] ?? null);
            $registration = self::normalizeRegistration($data['registration'] ?? null);
            $registrationKey = $registration !== null ? Vehicle::registrationKey($registration) : null;
            if ($registrationKey === '') {
                $registrationKey = null;
                $registration = null;
            }

            $clientId = null;
            $userId = null;

            if ($user instanceof Client) {
                $clientId = $user->id;
                $email = self::normalizeEmail($user->email);
            } elseif ($user instanceof User) {
                $userId = $user->id;
                if (! $user->is_admin) {
                    $clientId = Client::query()->where('email', $user->email)->value('id');
                }
                $email = self::normalizeEmail($user->email) ?? $email;
            }

            if ($clientId === null && $email !== null) {
                $clientId = Client::query()
                    ->whereRaw('LOWER(email) = ?', [mb_strtolower($email)])
                    ->value('id');
            }

            $vehicleId = filled($data['vehicleId'] ?? null) ? (int) $data['vehicleId'] : null;
            $vehicle = null;

            if ($vehicleId !== null) {
                $vehicle = Vehicle::query()->find($vehicleId);
            }

            if ($clientId !== null && $registrationKey !== null) {
                $matchedVehicle = Vehicle::query()
                    ->where('client_id', $clientId)
                    ->where('registration_key', $registrationKey)
                    ->first();

                if ($matchedVehicle !== null) {
                    $vehicle = $matchedVehicle;
                    $vehicleId = $matchedVehicle->id;
                    $registration = $matchedVehicle->registration;
                } elseif ($vehicle === null) {
                    $vehicle = Vehicle::query()->create([
                        'client_id' => $clientId,
                        'registration' => $registration,
                        'registration_key' => $registrationKey,
                        'car' => trim((string) $data['car']),
                        'vehicle_type' => $vehicleType,
                    ]);
                    $vehicleId = $vehicle->id;
                }
            }

            $booking = Booking::query()->create([
                'user_id' => $userId,
                'client_id' => $clientId,
                'vehicle_id' => $vehicleId,
                'reference' => Booking::nextReference(),
                'name' => trim((string) $data['name']),
                'phone' => BdPhone::normalize((string) $data['phone']),
                'email' => $email,
                'car' => trim((string) $data['car']),
                'vehicle_brand' => $parsedVehicle['vehicle_brand'],
                'vehicle_model' => $parsedVehicle['vehicle_model'],
                'vehicle_year' => $parsedVehicle['vehicle_year'],
                'registration' => $registration,
                'vehicle_type' => $vehicleType,
                'service_slug' => $lines[0]['service_slug'] ?? null,
                'service_title' => $snapshot['service_title'],
                'price' => $snapshot['price'],
                'preferred_date' => (string) ($data['date'] ?? $data['preferredDate'] ?? ''),
                'slot' => (string) $data['slot'],
                'slot_key' => Booking::slotKeyFromText((string) $data['slot']),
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

    private static function normalizeEmail(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $email = trim($value);

        return $email === '' ? null : $email;
    }

    private static function normalizeRegistration(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $registration = Vehicle::normalizeRegistration($value);

        return $registration === '' ? null : $registration;
    }
}
