<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Support\Localized;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactSettingsController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/contact', [
            'details' => Setting::contactDetails(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());

        Setting::setJson(
            Setting::CONTACT_DETAILS_KEY,
            $this->normalizeDetails($data),
        );

        return redirect()
            ->route('admin.contact.edit')
            ->with('success', 'Contact details saved.');
    }

    /**
     * @return array<string, int>
     */
    private function localizedFields(): array
    {
        return [
            'location' => 150,
            'address' => 300,
            'hours' => 250,
            'hoursFull' => 600,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(): array
    {
        $rules = [
            'phone' => ['required', 'string', 'max:40'],
            'email' => ['required', 'email', 'max:190'],
            'mapUrl' => ['nullable', 'url', 'max:500'],
            'mapEmbedUrl' => ['nullable', 'url', 'max:1000'],
            'facebook' => ['nullable', 'url', 'max:500'],
            'instagram' => ['nullable', 'url', 'max:500'],
            'youtube' => ['nullable', 'url', 'max:500'],
        ];

        foreach ($this->localizedFields() as $path => $max) {
            $rules[$path] = [
                'required',
                'array',
                Localized::atLeastOne("Enter the {$path} in Bangla or English."),
            ];
            $rules[$path.'.bn'] = ['nullable', 'string', 'max:'.$max];
            $rules[$path.'.en'] = ['nullable', 'string', 'max:'.$max];
        }

        return $rules;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalizeDetails(array $data): array
    {
        $stored = [
            'phone' => trim($data['phone']),
            'email' => trim($data['email']),
            'mapUrl' => trim((string) ($data['mapUrl'] ?? '')),
            'mapEmbedUrl' => trim((string) ($data['mapEmbedUrl'] ?? '')),
            'facebook' => trim((string) ($data['facebook'] ?? '')),
            'instagram' => trim((string) ($data['instagram'] ?? '')),
            'youtube' => trim((string) ($data['youtube'] ?? '')),
        ];

        foreach (array_keys($this->localizedFields()) as $path) {
            $stored[$path] = Localized::raw($data[$path]);
        }

        return $stored;
    }
}
