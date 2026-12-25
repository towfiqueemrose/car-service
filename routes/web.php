<?php

use App\Http\Controllers\BookingController;
use App\Http\Controllers\ServiceController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'home')->name('home');
Route::inertia('/services', 'services')->name('services');
Route::get('/services/{slug}', [ServiceController::class, 'show'])->name('services.show');
Route::inertia('/about', 'about')->name('about');
Route::inertia('/contact', 'contact')->name('contact');
Route::get('/book-appointment', [BookingController::class, 'create'])->name('booking');
Route::inertia('/track-service', 'track-service')->name('trackService');
Route::inertia('/login', 'login')->name('login');
Route::get('/client/estimates/{id}', fn (string $id) => Inertia::render('client/estimate', ['estimateId' => $id]))
    ->name('client.estimates.show');
