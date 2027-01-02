<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('payment_receipts') && Schema::hasColumn('job_cards', 'discount')) {
            $jobCards = DB::table('job_cards')
                ->select('id', 'discount', 'created_at')
                ->where('discount', '>', 0)
                ->get();

            foreach ($jobCards as $jobCard) {
                $exists = DB::table('payment_receipts')->where('job_card_id', $jobCard->id)->exists();
                if ($exists) {
                    continue;
                }

                $subtotal = (int) DB::table('job_card_services')->where('job_card_id', $jobCard->id)->sum('price');
                $discount = max(0, (int) $jobCard->discount);
                $discount = min($discount, $subtotal);
                $total = max(0, $subtotal - $discount);

                $receiptId = DB::table('payment_receipts')->insertGetId([
                    'job_card_id' => $jobCard->id,
                    'receipt_number' => $this->nextReceiptNumber(),
                    'subtotal' => $subtotal,
                    'discount' => $discount,
                    'total' => $total,
                    'issued_at' => $jobCard->created_at,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                $services = DB::table('job_card_services')
                    ->where('job_card_id', $jobCard->id)
                    ->orderBy('id')
                    ->get();

                foreach ($services as $index => $service) {
                    DB::table('payment_receipt_items')->insert([
                        'payment_receipt_id' => $receiptId,
                        'job_card_service_id' => $service->id,
                        'name' => $service->name,
                        'price' => (int) $service->price,
                        'vehicle_type' => $service->vehicle_type,
                        'sort_order' => $index,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }

        if (Schema::hasColumn('job_cards', 'discount')) {
            Schema::table('job_cards', function (Blueprint $table): void {
                $table->dropColumn('discount');
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasColumn('job_cards', 'discount')) {
            Schema::table('job_cards', function (Blueprint $table): void {
                $table->unsignedInteger('discount')->default(0)->after('notes');
            });
        }

        if (Schema::hasTable('payment_receipts')) {
            $receipts = DB::table('payment_receipts')->select('job_card_id', 'discount')->get();
            foreach ($receipts as $receipt) {
                DB::table('job_cards')->where('id', $receipt->job_card_id)->update(['discount' => (int) $receipt->discount]);
            }
        }
    }

    private function nextReceiptNumber(): string
    {
        for ($i = 0; $i < 20; $i++) {
            $number = 'RCPT-'.now()->format('Y').'-'.str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
            $exists = DB::table('payment_receipts')->where('receipt_number', $number)->exists();
            if (! $exists) {
                return $number;
            }
        }

        return 'RCPT-'.now()->format('Y').'-'.strtoupper(substr(uniqid(), -6));
    }
};
