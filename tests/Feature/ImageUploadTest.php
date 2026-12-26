<?php

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
    Storage::fake('uploads');
});

function uploadAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

test('an authorized admin can upload a product image', function () {
    $response = $this->actingAs(uploadAdmin())
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->image('part.png', 600, 400),
            'folder' => 'products',
        ])
        ->assertOk()
        ->assertJsonStructure(['url']);

    $url = $response->json('url');

    expect($url)->toStartWith('/uploads/images/products/')
        ->and($url)->toEndWith('.png');

    Storage::disk('uploads')->assertExists(str_replace('/uploads/', '', $url));
});

test('a service banner can be uploaded to the services folder', function () {
    $response = $this->actingAs(uploadAdmin())
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->image('banner.jpg', 1200, 600),
            'folder' => 'services',
        ])
        ->assertOk();

    expect($response->json('url'))->toStartWith('/uploads/images/services/');
    Storage::disk('uploads')->assertExists(str_replace('/uploads/', '', $response->json('url')));
});

test('uploads reject non-image files and oversized images', function () {
    $this->actingAs(uploadAdmin())
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->create('notes.txt', 10, 'text/plain'),
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['image']);

    $this->actingAs(uploadAdmin())
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->image('huge.jpg')->size(5000),
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['image']);
});

test('staff without catalog write permission cannot upload images', function () {
    $supportRole = Role::query()->where('slug', 'support')->firstOrFail();
    $staff = User::factory()->create();
    $staff->roles()->attach($supportRole->id);

    $this->actingAs($staff)
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->image('part.png', 100, 100),
        ])
        ->assertForbidden();

    $this->actingAs(uploadAdmin())
        ->postJson('/admin/uploads/image', [
            'image' => UploadedFile::fake()->image('part.png', 100, 100),
            'folder' => 'invalid-folder',
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['folder']);
});

test('guests cannot upload images', function () {
    $this->postJson('/admin/uploads/image', [
        'image' => UploadedFile::fake()->image('part.png', 100, 100),
    ])->assertUnauthorized();
});
