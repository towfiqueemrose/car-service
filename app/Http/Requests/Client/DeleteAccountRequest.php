<?php

namespace App\Http\Requests\Client;

use Illuminate\Foundation\Http\FormRequest;

class DeleteAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return ($this->user('client') ?? $this->user()) !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $guard = $this->user('client') !== null ? 'client' : null;

        return [
            'password' => ['required', 'string', 'current_password'.($guard ? ':'.$guard : '')],
        ];
    }
}
