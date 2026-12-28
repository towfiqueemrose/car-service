<?php

namespace App\Models;

use App\Support\Localized;
use Database\Factories\JobCardFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

class JobCard extends Model
{
    /** @use HasFactory<JobCardFactory> */
    use HasFactory;

    public const STAGES = [
        'scheduled',
        'checked_in',
        'inspection',
        'waiting_approval',
        'work_in_progress',
        'washing_qc',
        'ready_for_delivery',
        'delivered',
    ];

    public const STATUSES = [
        'scheduled',
        'checked_in',
        'inspection',
        'waiting_approval',
        'work_in_progress',
        'washing_qc',
        'ready_for_delivery',
        'delivered',
        'cancelled',
    ];

    public const TASK_STATUSES = ['pending', 'in_progress', 'done'];

    protected $fillable = [
        'booking_id',
        'job_card_id',
        'customer_name',
        'phone',
        'registration',
        'vehicle_brand',
        'vehicle_model',
        'vehicle_year',
        'status',
        'stage_timestamps',
        'check_in_at',
        'eta',
        'status_updated_at',
        'advisor_name',
        'advisor_role',
        'advisor_phone',
        'estimate_id',
        'tasks',
        'notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'stage_timestamps' => 'array',
            'check_in_at' => 'datetime',
            'eta' => 'datetime',
            'status_updated_at' => 'datetime',
            'advisor_name' => 'array',
            'advisor_role' => 'array',
            'tasks' => 'array',
            'vehicle_year' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Booking, $this>
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public static function nextJobCardId(): string
    {
        $prefix = 'JC-'.now()->format('Y').'-';
        $latest = self::query()
            ->where('job_card_id', 'like', $prefix.'%')
            ->orderByDesc('job_card_id')
            ->value('job_card_id');

        $sequence = 1;

        if (is_string($latest) && preg_match('/(\d+)$/', $latest, $matches) === 1) {
            $sequence = (int) $matches[1] + 1;
        }

        do {
            $jobCardId = sprintf('%s%04d', $prefix, $sequence);
            $sequence++;
        } while (self::query()->where('job_card_id', $jobCardId)->exists());

        return $jobCardId;
    }

    public static function createForBooking(Booking $booking): self
    {
        $service = $booking->service_slug
            ? Service::query()->where('slug', $booking->service_slug)->first()
            : null;

        $parsed = Booking::parseVehicle($booking->car);
        $brand = $booking->vehicle_brand ?: $parsed['vehicle_brand'];
        $model = $booking->vehicle_model !== null && $booking->vehicle_model !== ''
            ? $booking->vehicle_model
            : $parsed['vehicle_model'];
        $year = $booking->vehicle_year ?? $parsed['vehicle_year'];

        $serviceTitle = $booking->service_title ?? $service?->title;

        $tasks = $serviceTitle
            ? [[
                'id' => 'booking-service',
                'name' => Localized::pair($serviceTitle),
                'status' => 'pending',
            ]]
            : [];

        $contactPhone = Setting::contactDetails()['phone'] ?? null;
        $now = now();

        return self::query()->create([
            'booking_id' => $booking->id,
            'job_card_id' => self::nextJobCardId(),
            'customer_name' => $booking->name,
            'phone' => $booking->phone,
            'registration' => strtoupper(trim((string) ($booking->registration ?? ''))),
            'vehicle_brand' => $brand,
            'vehicle_model' => $model,
            'vehicle_year' => $year,
            'status' => 'scheduled',
            'stage_timestamps' => [
                'scheduled' => $now->toIso8601String(),
            ],
            'check_in_at' => null,
            'eta' => null,
            'status_updated_at' => $now,
            'advisor_name' => [
                'bn' => 'সার্ভিস অ্যাডভাইজার',
                'en' => 'Service Advisor',
            ],
            'advisor_role' => [
                'bn' => 'সার্ভিস টিম',
                'en' => 'Service Team',
            ],
            'advisor_phone' => is_string($contactPhone) && $contactPhone !== '' ? $contactPhone : null,
            'estimate_id' => null,
            'tasks' => $tasks,
            'notes' => 'Auto-created from booking '.$booking->reference,
        ]);
    }

    public static function normalizePhone(string $value): string
    {
        $bangla = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
        $ascii = array_map('strval', range(0, 9));
        $digits = preg_replace('/\D+/', '', str_replace($bangla, $ascii, $value)) ?? '';

        return str_starts_with($digits, '880') ? '0'.substr($digits, 3) : $digits;
    }

    public static function normalizeRegistration(string $value): string
    {
        return preg_replace('/[^A-Z0-9]/', '', strtoupper($value)) ?? '';
    }

    public static function maskPhone(string $value): string
    {
        $digits = self::normalizePhone($value);

        return strlen($digits) >= 7
            ? substr($digits, 0, 3).'****'.substr($digits, -4)
            : $value;
    }

    public function matchesVerification(string $input): bool
    {
        $trimmed = trim($input);

        if ($trimmed === '') {
            return false;
        }

        $phone = self::normalizePhone($trimmed);

        if (strlen($phone) >= 10 && $phone === self::normalizePhone($this->phone)) {
            return true;
        }

        $registration = self::normalizeRegistration($this->registration);

        return $registration !== '' && self::normalizeRegistration($trimmed) === $registration;
    }

    /**
     * Build a complete stage timestamp map up to the current status.
     *
     * @param  array<string, string>|null  $existing
     * @return array<string, string>
     */
    public function buildStageTimestamps(?array $existing = null): array
    {
        $existing ??= $this->stage_timestamps ?? [];

        if ($this->status === 'cancelled') {
            $existing['cancelled'] = $existing['cancelled'] ?? Carbon::now()->toIso8601String();

            return $existing;
        }

        $base = $this->check_in_at
            ? $this->check_in_at->copy()
            : Carbon::parse($existing['scheduled'] ?? Carbon::now());
        $stageIndex = array_search($this->status, self::STAGES, true);
        $stageIndex = $stageIndex === false ? 0 : $stageIndex;
        $result = [];

        foreach (self::STAGES as $index => $stage) {
            if ($index > $stageIndex) {
                break;
            }

            $result[$stage] = $existing[$stage]
                ?? $base->copy()->addMinutes($index * 15)->toIso8601String();
        }

        return $result;
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        $timestamps = $this->stage_timestamps ?? [];
        $checkIn = $timestamps['checked_in']
            ?? $this->check_in_at?->toIso8601String()
            ?? $this->created_at?->toIso8601String();

        return [
            'jobCardId' => $this->job_card_id,
            'status' => $this->status,
            'timestamps' => (object) $timestamps,
            'updatedAt' => ($this->status_updated_at ?? $this->updated_at)?->toIso8601String(),
            'cancelReason' => $this->status === 'cancelled' ? ($this->booking?->cancellation_reason ?? null) : null,
            'vehicle' => [
                'brand' => $this->vehicle_brand,
                'model' => $this->vehicle_model,
                'year' => $this->vehicle_year,
                'registration' => $this->registration,
            ],
            'maskedPhone' => self::maskPhone($this->phone),
            'checkInAt' => $checkIn,
            'eta' => $this->eta?->toIso8601String(),
            'advisor' => [
                'name' => Localized::pair($this->advisor_name),
                'role' => Localized::pair($this->advisor_role),
                'phone' => $this->advisor_phone ?? '',
            ],
            'estimateId' => $this->estimate_id,
            'tasks' => array_map(fn (array $task): array => [
                'id' => (string) ($task['id'] ?? ''),
                'name' => Localized::pair($task['name'] ?? ''),
                'status' => (string) ($task['status'] ?? 'pending'),
            ], $this->tasks ?? []),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminArray(): array
    {
        return [
            'id' => $this->id,
            'jobCardId' => $this->job_card_id,
            'customerName' => $this->customer_name,
            'phone' => $this->phone,
            'registration' => $this->registration,
            'vehicleBrand' => $this->vehicle_brand,
            'vehicleModel' => $this->vehicle_model,
            'vehicleYear' => $this->vehicle_year,
            'status' => $this->status,
            'checkInAt' => $this->check_in_at?->format('Y-m-d\TH:i'),
            'eta' => $this->eta?->format('Y-m-d\TH:i'),
            'advisorName' => Localized::raw($this->advisor_name),
            'advisorRole' => Localized::raw($this->advisor_role),
            'advisorPhone' => $this->advisor_phone,
            'estimateId' => $this->estimate_id,
            'tasks' => array_map(fn (array $task): array => [
                'id' => (string) ($task['id'] ?? ''),
                'name' => Localized::raw($task['name'] ?? ''),
                'status' => (string) ($task['status'] ?? 'pending'),
            ], $this->tasks ?? []),
            'notes' => $this->notes,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminSummary(): array
    {
        return [
            'id' => $this->id,
            'jobCardId' => $this->job_card_id,
            'customerName' => $this->customer_name,
            'vehicle' => trim($this->vehicle_brand.' '.$this->vehicle_model),
            'registration' => $this->registration,
            'status' => $this->status,
            'eta' => $this->eta?->format('Y-m-d H:i'),
            'estimateId' => $this->estimate_id,
            'updatedAt' => $this->updated_at?->format('Y-m-d H:i'),
        ];
    }
}
