<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RbacSeeder extends Seeder
{
    /**
     * @return list<array{slug: string, name: string, module: string, description: string}>
     */
    public static function permissionDefinitions(): array
    {
        return [
            ['slug' => 'products.view', 'name' => 'View products', 'module' => 'Products', 'description' => 'Browse the product list and open products for editing.'],
            ['slug' => 'products.create', 'name' => 'Create products', 'module' => 'Products', 'description' => 'Add new products to the shop.'],
            ['slug' => 'products.update', 'name' => 'Edit products', 'module' => 'Products', 'description' => 'Change product content, pricing, stock and visibility.'],
            ['slug' => 'products.delete', 'name' => 'Delete products', 'module' => 'Products', 'description' => 'Permanently remove products from the shop.'],

            ['slug' => 'services.view', 'name' => 'View services', 'module' => 'Services', 'description' => 'Browse services and open them for editing.'],
            ['slug' => 'services.create', 'name' => 'Create services', 'module' => 'Services', 'description' => 'Add new bookable services.'],
            ['slug' => 'services.update', 'name' => 'Edit services', 'module' => 'Services', 'description' => 'Change service content, pricing and FAQs.'],
            ['slug' => 'services.delete', 'name' => 'Delete services', 'module' => 'Services', 'description' => 'Permanently remove services.'],

            ['slug' => 'bookings.view', 'name' => 'View bookings', 'module' => 'Bookings', 'description' => 'View the booking list and booking details.'],
            ['slug' => 'bookings.create', 'name' => 'Create bookings', 'module' => 'Bookings', 'description' => 'Add bookings manually from the admin panel.'],
            ['slug' => 'bookings.update', 'name' => 'Edit bookings', 'module' => 'Bookings', 'description' => 'Update booking schedule, status and internal notes.'],
            ['slug' => 'bookings.delete', 'name' => 'Delete bookings', 'module' => 'Bookings', 'description' => 'Permanently remove booking records.'],

            ['slug' => 'messages.view', 'name' => 'View messages', 'module' => 'Messages', 'description' => 'View the contact message inbox and open messages.'],
            ['slug' => 'messages.update', 'name' => 'Manage messages', 'module' => 'Messages', 'description' => 'Update message status and internal follow-up notes.'],
            ['slug' => 'messages.delete', 'name' => 'Delete messages', 'module' => 'Messages', 'description' => 'Permanently remove contact messages.'],

            ['slug' => 'job-cards.view', 'name' => 'View job cards', 'module' => 'Job Cards', 'description' => 'Browse job cards and view live service tracking records.'],
            ['slug' => 'job-cards.create', 'name' => 'Create job cards', 'module' => 'Job Cards', 'description' => 'Open new job cards for workshop tracking.'],
            ['slug' => 'job-cards.update', 'name' => 'Edit job cards', 'module' => 'Job Cards', 'description' => 'Update job card stage, schedule, advisor and tasks.'],
            ['slug' => 'job-cards.delete', 'name' => 'Delete job cards', 'module' => 'Job Cards', 'description' => 'Permanently remove job cards.'],

            ['slug' => 'taxonomy.view', 'name' => 'View catalog setup', 'module' => 'Catalog Setup', 'description' => 'View product and service categories and brands.'],
            ['slug' => 'taxonomy.create', 'name' => 'Create categories & brands', 'module' => 'Catalog Setup', 'description' => 'Add categories and brands used by the catalog.'],
            ['slug' => 'taxonomy.update', 'name' => 'Edit categories & brands', 'module' => 'Catalog Setup', 'description' => 'Rename or re-slug categories and brands.'],
            ['slug' => 'taxonomy.delete', 'name' => 'Delete categories & brands', 'module' => 'Catalog Setup', 'description' => 'Remove unused categories and brands.'],

            ['slug' => 'users.view', 'name' => 'View users', 'module' => 'Users', 'description' => 'Browse customer and staff accounts.'],
            ['slug' => 'users.create', 'name' => 'Create users', 'module' => 'Users', 'description' => 'Add new customer or staff accounts.'],
            ['slug' => 'users.update', 'name' => 'Edit users', 'module' => 'Users', 'description' => 'Update account details, passwords and assigned roles.'],
            ['slug' => 'users.delete', 'name' => 'Delete users', 'module' => 'Users', 'description' => 'Permanently remove user accounts.'],

            ['slug' => 'roles.view', 'name' => 'View roles', 'module' => 'Roles', 'description' => 'View roles and their permissions.'],
            ['slug' => 'roles.create', 'name' => 'Create roles', 'module' => 'Roles', 'description' => 'Create custom roles with selected permissions.'],
            ['slug' => 'roles.update', 'name' => 'Edit roles', 'module' => 'Roles', 'description' => 'Change role names, descriptions and permissions.'],
            ['slug' => 'roles.delete', 'name' => 'Delete roles', 'module' => 'Roles', 'description' => 'Delete unused custom roles.'],

            ['slug' => 'settings.view', 'name' => 'View site settings', 'module' => 'Settings', 'description' => 'View default language and site-wide settings.'],
            ['slug' => 'settings.update', 'name' => 'Manage site settings', 'module' => 'Settings', 'description' => 'Change the default website language and other global settings.'],
        ];
    }

    public function run(): void
    {
        $idsBySlug = [];
        $sortOrder = 0;

        foreach (self::permissionDefinitions() as $definition) {
            $permission = Permission::query()->updateOrCreate(
                ['slug' => $definition['slug']],
                [
                    'name' => $definition['name'],
                    'module' => $definition['module'],
                    'description' => $definition['description'],
                    'sort_order' => $sortOrder++,
                ],
            );

            $idsBySlug[$permission->slug] = $permission->id;
        }

        $all = array_keys($idsBySlug);

        $roles = [
            'super-admin' => [
                'name' => 'Super Admin',
                'description' => 'Full unrestricted access to every admin feature, including roles and staff accounts.',
                'is_system' => true,
                'permissions' => $all,
            ],
            'manager' => [
                'name' => 'Workshop Manager',
                'description' => 'Runs catalog, bookings, messages, job cards and user accounts. Cannot manage roles.',
                'is_system' => false,
                'permissions' => array_values(array_filter($all, fn (string $slug): bool => ! str_starts_with($slug, 'roles.'))),
            ],
            'catalog-manager' => [
                'name' => 'Catalog Manager',
                'description' => 'Manages products, services, categories and brands only.',
                'is_system' => false,
                'permissions' => array_values(array_filter($all, fn (string $slug): bool => str_starts_with($slug, 'products.') || str_starts_with($slug, 'services.') || str_starts_with($slug, 'taxonomy.'))),
            ],
            'service-advisor' => [
                'name' => 'Service Advisor',
                'description' => 'Handles bookings, customer messages, job cards and day-to-day service updates.',
                'is_system' => false,
                'permissions' => [
                    'products.view',
                    'services.view',
                    'taxonomy.view',
                    'bookings.view',
                    'bookings.create',
                    'bookings.update',
                    'messages.view',
                    'messages.update',
                    'job-cards.view',
                    'job-cards.create',
                    'job-cards.update',
                ],
            ],
            'support' => [
                'name' => 'Customer Support',
                'description' => 'Responds to inquiries and updates booking status without catalog access.',
                'is_system' => false,
                'permissions' => [
                    'products.view',
                    'services.view',
                    'bookings.view',
                    'bookings.update',
                    'messages.view',
                    'messages.update',
                    'messages.delete',
                    'job-cards.view',
                ],
            ],
        ];

        foreach ($roles as $slug => $definition) {
            $role = Role::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $definition['name'],
                    'description' => $definition['description'],
                    'is_system' => $definition['is_system'],
                ],
            );

            $permissionIds = array_map(
                fn (string $permissionSlug): int => $idsBySlug[$permissionSlug],
                $definition['permissions'],
            );

            $role->permissions()->sync($permissionIds);
        }
    }
}
