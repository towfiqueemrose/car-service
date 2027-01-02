<?php

namespace App\Support;

use App\Models\Client;
use App\Models\JobCard;
use App\Models\JobCardChangeRequest;
use App\Models\User;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class JobCardApproval
{
    /**
     * @param  array{note?: string|null, items?: array<int, array{serviceId?: mixed, name?: mixed, price?: mixed}>}  $data
     */
    public static function create(JobCard $jobCard, array $data, ?User $requester = null): JobCardChangeRequest
    {
        return DB::transaction(function () use ($jobCard, $data, $requester): JobCardChangeRequest {
            /** @var JobCard $lockedJob */
            $lockedJob = JobCard::query()->whereKey($jobCard->getKey())->lockForUpdate()->firstOrFail();
            $lockedJob->loadMissing('booking');

            if ($lockedJob->booking === null || ($lockedJob->booking->client_id === null && $lockedJob->booking->user_id === null)) {
                throw ValidationException::withMessages([
                    'approval' => 'This job card is not linked to a client account.',
                ]);
            }

            $hasPending = $lockedJob->changeRequests()
                ->where('status', JobCardChangeRequest::STATUS_PENDING)
                ->exists();

            if ($hasPending) {
                throw ValidationException::withMessages([
                    'approval' => 'This job card already has a pending approval request.',
                ]);
            }

            $items = array_values($data['items'] ?? []);

            if ($items === []) {
                throw ValidationException::withMessages([
                    'items' => 'Add at least one task to request approval for.',
                ]);
            }

            $existingServiceIds = $lockedJob->services()
                ->whereNotNull('service_id')
                ->pluck('service_id')
                ->map(fn (mixed $id): int => (int) $id)
                ->all();
            $seenServiceIds = [];

            foreach ($data['items'] ?? [] as $index => $item) {
                $serviceId = filled($item['serviceId'] ?? null)
                    ? (int) $item['serviceId']
                    : null;

                if ($serviceId === null) {
                    continue;
                }

                if (in_array($serviceId, $existingServiceIds, true)) {
                    throw ValidationException::withMessages([
                        "items.{$index}.serviceId" => 'This service is already added to the job card.',
                    ]);
                }

                if (in_array($serviceId, $seenServiceIds, true)) {
                    throw ValidationException::withMessages([
                        "items.{$index}.serviceId" => 'This service is already selected in this request.',
                    ]);
                }

                $seenServiceIds[] = $serviceId;
            }

            $totalPrice = (int) collect($items)->sum(
                fn (array $item): int => max(0, (int) ($item['price'] ?? 0)),
            );

            $previousStatus = in_array($lockedJob->status, ['checked_in', 'inspection'], true)
                ? $lockedJob->status
                : null;

            $request = $lockedJob->changeRequests()->create([
                'reference' => JobCardChangeRequest::nextReference(),
                'status' => JobCardChangeRequest::STATUS_PENDING,
                'previous_status' => $previousStatus,
                'note' => filled($data['note'] ?? null) ? trim((string) $data['note']) : null,
                'total_price' => $totalPrice,
                'requested_by' => $requester?->id,
            ]);

            foreach ($items as $index => $item) {
                $request->items()->create([
                    'service_id' => filled($item['serviceId'] ?? null) ? (int) $item['serviceId'] : null,
                    'name' => Localized::raw($item['name'] ?? ''),
                    'price' => max(0, (int) ($item['price'] ?? 0)),
                    'sort_order' => $index,
                ]);
            }

            if ($previousStatus !== null) {
                self::moveToWaitingApproval($lockedJob);
            }

            return $request->load(['items', 'jobCard.booking.service']);
        });
    }

    public static function approve(JobCardChangeRequest $request, User|Client $responder, string $channel): JobCardChangeRequest
    {
        return DB::transaction(function () use ($request, $responder, $channel): JobCardChangeRequest {
            $lockedRequest = self::lockPendingRequest($request);
            /** @var JobCard $jobCard */
            $jobCard = JobCard::query()->whereKey($lockedRequest->job_card_id)->lockForUpdate()->firstOrFail();
            $lockedRequest->load('items');
            $jobCard->loadMissing('booking');

            $timestamps = (array) ($jobCard->stage_timestamps ?? []);
            $tasks = (array) ($jobCard->tasks ?? []);
            $now = now();

            foreach ($lockedRequest->items as $item) {
                if ((int) $item->price > 0) {
                    $service = $jobCard->services()->create([
                        'service_id' => $item->service_id,
                        'name' => Localized::pair($item->name),
                        'price' => (int) $item->price,
                        'vehicle_type' => $jobCard->booking?->vehicle_type,
                    ]);

                    $item->update(['job_card_service_id' => $service->id]);
                }

                $tasks[] = [
                    'id' => 'approval-'.$item->id,
                    'name' => Localized::pair($item->name),
                ];
            }

            $status = $jobCard->status;
            $statusChanged = false;

            if ($lockedRequest->previous_status !== null && $jobCard->status === 'waiting_approval') {
                $status = 'work_in_progress';
                $statusChanged = true;
                $timestamps['work_in_progress'] = $now->toIso8601String();
            }

            $jobCard->update([
                'status' => $status,
                'stage_timestamps' => $timestamps,
                'tasks' => $tasks,
                'status_updated_at' => $statusChanged ? $now : $jobCard->status_updated_at,
            ]);

            $lockedRequest->update([
                'status' => JobCardChangeRequest::STATUS_APPROVED,
                'responded_by' => $responder instanceof User ? $responder->id : null,
                'responded_by_client_id' => $responder instanceof Client ? $responder->id : null,
                'responded_at' => $now,
                'decided_via' => $channel,
                'rejection_reason' => null,
            ]);

            return $lockedRequest->fresh(['items', 'jobCard.booking.service']);
        });
    }

    public static function reject(
        JobCardChangeRequest $request,
        User|Client $responder,
        ?string $reason,
        string $channel,
    ): JobCardChangeRequest {
        return DB::transaction(function () use ($request, $responder, $reason, $channel): JobCardChangeRequest {
            $lockedRequest = self::lockPendingRequest($request);
            $jobCard = self::restoreStatusIfNeeded($lockedRequest);

            $lockedRequest->update([
                'status' => JobCardChangeRequest::STATUS_REJECTED,
                'responded_by' => $responder instanceof User ? $responder->id : null,
                'responded_by_client_id' => $responder instanceof Client ? $responder->id : null,
                'responded_at' => now(),
                'decided_via' => $channel,
                'rejection_reason' => filled($reason) ? trim((string) $reason) : null,
            ]);

            return $lockedRequest->fresh(['items', 'jobCard.booking.service']);
        });
    }

    public static function cancel(JobCardChangeRequest $request, User|Client $actor): JobCardChangeRequest
    {
        return DB::transaction(function () use ($request, $actor): JobCardChangeRequest {
            $lockedRequest = self::lockPendingRequest($request);
            self::restoreStatusIfNeeded($lockedRequest);

            $lockedRequest->update([
                'status' => JobCardChangeRequest::STATUS_CANCELLED,
                'responded_by' => $actor instanceof User ? $actor->id : null,
                'responded_by_client_id' => $actor instanceof Client ? $actor->id : null,
                'responded_at' => now(),
                'decided_via' => JobCardChangeRequest::DECIDED_VIA_STAFF,
                'rejection_reason' => null,
            ]);

            return $lockedRequest->fresh(['items', 'jobCard.booking.service']);
        });
    }

    private static function lockPendingRequest(JobCardChangeRequest $request): JobCardChangeRequest
    {
        /** @var JobCardChangeRequest $lockedRequest */
        $lockedRequest = JobCardChangeRequest::query()
            ->whereKey($request->getKey())
            ->lockForUpdate()
            ->firstOrFail();

        if (! $lockedRequest->isPending()) {
            throw ValidationException::withMessages([
                'approval' => 'This approval request has already been resolved.',
            ]);
        }

        return $lockedRequest;
    }

    private static function moveToWaitingApproval(JobCard $jobCard): void
    {
        $timestamps = (array) ($jobCard->stage_timestamps ?? []);
        $now = now();
        $timestamps['waiting_approval'] = $now->toIso8601String();

        $jobCard->update([
            'status' => 'waiting_approval',
            'stage_timestamps' => $timestamps,
            'status_updated_at' => $now,
        ]);
    }

    private static function restoreStatusIfNeeded(JobCardChangeRequest $request): JobCard
    {
        /** @var JobCard $jobCard */
        $jobCard = JobCard::query()->whereKey($request->job_card_id)->lockForUpdate()->firstOrFail();

        if ($request->previous_status !== null && $jobCard->status === 'waiting_approval') {
            $timestamps = Arr::except(
                (array) ($jobCard->stage_timestamps ?? []),
                ['waiting_approval'],
            );

            $jobCard->update([
                'status' => $request->previous_status,
                'stage_timestamps' => $timestamps,
                'status_updated_at' => now(),
            ]);
        }

        return $jobCard;
    }
}
