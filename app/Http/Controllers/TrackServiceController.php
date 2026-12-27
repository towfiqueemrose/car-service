<?php

namespace App\Http\Controllers;

use App\Models\JobCard;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrackServiceController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        if (! $request->query->has('jc') && $request->filled('job')) {
            $legacyJob = strtoupper(preg_replace('/\s+/', '', trim((string) $request->query('job'))) ?? '');

            if (preg_match('/^JC-\d{4}-\d{4}$/', $legacyJob) === 1) {
                return redirect()->route('trackService', ['jc' => $legacyJob]);
            }
        }

        $jobCardId = strtoupper(preg_replace('/\s+/', '', trim((string) $request->query('jc', ''))) ?? '');

        if ($jobCardId === '') {
            return Inertia::render('track-service');
        }

        abort_if(preg_match('/^JC-\d{4}-\d{4}$/', $jobCardId) !== 1, 404);

        $job = JobCard::query()->where('job_card_id', $jobCardId)->first();

        abort_if($job === null, 404);

        $verification = trim((string) $request->query('c', ''));

        if ($verification === '') {
            return Inertia::render('track-service', [
                'initialJobCardId' => $jobCardId,
            ]);
        }

        abort_if(! $job->matchesVerification($verification), 404);

        return Inertia::render('track-service-job', [
            'jobCardId' => $jobCardId,
            'verification' => $verification,
            'job' => $job->toPublicArray(),
        ]);
    }

    public function legacy(string $jobCardId, ?string $verification = null): RedirectResponse
    {
        $query = [
            'jc' => strtoupper(preg_replace('/\s+/', '', trim($jobCardId)) ?? ''),
        ];

        if ($verification !== null && trim($verification) !== '') {
            $query['c'] = trim($verification);
        }

        return redirect()->route('trackService', $query);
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
