<?php

namespace App\Models;

use App\Support\Localized;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JobCardChangeRequestItem extends Model
{
    protected $fillable = [
        'request_id',
        'service_id',
        'name',
        'price',
        'job_card_service_id',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'name' => 'array',
            'price' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<JobCardChangeRequest, $this>
     */
    public function request(): BelongsTo
    {
        return $this->belongsTo(JobCardChangeRequest::class, 'request_id');
    }

    /**
     * @return BelongsTo<Service, $this>
     */
    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    /**
     * @return BelongsTo<JobCardService, $this>
     */
    public function jobCardService(): BelongsTo
    {
        return $this->belongsTo(JobCardService::class);
    }

    /**
     * @return array{id: int, serviceId: int|null, name: array{bn: string, en: string}, price: int, jobCardServiceId: int|null}
     */
    public function toItemArray(): array
    {
        return [
            'id' => $this->id,
            'serviceId' => $this->service_id,
            'name' => Localized::pair($this->name),
            'price' => (int) $this->price,
            'jobCardServiceId' => $this->job_card_service_id,
        ];
    }
}
