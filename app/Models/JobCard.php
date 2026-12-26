<?php

namespace App\Models;

use App\Support\Localized;
use Database\Factories\JobCardFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

class JobCard extends Model
{
    /** @use HasFactory<JobCardFactory> */
    use HasFactory;

    public const STAGES = [
        'checked_in',
        'inspection',
        'waiting_approval',
        'work_in_progress',
        'washing_qc',
        'ready_for_delivery',
        'delivered',
    ];

    public const TASK_STATUSES = ['pending', 'in_progress', 'done'];

    protected $fillable = [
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

        return self::normalizeRegistration($trimmed) === self::normalizeRegistration($this->registration);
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
        $base = $this->check_in_at ? $this->check_in_at->copy() : Carbon::now();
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
