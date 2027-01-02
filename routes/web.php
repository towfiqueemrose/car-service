<?php

use App\Http\Controllers\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Admin\BrandController as AdminBrandController;
use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\ClientController as AdminClientController;
use App\Http\Controllers\Admin\ContactMessageController as AdminContactMessageController;
use App\Http\Controllers\Admin\ContactSettingsController as AdminContactSettingsController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\JobCardApprovalController as AdminJobCardApprovalController;
use App\Http\Controllers\Admin\JobCardController as AdminJobCardController;
use App\Http\Controllers\Admin\PageSettingsController as AdminPageSettingsController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\RoleController as AdminRoleController;
use App\Http\Controllers\Admin\ServiceController as AdminServiceController;
use App\Http\Controllers\Admin\SettingsController as AdminSettingsController;
use App\Http\Controllers\Admin\TaxonomyController as AdminTaxonomyController;
use App\Http\Controllers\Admin\UploadController as AdminUploadController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\Client\ApprovalController as ClientApprovalController;
use App\Http\Controllers\Client\BookingController as ClientBookingController;
use App\Http\Controllers\Client\DashboardController as ClientDashboardController;
use App\Http\Controllers\Client\ProfileController as ClientProfileController;
use App\Http\Controllers\Client\ServiceHistoryController as ClientServiceHistoryController;
use App\Http\Controllers\Client\VehicleController as ClientVehicleController;
use App\Http\Controllers\ClientEstimateController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\StockNotificationController;
use App\Http\Controllers\TrackServiceController;
use App\Http\Middleware\EnsureProductsEnabled;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/services', [ServiceController::class, 'index'])->name('services');
Route::get('/services/{slug}', [ServiceController::class, 'show'])->name('services.show');
Route::middleware(EnsureProductsEnabled::class)->group(function () {
    Route::get('/shop', [ProductController::class, 'index'])->name('shop.index');
    Route::get('/shop/{slug}', [ProductController::class, 'show'])->name('shop.show');
    Route::post('/shop/{slug}/notify', [StockNotificationController::class, 'store'])->name('shop.notify');
});
Route::inertia('/about', 'about')->name('about');
Route::get('/contact', [ContactController::class, 'create'])->name('contact');
Route::post('/contact', [ContactController::class, 'store'])->name('contact.store');
Route::get('/book-appointment', [BookingController::class, 'create'])->name('booking');
Route::post('/book-appointment', [BookingController::class, 'store'])->name('booking.store');
Route::get('/track-service', [TrackServiceController::class, 'index'])->name('trackService');
Route::post('/track-service/lookup', [TrackServiceController::class, 'lookup'])->name('trackService.lookup');
Route::get('/track-service/{jobCardId}/{verification?}', [TrackServiceController::class, 'legacy'])->name('trackService.job');
Route::inertia('/privacy-policy', 'privacy-policy')->name('privacy');
Route::inertia('/terms-and-conditions', 'terms-and-conditions')->name('terms');

Route::middleware('guest:client')->group(function () {
    Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('/register', [RegisteredUserController::class, 'store'])
        ->middleware('throttle:6,1');
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])
        ->middleware('throttle:5,1');
    Route::get('/forgot-password', [PasswordResetLinkController::class, 'create'])->name('password.request');
    Route::post('/forgot-password', [PasswordResetLinkController::class, 'store'])
        ->middleware('throttle:6,1')
        ->name('password.email');
    Route::get('/reset-password/{token}', [NewPasswordController::class, 'create'])->name('password.reset');
    Route::post('/reset-password', [NewPasswordController::class, 'store'])
        ->middleware('throttle:6,1')
        ->name('password.store');
});

Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth:client')
    ->name('logout');

Route::get('/client/estimates/{id}', [ClientEstimateController::class, 'show'])
    ->name('client.estimates.show');

