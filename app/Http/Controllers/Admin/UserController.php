<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Role;
use App\Models\User;
use App\Support\BdPhone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'role' => (string) $request->query('role', ''),
        ];

        $roles = $this->roleOptions();
        $filterRole = collect($roles)->firstWhere('id', (int) $filters['role']);

        $users = User::query()
            ->with('roles')
            ->where(function ($query): void {
                $query->where('is_admin', true)
                    ->orWhereHas('roles');
            })
            ->when($filters['q'] !== '', function ($query) use ($filters) {
                $term = '%'.$filters['q'].'%';
                $query->where(function ($inner) use ($term) {
                    $inner->where('name', 'like', $term)
                        ->orWhere('email', 'like', $term)
                        ->orWhere('phone', 'like', $term);
                });
            })
            ->when($filters['role'] === 'none', fn ($query) => $query->whereDoesntHave('roles'))
            ->when($filters['role'] !== '' && $filters['role'] !== 'none' && $filterRole !== null, fn ($query) => $query->whereHas('roles', fn ($roleQuery) => $roleQuery->where('roles.id', $filterRole['id'])))
            ->latest('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (User $user): array => $this->row($user));

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'filters' => $filters,
            'roles' => $roles,
            'currentUserId' => $request->user()?->id,
        ]);
    }

    public function clients(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
        ];

        $clients = Client::query()
            ->when($filters['q'] !== '', function ($query) use ($filters) {
                $term = '%'.$filters['q'].'%';
                $query->where(function ($inner) use ($term) {
                    $inner->where('name', 'like', $term)
                        ->orWhere('email', 'like', $term)
                        ->orWhere('phone', 'like', $term);
                });
            })
            ->latest('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Client $client): array => [
                'id' => $client->id,
                'name' => $client->name,
                'email' => $client->email,
                'phone' => $client->phone,
                'isAdmin' => false,
                'roles' => [],
                'createdAt' => $client->created_at?->format('Y-m-d'),
            ]);

        return Inertia::render('admin/users/index', [
            'users' => $clients,
            'filters' => ['q' => $filters['q'], 'role' => 'none'],
            'roles' => [],
            'currentUserId' => $request->user()?->id,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/users/create', [
            'user' => null,
            'roles' => $this->roleOptions(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());
        $roleIds = $this->roleIds($data);
        $isSuper = $this->hasSuperAdminRole($roleIds);

        $user = User::query()->create([
            'name' => trim($data['name']),
            'email' => $data['email'],
            'phone' => filled($data['phone'] ?? null) ? BdPhone::normalize($data['phone']) : null,
            'is_admin' => $isSuper,
            'password' => $data['password'],
        ]);

        $user->roles()->sync($roleIds);

        return redirect()->route('admin.users.index')->with('success', 'User created successfully.');
    }

    public function edit(Request $request, User $user): Response
    {
        $user->load('roles');

        return Inertia::render('admin/users/edit', [
            'user' => $this->row($user),
            'roles' => $this->roleOptions(),
            'currentUserId' => $request->user()?->id,
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate($this->rules($user));
        $roleIds = $this->roleIds($data);
        $isSuper = $this->hasSuperAdminRole($roleIds);
        $isSelf = $user->id === $request->user()?->id;
        $wasSuper = $user->isSuperAdmin();

        if ($isSelf && $wasSuper && ! $isSuper) {
            throw ValidationException::withMessages([
                'roles' => 'You cannot remove your own super admin access.',
            ]);
        }

        if ($isSelf && ! $wasSuper && $roleIds === []) {
            throw ValidationException::withMessages([
                'roles' => 'You cannot remove your own admin access.',
            ]);
        }

        if ($wasSuper && ! $isSuper && ! User::query()->where('is_admin', true)->where('id', '!=', $user->id)->exists()) {
            throw ValidationException::withMessages([
                'roles' => 'At least one super admin account is required.',
            ]);
        }

        $attributes = [
            'name' => trim($data['name']),
            'email' => $data['email'],
            'phone' => filled($data['phone'] ?? null) ? BdPhone::normalize($data['phone']) : null,
            'is_admin' => $isSuper,
        ];

        if (filled($data['password'] ?? null)) {
            $attributes['password'] = $data['password'];
        }

        $user->update($attributes);
        $user->roles()->sync($roleIds);

        return redirect()->route('admin.users.index')->with('success', 'User updated successfully.');
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        if ($user->id === $request->user()?->id) {
            return back()->with('error', 'You cannot delete your own account.');
        }

        if ($user->isSuperAdmin() && ! User::query()->where('is_admin', true)->where('id', '!=', $user->id)->exists()) {
            return back()->with('error', 'At least one super admin account is required.');
        }

        $user->delete();

        return back()->with('success', 'User deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function row(User $user): array
    {
        $user->loadMissing('roles');

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'isAdmin' => $user->is_admin,
            'roles' => $user->roleSummaries(),
            'createdAt' => $user->created_at?->format('Y-m-d'),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function roleOptions(): array
    {
        return Role::query()
            ->orderByRaw('CASE WHEN slug = ? THEN 0 ELSE 1 END', [Role::SUPER_ADMIN])
            ->orderBy('id')
            ->get()
            ->map(fn (Role $role): array => [
                'id' => $role->id,
                'name' => $role->name,
                'slug' => $role->slug,
                'description' => $role->description,
            ])
            ->all();
    }

    /**
     * @param  array<string, mixed>  $data
     * @return list<int>
     */
    private function roleIds(array $data): array
    {
        return array_values(array_unique(array_map('intval', $data['roles'] ?? [])));
    }

    /**
     * @param  list<int>  $roleIds
     */
    private function hasSuperAdminRole(array $roleIds): bool
    {
        $superAdminId = Role::query()->where('slug', Role::SUPER_ADMIN)->value('id');

        return $superAdminId !== null && in_array((int) $superAdminId, $roleIds, true);
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?User $user = null): array
    {
        $id = $user?->id;

        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', Rule::unique('users', 'email')->ignore($id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => [$user ? 'nullable' : 'required', 'string', 'min:8', 'confirmed'],
            'password_confirmation' => [$user ? 'nullable' : 'required', 'string'],
            'roles' => ['nullable', 'array'],
            'roles.*' => ['integer', Rule::exists('roles', 'id')],
        ];
    }
}
