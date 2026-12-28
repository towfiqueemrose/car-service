<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->string('vehicle_brand')->nullable()->after('car');
            $table->string('vehicle_model')->nullable()->after('vehicle_brand');
            $table->unsignedSmallInteger('vehicle_year')->nullable()->after('vehicle_model');
            $table->string('registration', 60)->nullable()->after('vehicle_year');
            $table->json('service_title')->nullable()->after('service_slug');
            $table->unsignedInteger('price')->nullable()->after('service_title');
            $table->string('slot_key', 30)->nullable()->after('slot');
            $table->timestamp('confirmed_at')->nullable()->after('admin_notes');
            $table->timestamp('cancelled_at')->nullable()->after('confirmed_at');
            $table->text('cancellation_reason')->nullable()->after('cancelled_at');
        });

        $this->backfillBookings();
        $this->backfillJobCards();
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn([
                'vehicle_brand',
                'vehicle_model',
                'vehicle_year',
                'registration',
                'service_title',
                'price',
                'slot_key',
                'confirmed_at',
                'cancelled_at',
                'cancellation_reason',
            ]);
        });
    }

    private function backfillBookings(): void
    {
        DB::table('bookings')
            ->orderBy('id')
            ->chunkById(100, function ($bookings): void {
                foreach ($bookings as $booking) {
                    $carParts = preg_split('/\s+/', trim((string) $booking->car)) ?: [];
                    $vehicleYear = null;

                    if (count($carParts) > 1) {
                        $last = end($carParts);

                        if (is_string($last) && preg_match('/^(19|20)\d{2}$/', $last) === 1) {
                            $vehicleYear = (int) array_pop($carParts);
                        }
                    }

                    $brand = array_shift($carParts);

                    $serviceTitle = null;
                    $price = null;

                    if ($booking->service_slug) {
                        $service = DB::table('services')->where('slug', $booking->service_slug)->first();

                        if ($service !== null) {
                            $serviceTitle = $service->title;
                            $pricing = json_decode((string) $service->pricing_by_vehicle, true);

                            if (is_array($pricing)) {
                                foreach ($pricing as $row) {
                                    if (($row['id'] ?? null) === $booking->vehicle_type && isset($row['price']) && is_numeric($row['price'])) {
                                        $price = (int) $row['price'];
                                        break;
                                    }
                                }
                            }

                            $price ??= $service->price_from;
                        }
                    }

                    DB::table('bookings')->where('id', $booking->id)->update([
                        'vehicle_brand' => $booking->vehicle_brand ?? (is_string($brand) && $brand !== '' ? $brand : $booking->car),
                        'vehicle_model' => $booking->vehicle_model ?? trim(implode(' ', $carParts)),
                        'vehicle_year' => $booking->vehicle_year ?? $vehicleYear,
                        'service_title' => $booking->service_title ?? $serviceTitle,
                        'price' => $booking->price ?? $price,
                        'slot_key' => $booking->slot_key ?? $this->slotKey((string) $booking->slot),
                    ]);
                }
            });
    }

    private function backfillJobCards(): void
    {
        $cards = DB::table('job_cards')->whereNotNull('booking_id')->get();

        foreach ($cards as $card) {
            if ($card->status === 'checked_in') {
                $createdAt = $card->created_at
                    ? Carbon::parse($card->created_at)
                    : Carbon::now();

                DB::table('job_cards')->where('id', $card->id)->update([
                    'status' => 'scheduled',
                    'check_in_at' => null,
                    'eta' => null,
                    'stage_timestamps' => json_encode([
                        'scheduled' => $createdAt->toIso8601String(),
                    ], JSON_UNESCAPED_UNICODE),
                    'status_updated_at' => $createdAt,
                ]);

                $card->status = 'scheduled';
            }

            $bookingStatus = match ($card->status) {
                'cancelled' => 'cancelled',
                'delivered' => 'completed',
                'checked_in', 'inspection', 'waiting_approval', 'work_in_progress', 'washing_qc', 'ready_for_delivery' => 'in_progress',
                default => null,
            };

            if ($bookingStatus !== null) {
                DB::table('bookings')->where('id', $card->booking_id)->update([
                    'status' => $bookingStatus,
                ]);
            }
        }
    }

    private function slotKey(string $slot): ?string
    {
        $normalized = mb_strtolower(trim($slot));

        if ($normalized === '') {
            return null;
        }

        if (str_contains($normalized, 'any') || str_contains($slot, 'যেকোনো')) {
            return 'anytime';
        }

        if (str_contains($slot, 'সকাল')) {
            return 'morning';
        }

        if (str_contains($slot, 'দুপুর')) {
            return 'afternoon';
        }

        if (str_contains($slot, 'বিকেল')) {
            return 'evening';
        }

        $timePart = preg_split('/[–\-—]/u', $normalized)[0] ?? $normalized;

        if (str_contains($timePart, 'am')) {
            return 'morning';
        }

        if (preg_match('/(\d{1,2})/', $timePart, $matches) === 1) {
            $hour = (int) $matches[1];

            if ($hour < 12) {
                return 'morning';
            }

            if ($hour < 15) {
                return 'afternoon';
            }

            return 'evening';
        }

        return null;
    }
};