Route::middleware('auth:client')->prefix('client')->name('client.')->group(function () {
    Route::get('/', [ClientDashboardController::class, 'index'])->name('dashboard');
    Route::get('bookings', [ClientBookingController::class, 'index'])->name('bookings.index');
    Route::get('bookings/create', [ClientBookingController::class, 'create'])->name('bookings.create');
    Route::post('bookings', [ClientBookingController::class, 'store'])->name('bookings.store');
    Route::get('bookings/{booking}', [ClientBookingController::class, 'show'])
        ->whereNumber('booking')
        ->name('bookings.show');
    Route::get('vehicles', [ClientVehicleController::class, 'index'])->name('vehicles.index');
    Route::post('vehicles', [ClientVehicleController::class, 'store'])->name('vehicles.store');
    Route::put('vehicles/{vehicle}', [ClientVehicleController::class, 'update'])
        ->whereNumber('vehicle')
        ->name('vehicles.update');
    Route::delete('vehicles/{vehicle}', [ClientVehicleController::class, 'destroy'])
        ->whereNumber('vehicle')
        ->name('vehicles.destroy');
    Route::get('services', [ClientServiceHistoryController::class, 'index'])->name('services.index');
    Route::get('services/{jobCard}', [ClientServiceHistoryController::class, 'show'])
        ->whereNumber('jobCard')
        ->name('services.show');
    Route::post('approvals/{approvalRequest}/approve', [ClientApprovalController::class, 'approve'])
        ->name('approvals.approve');
    Route::post('approvals/{approvalRequest}/reject', [ClientApprovalController::class, 'reject'])
        ->name('approvals.reject');
    Route::get('profile', [ClientProfileController::class, 'edit'])->name('profile.edit');
    Route::put('profile', [ClientProfileController::class, 'update'])->name('profile.update');
    Route::put('profile/password', [ClientProfileController::class, 'updatePassword'])->name('profile.password');
    Route::delete('profile', [ClientProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('login', [AdminAuthController::class, 'showLogin'])->name('login');
    Route::post('login', [AdminAuthController::class, 'login'])
        ->middleware('throttle:5,1')
        ->name('login.store');

    Route::middleware('admin')->group(function () {
        Route::post('logout', [AdminAuthController::class, 'logout'])->name('logout');
        Route::get('/', [AdminDashboardController::class, 'index'])->name('dashboard');
        Route::post('uploads/image', [AdminUploadController::class, 'image'])->name('uploads.image');
        Route::post('uploads/branding', [AdminUploadController::class, 'branding'])->middleware('permission:settings.update')->name('uploads.branding');

        // Products
        Route::get('products', [AdminProductController::class, 'index'])->middleware('permission:products.view')->name('products.index');
        Route::get('products/create', [AdminProductController::class, 'create'])->middleware('permission:products.create')->name('products.create');
        Route::post('products', [AdminProductController::class, 'store'])->middleware('permission:products.create')->name('products.store');
        Route::get('products/{product}', [AdminProductController::class, 'show'])->middleware('permission:products.view')->name('products.show');
        Route::get('products/{product}/edit', [AdminProductController::class, 'edit'])->middleware('permission:products.update')->name('products.edit');
        Route::put('products/{product}', [AdminProductController::class, 'update'])->middleware('permission:products.update')->name('products.update');
        Route::delete('products/{product}', [AdminProductController::class, 'destroy'])->middleware('permission:products.delete')->name('products.destroy');

        // Services
        Route::get('services', [AdminServiceController::class, 'index'])->middleware('permission:services.view')->name('services.index');
        Route::get('services/create', [AdminServiceController::class, 'create'])->middleware('permission:services.create')->name('services.create');
        Route::post('services', [AdminServiceController::class, 'store'])->middleware('permission:services.create')->name('services.store');
        Route::get('services/{service}', [AdminServiceController::class, 'show'])->middleware('permission:services.view')->name('services.show');
        Route::get('services/{service}/edit', [AdminServiceController::class, 'edit'])->middleware('permission:services.update')->name('services.edit');
        Route::put('services/{service}', [AdminServiceController::class, 'update'])->middleware('permission:services.update')->name('services.update');
        Route::delete('services/{service}', [AdminServiceController::class, 'destroy'])->middleware('permission:services.delete')->name('services.destroy');

        // Bookings
        Route::get('bookings', [AdminBookingController::class, 'index'])->middleware('permission:bookings.view')->name('bookings.index');
        Route::get('bookings/create', [AdminBookingController::class, 'create'])->middleware('permission:bookings.create')->name('bookings.create');
        Route::post('bookings', [AdminBookingController::class, 'store'])->middleware('permission:bookings.create')->name('bookings.store');
        Route::get('bookings/{booking}', [AdminBookingController::class, 'show'])->middleware('permission:bookings.view')->name('bookings.show');
        Route::put('bookings/{booking}/status', [AdminBookingController::class, 'updateStatus'])->middleware('permission:bookings.update')->name('bookings.status.update');
        Route::put('bookings/{booking}/confirm', [AdminBookingController::class, 'confirm'])->middleware('permission:bookings.update')->name('bookings.confirm');
        Route::put('bookings/{booking}/cancel', [AdminBookingController::class, 'cancel'])->middleware('permission:bookings.update')->name('bookings.cancel');
        Route::put('bookings/{booking}/notes', [AdminBookingController::class, 'updateNotes'])->middleware('permission:bookings.update')->name('bookings.notes.update');
        Route::delete('bookings/{booking}', [AdminBookingController::class, 'destroy'])->middleware('permission:bookings.delete')->name('bookings.destroy');

        // Contact messages
        Route::get('messages', [AdminContactMessageController::class, 'index'])->middleware('permission:messages.view')->name('messages.index');
        Route::get('messages/{message}/edit', [AdminContactMessageController::class, 'edit'])->middleware('permission:messages.update')->name('messages.edit');
        Route::put('messages/{message}', [AdminContactMessageController::class, 'update'])->middleware('permission:messages.update')->name('messages.update');
        Route::delete('messages/{message}', [AdminContactMessageController::class, 'destroy'])->middleware('permission:messages.delete')->name('messages.destroy');

        // Job cards
        Route::get('job-cards', [AdminJobCardController::class, 'index'])->middleware('permission:job-cards.view')->name('job-cards.index');
        Route::get('job-cards/create', [AdminJobCardController::class, 'create'])->middleware('permission:job-cards.create')->name('job-cards.create');
        Route::post('job-cards', [AdminJobCardController::class, 'store'])->middleware('permission:job-cards.create')->name('job-cards.store');
        Route::get('job-cards/{jobCard}', [AdminJobCardController::class, 'show'])->middleware('permission:job-cards.view')->name('job-cards.show');
        Route::get('job-cards/{jobCard}/receipt', [AdminJobCardController::class, 'receipt'])->middleware('permission:job-cards.view')->name('job-cards.receipt');
        Route::put('job-cards/{jobCard}/discount', [AdminJobCardController::class, 'updateDiscount'])->middleware('permission:job-cards.update')->name('job-cards.discount');
        Route::put('job-cards/{jobCard}/receipt/sync', [AdminJobCardController::class, 'syncReceipt'])->middleware('permission:job-cards.update')->name('job-cards.receipt.sync');
        Route::get('job-cards/{jobCard}/edit', [AdminJobCardController::class, 'edit'])->middleware('permission:job-cards.update')->name('job-cards.edit');
        Route::put('job-cards/{jobCard}', [AdminJobCardController::class, 'update'])->middleware('permission:job-cards.update')->name('job-cards.update');
        Route::put('job-cards/{jobCard}/status', [AdminJobCardController::class, 'updateStatus'])->middleware('permission:job-cards.update')->name('job-cards.status.update');
        Route::delete('job-cards/{jobCard}', [AdminJobCardController::class, 'destroy'])->middleware('permission:job-cards.delete')->name('job-cards.destroy');
        Route::post('job-cards/{jobCard}/approval-requests', [AdminJobCardApprovalController::class, 'store'])
            ->middleware('permission:job-cards.update')
            ->name('job-cards.approval-requests.store');
        Route::post('approval-requests/{approvalRequest}/cancel', [AdminJobCardApprovalController::class, 'cancel'])
            ->middleware('permission:job-cards.update')
            ->name('approval-requests.cancel');
        Route::post('approval-requests/{approvalRequest}/approve', [AdminJobCardApprovalController::class, 'approveByPhone'])
            ->middleware('permission:job-cards.update')
            ->name('approval-requests.approve');

        // Catalog setup (categories & brands)
        Route::get('taxonomy', [AdminTaxonomyController::class, 'index'])->middleware('permission:taxonomy.view')->name('taxonomy');
        Route::post('categories', [AdminCategoryController::class, 'store'])->middleware('permission:taxonomy.create')->name('categories.store');
        Route::put('categories/{category}', [AdminCategoryController::class, 'update'])->middleware('permission:taxonomy.update')->name('categories.update');
        Route::delete('categories/{category}', [AdminCategoryController::class, 'destroy'])->middleware('permission:taxonomy.delete')->name('categories.destroy');
        Route::post('brands', [AdminBrandController::class, 'store'])->middleware('permission:taxonomy.create')->name('brands.store');
        Route::put('brands/{brand}', [AdminBrandController::class, 'update'])->middleware('permission:taxonomy.update')->name('brands.update');
        Route::delete('brands/{brand}', [AdminBrandController::class, 'destroy'])->middleware('permission:taxonomy.delete')->name('brands.destroy');

        // Users
        Route::get('users', [AdminUserController::class, 'index'])->middleware('permission:users.view')->name('users.index');
        Route::get('users/create', [AdminUserController::class, 'create'])->middleware('permission:users.create')->name('users.create');
        Route::post('users', [AdminUserController::class, 'store'])->middleware('permission:users.create')->name('users.store');
        Route::get('users/{user}/edit', [AdminUserController::class, 'edit'])->middleware('permission:users.update')->name('users.edit');
        Route::put('users/{user}', [AdminUserController::class, 'update'])->middleware('permission:users.update')->name('users.update');
        Route::delete('users/{user}', [AdminUserController::class, 'destroy'])->middleware('permission:users.delete')->name('users.destroy');

        // Clients
        Route::get('clients', [AdminClientController::class, 'index'])->middleware('permission:users.view')->name('clients.index');
        Route::get('clients/{client}', [AdminClientController::class, 'show'])->middleware('permission:users.view')->name('clients.show');
        Route::get('clients/{client}/bookings', [AdminClientController::class, 'bookings'])->middleware('permission:users.view')->name('clients.bookings.index');
        Route::get('clients/{client}/vehicles', [AdminClientController::class, 'vehicles'])->middleware('permission:users.view')->name('clients.vehicles.index');
        Route::get('clients/{client}/vehicles/{vehicle}', [AdminClientController::class,
            'vehicleHistory'])->middleware('permission:users.view')->name('clients.vehicles.show');
        Route::get('clients/{client}/orders', [AdminClientController::class, 'orders'])->middleware('permission:users.view')->name('clients.orders.index');
        Route::get('clients/{client}/edit', [AdminClientController::class, 'edit'])->middleware('permission:users.update')->name('clients.edit');
        Route::put('clients/{client}', [AdminClientController::class, 'update'])->middleware('permission:users.update')->name('clients.update');
        Route::delete('clients/{client}', [AdminClientController::class, 'destroy'])->middleware('permission:users.delete')->name('clients.destroy');

        // Contact details
        Route::get('contact', [AdminContactSettingsController::class, 'edit'])->middleware('permission:settings.view')->name('contact.edit');
        Route::put('contact', [AdminContactSettingsController::class, 'update'])->middleware('permission:settings.update')->name('contact.update');

        // Site settings
        Route::get('settings', [AdminSettingsController::class, 'edit'])->middleware('permission:settings.view')->name('settings.edit');
        Route::put('settings', [AdminSettingsController::class, 'update'])->middleware('permission:settings.update')->name('settings.update');
        Route::put('settings/branding', [AdminSettingsController::class, 'updateBranding'])->middleware('permission:settings.update')->name('settings.branding');
        Route::put('settings/products', [AdminSettingsController::class, 'updateProducts'])->middleware('permission:settings.update')->name('settings.products');

        // Page settings
        Route::get('page-settings/contact', [AdminPageSettingsController::class, 'editContact'])->middleware('permission:settings.view')->name('page-settings.contact.edit');
        Route::put('page-settings/contact', [AdminPageSettingsController::class, 'updateContact'])->middleware('permission:settings.update')->name('page-settings.contact.update');
        Route::get('page-settings/service-detail', [AdminPageSettingsController::class, 'editServiceDetail'])->middleware('permission:settings.view')->name('page-settings.service-detail.edit');
        Route::put('page-settings/service-detail', [AdminPageSettingsController::class, 'updateServiceDetail'])->middleware('permission:settings.update')->name('page-settings.service-detail.update');
        Route::get('page-settings/product-detail', [AdminPageSettingsController::class, 'editProductDetail'])->middleware('permission:settings.view')->name('page-settings.product-detail.edit');
        Route::put('page-settings/product-detail', [AdminPageSettingsController::class, 'updateProductDetail'])->middleware('permission:settings.update')->name('page-settings.product-detail.update');

        // Roles & permissions
        Route::get('roles', [AdminRoleController::class, 'index'])->middleware('permission:roles.view')->name('roles.index');
        Route::get('roles/create', [AdminRoleController::class, 'create'])->middleware('permission:roles.create')->name('roles.create');
        Route::post('roles', [AdminRoleController::class, 'store'])->middleware('permission:roles.create')->name('roles.store');
        Route::get('roles/{role}/edit', [AdminRoleController::class, 'edit'])->middleware('permission:roles.update')->name('roles.edit');
        Route::put('roles/{role}', [AdminRoleController::class, 'update'])->middleware('permission:roles.update')->name('roles.update');
        Route::delete('roles/{role}', [AdminRoleController::class, 'destroy'])->middleware('permission:roles.delete')->name('roles.destroy');
    });
});
