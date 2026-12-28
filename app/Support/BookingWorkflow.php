<?php

namespace App\Support;

use App\Models\Booking;
use App\Models\JobCard;
use Illuminate\Support\Facades\DB;

final class BookingWorkflow
{
    /**
     * @param  array<string, mixed>  $attributes
     */
    public static function createBooking(array $attributes): Booking
    {
        return DB::transaction(function () use ($attributes): Booking {
            $booking = Booking::query()->create($attributes);
            JobCard::createForBooking($booking);

            return $booking->load('jobCard');
        });
    }

    public static function confirm(Booking $booking): void
    {
        DB::transaction(function () use ($booking): void {
            $booking->loadMissing('jobCard');

            $booking->update([
                'status' => 'confirmed',
                'confirmed_at' => $booking->confirmed_at ?? now(),
            ]);

            if ($booking->jobCard === null) {
                JobCard::createForBooking($booking->fresh());
            }
        });
    }

    public static function cancel(Booking $booking, ?string $reason = null): void
    {
        DB::transaction(function () use ($booking, $reason): void {
            $booking->loadMissing('jobCard');

            $booking->update([
                'status' => 'cancelled',
                'cancelled_at' => $booking->cancelled_at ?? now(),
                'cancellation_reason' => $reason !== null && trim($reason) !== '' ? trim($reason) : $booking->cancellation_reason,
            ]);

            $jobCard = $booking->jobCard;

            if ($jobCard === null || $jobCard->status === 'cancelled') {
                return;
            }

            $timestamps = $jobCard->stage_timestamps ?? [];
            $timestamps['cancelled'] = $timestamps['cancelled'] ?? now()->toIso8601String();

            $jobCard->update([
                'status' => 'cancelled',
                'stage_timestamps' => $timestamps,
                'status_updated_at' => now(),
            ]);
        });
    }

    public static function syncBookingStatusFromJobCard(JobCard $jobCard): void
    {
        if ($jobCard->booking_id === null) {
            return;
        }

        $booking = $jobCard->booking;

        if ($booking === null) {
            return;
        }

        $status = match (true) {
            $jobCard->status === 'cancelled' => 'cancelled',
            $jobCard->status === 'delivered' => 'completed',
            in_array($jobCard->status, [
                'checked_in',
                'inspection',
                'waiting_approval',
                'work_in_progress',
                'washing_qc',
                'ready_for_delivery',
            ], true) => 'in_progress',
            default => null,
        };

        if ($status === null) {
            return;
        }

        $updates = [];

        if ($booking->status !== $status) {
            $updates['status'] = $status;
        }

        if ($status === 'in_progress' && $booking->confirmed_at === null) {
            $updates['confirmed_at'] = now();
        }

        if ($status === 'cancelled' && $booking->cancelled_at === null) {
            $updates['cancelled_at'] = now();
        }

        if ($updates !== []) {
            $booking->update($updates);
        }
    }

    public static function deleteBooking(Booking $booking): void
    {
        DB::transaction(function () use ($booking): void {
            $jobCard = $booking->jobCard;

            if ($jobCard !== null) {
                $jobCard->delete();
            }

            $booking->delete();
        });
    }
}
