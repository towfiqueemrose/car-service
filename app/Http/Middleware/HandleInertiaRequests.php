<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        // Read the plain cookie set by the front-end; Laravel's cookie bag would try to decrypt it.
        $rawCookie = (string) $request->header('Cookie', '');
        $defaultLocale = Setting::defaultLocale();
        $locale = preg_match('/(?:^|;\s*)carvice_lang=(bn|en)(?:;|$)/', $rawCookie, $matches) === 1
            ? $matches[1]
            : $defaultLocale;

        $user = $request->user();
        $client = $request->user('client');

        $authUser = null;

        if ($user !== null && $user instanceof User) {
            $user->loadMissing('roles.permissions');

            $authUser = [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'is_admin' => $user->is_admin,
                'is_super_admin' => $user->isSuperAdmin(),
                'roles' => $user->roleSummaries(),
                'permissions' => $user->permissionSlugs(),
                'kind' => 'admin',
            ];
        } elseif ($client !== null) {
            $authUser = [
                'id' => $client->id,
                'name' => $client->name,
                'email' => $client->email,
                'phone' => $client->phone,
                'is_admin' => false,
                'is_super_admin' => false,
                'roles' => [],
                'permissions' => [],
                'kind' => 'client',
            ];
        }

        return [
            ...parent::share($request),
            'name' => Setting::siteName(),
            'branding' => Setting::branding(),
            'contactPage' => fn () => Setting::contactPage(),
            'locale' => $locale,
            'defaultLocale' => $defaultLocale,
            'productsEnabled' => fn () => Setting::productsEnabled(),
            'auth' => [
                'user' => $authUser,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'status' => fn () => $request->session()->get('status'),
                'booking' => fn () => $request->session()->get('booking'),
                'contact' => fn () => $request->session()->get('contact'),
            ],
        ];
    }
}
