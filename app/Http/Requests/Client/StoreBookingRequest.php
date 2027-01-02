<?php

namespace App\Http\Requests\Client;

use App\Support\BdPhone;
use App\Support\BookingForm;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return ($this->user('client') ?? $this->user()) !== null;
    }

    protected function prepareForValidation(): void
    {
        $name = $this->input('name');
        $phone = $this->input('phone');
        $car = $this->input('car');
        $notes = $this->input('notes');

        $this->merge([
            'name' => is_string($name) ? trim($name) : $name,
            'phone' => is_string($phone) ? trim($phone) : $phone,
            'car' => is_string($car) ? trim($car) : $car,
            'notes' => is_string($notes) ? trim($notes) : $notes,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $usesServiceList = $this->exists('services');
        $slugs = BookingForm::normalizeSlugs(
            $usesServiceList ? $this->input('services') : null,
            $usesServiceList ? null : $this->input('service'),
        );
        $vehicleIds = BookingForm::vehicleIdsForSlugs($slugs);

        $rules = [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['required', 'string', 'max:30', function (string $attribute, mixed $value, Closure $fail): void {
                if (! BdPhone::isValid((string) $value)) {
                    $fail('Enter a valid Bangladeshi mobile number.');
                }
            }],
            'car' => ['required', 'string', 'min:2', 'max:150'],
            'vehicleId' => ['nullable', 'integer', Rule::exists('vehicles', 'id')->where(
                $this->user('client') ? 'client_id' : 'user_id',
                ($this->user('client') ?? $this->user())?->id
            )],
            'vehicleType' => ['required', 'string', Rule::in($vehicleIds)],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'slot' => ['required', 'string', 'max:80'],
            'notes' => ['nullable', 'string', 'max:1500'],
        ];

        if ($usesServiceList) {
            $rules['services'] = ['required', 'array', 'min:1'];
            $rules['services.*'] = [
                'required',
                'string',
                'distinct',
                Rule::exists('services', 'slug')->where('is_active', true),
            ];
        } else {
            $rules['service'] = [
                'required',
                'string',
                Rule::exists('services', 'slug')->where('is_active', true),
            ];
        }

        return $rules;
    }
}
