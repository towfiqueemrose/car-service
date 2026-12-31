<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_card_services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_card_id')->constrained('job_cards')->cascadeOnDelete();
            $table->foreignId('service_id')->nullable()->constrained('services')->nullOnDelete();
            $table->json('name');
            $table->unsignedInteger('price')->default(0);
            $table->string('vehicle_type', 30)->nullable();
            $table->timestamps();
        });

        $this->backfillFromBookings();
    }

    public function down(): void
    {
        Schema::dropIfExists('job_card_services');
    }

    private function backfillFromBookings(): void
    {
        DB::table('job_cards')
            ->whereNotNull('booking_id')
            ->orderBy('id')
            ->chunkById(100, function ($jobCards): void {
                foreach ($jobCards as $jobCard) {
                    if (DB::table('job_card_services')->where('job_card_id', $jobCard->id)->exists()) {
                        continue;
                    }

                    $booking = DB::table('bookings')->where('id', $jobCard->booking_id)->first();

                    if ($booking === null || ! is_string($booking->service_slug) || $booking->service_slug === '') {
                        continue;
                    }

                    $service = DB::table('services')->where('slug', $booking->service_slug)->first();

                    if ($service === null) {
                        continue;
                    }

                    $price = (int) $service->price_from;
                    $pricingRows = json_decode((string) $service->pricing_by_vehicle, true);

                    if (is_array($pricingRows)) {
                        foreach ($pricingRows as $row) {
                            if (
                                is_array($row)
                                && (string) ($row['id'] ?? '') === (string) $booking->vehicle_type
                                && isset($row['price'])
                                && is_numeric($row['price'])
                            ) {
                                $price = (int) $row['price'];

                                break;
                            }
                        }
                    }

                    $title = json_decode((string) $service->title, true);
                    $name = is_array($title)
                        ? [
                            'bn' => (string) ($title['bn'] ?? ''),
                            'en' => (string) ($title['en'] ?? ''),
                        ]
                        : ['bn' => '', 'en' => ''];

                    $now = now();

                    DB::table('job_card_services')->insert([
                        'job_card_id' => $jobCard->id,
                        'service_id' => $service->id,
                        'name' => json_encode($name),
                        'price' => $price,
                        'vehicle_type' => $booking->vehicle_type,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }
            });
    }
};
