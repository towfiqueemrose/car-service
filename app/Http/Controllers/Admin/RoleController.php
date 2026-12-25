<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RoleController extends Controller
{
    public function index(): Response
    {
        $roles = Role::query()
            ->with('permissions')
            ->withCount('users')
            ->orderByRaw('CASE WHEN slug = ? THEN 0 ELSE 1 END', [Role::SUPER_ADMIN])
            ->orderBy('id')
            ->get()
            ->map(fn (Role $role): array => $role->toAdminArray())
            ->all();

        return Inertia::render('admin/roles/index', [
            'roles' => $roles,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/roles/create', [
            'role' => null,
            'permissionGroups' => $this->permissionGroups(),
            'allPermissionIds' => Permission::query()->orderBy('sort_order')->pluck('id')->all(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());

        $role = Role::query()->create([
            'name' => trim($data['name']),
            'slug' => $data['slug'],
            'description' => filled($data['description'] ?? null) ? trim($data['description']) : null,
            'is_system' => false,
        ]);

        $role->permissions()->sync(array_values(array_unique(array_map('intval', $data['permissions']))));

        return redirect()->route('admin.roles.index')->with('success', 'Role created successfully.');
    }

    public function edit(Role $role): Response
    {
        $role->load('permissions');

        return Inertia::render('admin/roles/edit', [
            'role' => $role->toAdminArray(),
            'permissionGroups' => $this->permissionGroups(),
            'allPermissionIds' => Permission::query()->orderBy('sort_order')->pluck('id')->all(),
        ]);
    }

    public function update(Request $request, Role $role): RedirectResponse
    {
        $data = $request->validate($this->rules($role));

        if ($role->isSuperAdmin() || $role->is_system) {
            $role->update([
                'name' => trim($data['name']),
                'description' => filled($data['description'] ?? null) ? trim($data['description']) : null,
            ]);

            if ($role->isSuperAdmin()) {
                $role->permissions()->sync(Permission::query()->pluck('id')->all());
            }

            return redirect()->route('admin.roles.index')->with('success', 'Role updated successfully.');
        }

        $role->update([
            'name' => trim($data['name']),
            'slug' => $data['slug'],
            'description' => filled($data['description'] ?? null) ? trim($data['description']) : null,
        ]);

        $role->permissions()->sync(array_values(array_unique(array_map('intval', $data['permissions']))));

        return redirect()->route('admin.roles.index')->with('success', 'Role updated successfully.');
    }

    public function destroy(Role $role): RedirectResponse
    {
        if ($role->isSuperAdmin() || $role->is_system) {
            return back()->with('error', 'System roles cannot be deleted.');
        }

        if ($role->users()->exists()) {
            return back()->with('error', 'This role is assigned to users. Reassign them before deleting.');
        }

        $role->delete();

        return back()->with('success', 'Role deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?Role $role = null): array
    {
        $isSystem = $role !== null && ($role->isSuperAdmin() || $role->is_system);

        return [
            'name' => ['required', 'string', 'max:100'],
            'slug' => $isSystem
                ? ['nullable', 'string']
                : [
                    'required',
                    'alpha_dash',
                    'max:100',
                    Rule::notIn([Role::SUPER_ADMIN]),
                    Rule::unique('roles', 'slug')->ignore($role?->id),
                ],
            'description' => ['nullable', 'string', 'max:255'],
            'permissions' => ['required', 'array', 'min:1'],
            'permissions.*' => ['integer', 'exists:permissions,id'],
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function permissionGroups(): array
    {
        return Permission::query()
            ->orderBy('sort_order')
            ->get()
            ->groupBy('module')
            ->map(fn ($permissions, string $module): array => [
                'module' => $module,
                'permissions' => $permissions
                    ->map(fn (Permission $permission): array => [
                        'id' => $permission->id,
                        'name' => $permission->name,
                        'slug' => $permission->slug,
                        'description' => $permission->description,
                    ])
                    ->values()
                    ->all(),
            ])
            ->values()
            ->all();
    }
}
