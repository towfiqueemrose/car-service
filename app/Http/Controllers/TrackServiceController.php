<?php

namespace App\Http\Controllers;

use App\Models\JobCard;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrackServiceController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('track-service');
    }

    public function lookup(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'job_card_id' => ['required', 'string', 'max:40'],
            'verification' => ['required', 'string', 'max:100'],
        ]);

        $jobCardId = strtoupper(preg_replace('/\s+/', '', trim($validated['job_card_id'])) ?? '');

        $job = JobCard::query()->where('job_card_id', $jobCardId)->first();

        if ($job === null || ! $job->matchesVerification($validated['verification'])) {
            return response()->json(['ok' => false, 'reason' => 'not_found']);
        }

        return response()->json([
            'ok' => true,
            'job' => $job->toPublicArray(),
        ]);
    }
}
