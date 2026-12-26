<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Support\Localized;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());

        $name = Localized::raw($data['name']);

        Category::query()->create([
            'type' => $data['type'],
            'slug' => $data['slug'],
            'name_bn' => $name['bn'],
            'name_en' => $name['en'],
            'sort_order' => $data['sortOrder'] ?? 0,
        ]);

        return redirect()->route('admin.taxonomy')->with('success', 'Category created.');
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $data = $request->validate($this->rules($category));

        $name = Localized::raw($data['name']);

        $category->update([
            'type' => $data['type'],
            'slug' => $data['slug'],
            'name_bn' => $name['bn'],
            'name_en' => $name['en'],
            'sort_order' => $data['sortOrder'] ?? 0,
        ]);

        return redirect()->route('admin.taxonomy')->with('success', 'Category updated.');
    }

    public function destroy(Category $category): RedirectResponse
    {
        if ($category->products()->exists() || $category->services()->exists()) {
            return back()->with('error', 'This category is in use and cannot be deleted.');
        }

        $category->delete();

        return back()->with('success', 'Category deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?Category $category = null): array
    {
        $id = $category?->id;

        return [
            'type' => ['required', Rule::in(Category::TYPES)],
            'slug' => [
                'required',
                'alpha_dash',
                'max:120',
                Rule::unique('categories', 'slug')->where('type', (string) request('type'))->ignore($id),
            ],
            'name' => ['required', 'array', Localized::atLeastOne('Enter the category name in Bangla or English.')],
            'name.bn' => ['nullable', 'string', 'max:255'],
            'name.en' => ['nullable', 'string', 'max:255'],
            'sortOrder' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
