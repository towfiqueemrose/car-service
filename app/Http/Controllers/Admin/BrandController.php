<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BrandController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());

        Brand::query()->create([
            'slug' => $data['slug'],
            'name' => trim($data['name']),
        ]);

        return redirect()->route('admin.taxonomy')->with('success', 'Brand created.');
    }

    public function update(Request $request, Brand $brand): RedirectResponse
    {
        $data = $request->validate($this->rules($brand));

        $brand->update([
            'slug' => $data['slug'],
            'name' => trim($data['name']),
        ]);

        return redirect()->route('admin.taxonomy')->with('success', 'Brand updated.');
    }

    public function destroy(Brand $brand): RedirectResponse
    {
        if ($brand->products()->exists()) {
            return back()->with('error', 'This brand is in use and cannot be deleted.');
        }

        $brand->delete();

        return back()->with('success', 'Brand deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?Brand $brand = null): array
    {
        return [
            'slug' => ['required', 'alpha_dash', 'max:120', Rule::unique('brands', 'slug')->ignore($brand?->id)],
            'name' => ['required', 'string', 'max:255'],
        ];
    }
}
