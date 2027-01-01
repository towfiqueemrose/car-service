<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UploadController extends Controller
{
    public function image(Request $request): JsonResponse
    {
        $user = $request->user();

        $allowed = $user !== null && collect([
            'products.create',
            'products.update',
            'services.create',
            'services.update',
        ])->contains(fn (string $permission): bool => $user->hasPermission($permission));

        abort_unless($allowed, 403, 'You do not have permission to upload images.');

        $data = $request->validate([
            'image' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,gif,svg,ico,avif', 'max:4096'],
            'folder' => ['nullable', 'string', Rule::in(['products', 'services'])],
        ]);

        $folder = $data['folder'] ?? 'products';
        $path = $request->file('image')->store('images/'.$folder, 'uploads');

        abort_if($path === false, 500, 'Unable to store the uploaded image.');

        return response()->json([
            'url' => '/uploads/'.$path,
        ]);
    }

    public function branding(Request $request): JsonResponse
    {
        $user = $request->user();

        abort_unless(
            $user !== null && $user->hasPermission('settings.update'),
            403,
            'You do not have permission to upload branding files.',
        );

        $data = $request->validate([
            'image' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,gif,svg,ico,avif', 'max:4096'],
        ]);

        $path = $request->file('image')->store('images/branding', 'uploads');

        abort_if($path === false, 500, 'Unable to store the uploaded file.');

        return response()->json([
            'url' => '/uploads/'.$path,
        ]);
    }
}
