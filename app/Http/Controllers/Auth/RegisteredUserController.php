<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use App\Support\BdPhone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('register');
    }

    public function store(RegisterRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $user = User::query()->create([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => BdPhone::normalize($data['phone']),
            'password' => $data['password'],
            'is_admin' => false,
            'terms_accepted_at' => now(),
        ]);

        Auth::login($user);

        $request->session()->regenerate();

        return redirect()->intended(route('client.dashboard'));
    }
}
