<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('booking_service_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained()->cascadeOnDelete();
            $table->foreignId('service_id')->nullable()->constrained('services')->nullOnDelete();
            $table->string('service_slug', 190)->nullable();
            $table->json('name');
            $table->unsignedInteger('price')->default(0);
            $table->string('vehicle_type', 60)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['booking_id', 'sort_order']);
        });

        $services = DB::table('services')->get()->keyBy('slug');
        $now = now();

        DB::table('bookings')
            ->whereNotNull('service_slug')
            ->where('service_slug', '!=', '')
            ->orderBy('id')
            ->chunk(200, function ($bookings) use ($services, $now): void {
                foreach ($bookings as $booking) {
                    if (DB::table('booking_service_items')->where('booking_id', $booking->id)->exists()) {
                        continue;
                    }

                    $service = $services->get($booking->service_slug);

                    if ($service === null) {
                        continue;
                    }

                    $title = json_decode((string) $service->title, true);
                    $name = is_array($title)
                        ? $title
                        : ['bn' => (string) $service->title, 'en' => (string) $service->title];

                    $price = (int) $service->price_from;
                    $pricing = json_decode((string) $service->pricing_by_vehicle, true);

                    if (is_array($pricing)) {
                        foreach ($pricing as $row) {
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

                    DB::table('booking_service_items')->insert([
                        'booking_id' => $booking->id,
                        'service_id' => $service->id,
                        'service_slug' => $booking->service_slug,
                        'name' => json_encode($name),
                        'price' => $price,
                        'vehicle_type' => $booking->vehicle_type,
                        'sort_order' => 0,
                        'created_at' => $booking->created_at ?? $now,
                        'updated_at' => $booking->updated_at ?? $now,
                    ]);
                }
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('booking_service_items');
    }
};
