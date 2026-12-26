<!DOCTYPE html>
@php
    $locale = in_array($page['props']['locale'] ?? null, ['bn', 'en'], true)
        ? $page['props']['locale']
        : 'bn';
    $branding = $page['props']['branding'] ?? [];
    $favicon = $branding['favicon'] ?? null;
@endphp
<html lang="{{ $locale }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#0e1013">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        @if ($favicon)
            <link rel="icon" href="{{ $favicon }}" data-inertia="site-favicon">
            <link rel="apple-touch-icon" href="{{ $favicon }}" data-inertia="site-apple-touch-icon">
        @else
            <link rel="icon" href="/favicon.ico" sizes="any" data-inertia="site-favicon">
            <link rel="icon" href="/favicon.svg" type="image/svg+xml" data-inertia="site-favicon-svg">
            <link rel="apple-touch-icon" href="/apple-touch-icon.png" data-inertia="site-apple-touch-icon">
        @endif

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link
            href="https://fonts.googleapis.com/css2?family=Electrolize&family=Hind+Siliguri:wght@300;400;500;600;700&display=swap"
            rel="stylesheet"
        >

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ $page['props']['name'] ?? config('app.name', 'Carvice') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
