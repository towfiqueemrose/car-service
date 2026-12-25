<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\ContactMessage;
use App\Models\JobCard;
use App\Models\Product;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $can = fn (string $permission): bool => $user !== null && $user->hasPermission($permission);

        $stats = [
            'products' => $can('products.view') ? Product::query()->count() : 0,
            'activeProducts' => $can('products.view') ? Product::query()->where('is_active', true)->count() : 0,
            'lowStock' => $can('products.view') ? Product::query()->where('stock_status', 'low_stock')->count() : 0,
            'outOfStock' => $can('products.view') ? Product::query()->where('stock_status', 'out_of_stock')->count() : 0,
            'services' => $can('services.view') ? Service::query()->count() : 0,
            'pendingBookings' => $can('bookings.view') ? Booking::query()->where('status', 'pending')->count() : 0,
            'unreadMessages' => $can('messages.view') ? ContactMessage::query()->where('status', 'new')->count() : 0,
            'activeJobs' => $can('job-cards.view') ? JobCard::query()->where('status', '!=', 'delivered')->count() : 0,
            'customers' => $can('users.view') ? User::query()->whereDoesntHave('roles')->where('is_admin', false)->count() : 0,
            'roles' => $can('roles.view') ? Role::query()->count() : 0,
        ];

        $recentBookings = $can('bookings.view')
            ? Booking::query()
                ->latest()
                ->limit(5)
                ->get()
                ->map(fn (Booking $booking): array => $booking->toAdminArray())
                ->all()
            : [];

        $recentMessages = $can('messages.view')
            ? ContactMessage::query()
                ->latest()
                ->limit(5)
                ->get()
                ->map(fn (ContactMessage $message): array => $message->toAdminArray())
                ->all()
            : [];

        return Inertia::render('admin/dashboard', [
            'stats' => $stats,
            'recentBookings' => $recentBookings,
            'recentMessages' => $recentMessages,
        ]);
    }
}
