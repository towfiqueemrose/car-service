<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\JobCard;
use App\Models\JobCardChangeRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServiceHistoryController extends Controller
{
    public function index(Request $request): Response
    {
        $actor = $request->user('client') ?? $request->user();
        $jobs = $actor
            ->jobCards()
            ->with(['booking.service', 'booking.serviceItems', 'services'])
            ->orderByDesc('job_cards.updated_at')
            ->orderByDesc('job_cards.id')
            ->paginate(8)
            ->withQueryString()
            ->through(fn (JobCard $jobCard): array => $jobCard->toClientSummary());

        return Inertia::render('client/services/index', [
            'jobs' => $jobs,
        ]);
    }

    public function show(Request $request, int $jobCard): Response
    {
        $actor = $request->user('client') ?? $request->user();
        $record = $actor
            ->jobCards()
            ->with(['booking.service', 'booking.serviceItems', 'services', 'changeRequests.items'])
            ->findOrFail($jobCard);

        $record->changeRequests->each(
            fn (JobCardChangeRequest $approval): JobCardChangeRequest => $approval->setRelation('jobCard', $record),
        );

        $requests = $record->changeRequests->sortByDesc('id')->values();
        $pendingApproval = $requests->first(
            fn (JobCardChangeRequest $approval): bool => $approval->isPending(),
        );
        $approvalHistory = $requests
            ->reject(fn (JobCardChangeRequest $approval): bool => $approval->isPending())
            ->take(5)
            ->map(fn (JobCardChangeRequest $approval): array => $approval->toClientArray())
            ->values()
            ->all();

        return Inertia::render('client/services/show', [
            'job' => $record->toClientArray(),
            'pendingApproval' => $pendingApproval?->toClientArray(),
            'approvalHistory' => $approvalHistory,
        ]);
    }
}
