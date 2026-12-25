<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());

        Category::query()->create([
            'type' => $data['type'],
            'slug' => $data['slug'],
            'name_bn' => $data['name']['bn'],
            'name_en' => $data['name']['en'],
            'sort_order' => $data['sortOrder'] ?? 0,
        ]);

        return redirect()->route('admin.taxonomy')->with('success', 'Category created.');
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $data = $request->validate($this->rules($category));

        $category->update([
            'type' => $data['type'],
            'slug' => $data['slug'],
            'name_bn' => $data['name']['bn'],
            'name_en' => $data['name']['en'],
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
            'name' => ['required', 'array'],
            'name.bn' => ['required', 'string', 'max:255'],
            'name.en' => ['required', 'string', 'max:255'],
            'sortOrder' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
