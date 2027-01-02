<?php

namespace App\Http\Requests\Client;

use App\Models\Vehicle;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class VehicleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return ($this->user('client') ?? $this->user()) !== null;
    }

    protected function prepareForValidation(): void
    {
        $registration = $this->input('registration');
        $car = $this->input('car');
        $normalizedRegistration = is_string($registration)
            ? Vehicle::normalizeRegistration($registration)
            : $registration;

        $this->merge([
            'registration' => $normalizedRegistration,
            'registration_key' => is_string($normalizedRegistration)
                ? Vehicle::registrationKey($normalizedRegistration)
                : null,
            'car' => is_string($car) ? trim($car) : $car,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $vehicleId = $this->route('vehicle');

        return [
            'registration' => ['required', 'string', 'min:4', 'max:60', function (string $attribute, mixed $value, Closure $fail): void {
                if (Vehicle::registrationKey((string) $value) === '') {
                    $fail('Enter a valid registration number.');
                }
            }],
            'registration_key' => [
                'required',
                'string',
                'max:60',
                Rule::unique('vehicles', 'registration_key')
                    ->where($this->user('client') ? 'client_id' : 'user_id', ($this->user('client') ?? $this->user())?->id)
                    ->ignore($vehicleId),
            ],
            'car' => ['required', 'string', 'min:2', 'max:150'],
            'vehicle_type' => ['required', 'string', Rule::in(Vehicle::TYPES)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'registration_key.unique' => 'This registration number is already added to your vehicles.',
        ];
    }
}
