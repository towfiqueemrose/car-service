<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Client;
use App\Models\JobCard;
use App\Models\JobCardChangeRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $actor = $request->user('client') ?? $request->user();
        $bookingsQuery = $actor->bookings();
        $jobsQuery = $actor->jobCards();
        // service lines are loaded for booking and job card summaries
        $today = now()->toDateString();

        $stats = [
            'totalBookings' => (clone $bookingsQuery)->count(),
            'upcomingBookings' => (clone $bookingsQuery)
                ->whereDate('preferred_date', '>=', $today)
                ->whereNotIn('status', ['cancelled', 'completed'])
                ->count(),
            'activeServices' => (clone $jobsQuery)
                ->where('job_cards.status', '!=', 'delivered')
                ->count(),
            'completedServices' => (clone $jobsQuery)
                ->where('job_cards.status', 'delivered')
                ->count(),
        ];

        $upcomingBooking = (clone $bookingsQuery)
            ->with(['service', 'serviceItems', 'jobCard'])
            ->whereDate('preferred_date', '>=', $today)
            ->whereNotIn('status', ['cancelled', 'completed'])
            ->orderBy('preferred_date')
            ->orderBy('id')
            ->first();

        $activeJob = (clone $jobsQuery)
            ->with(['booking.service', 'booking.serviceItems', 'services'])
            ->where('job_cards.status', '!=', 'delivered')
            ->orderByDesc('job_cards.status_updated_at')
            ->orderByDesc('job_cards.id')
            ->first();

        $recentJobs = (clone $jobsQuery)
            ->with(['booking.service', 'booking.serviceItems', 'services'])
            ->orderByDesc('job_cards.updated_at')
            ->orderByDesc('job_cards.id')
            ->limit(4)
            ->get()
            ->map(fn (JobCard $jobCard): array => $jobCard->toClientSummary())
            ->all();

        $latestBooking = (clone $bookingsQuery)
            ->with(['service', 'serviceItems'])
            ->latest('id')
            ->first();

        $pendingApprovals = JobCardChangeRequest::query()
            ->where('status', JobCardChangeRequest::STATUS_PENDING)
            ->whereHas('jobCard.booking', function ($query) use ($actor) {
                if ($actor instanceof Client) {
                    $query->where('client_id', $actor->id);
                } else {
                    $query->where('user_id', $actor->id);
                }
            })
            ->with(['items', 'jobCard.booking.service', 'jobCard.booking.serviceItems'])
            ->latest('id')
            ->get()
            ->map(fn (JobCardChangeRequest $approval): array => $approval->toClientSummary())
            ->values()
            ->all();

        return Inertia::render('client/dashboard', [
            'stats' => $stats,
            'upcomingBooking' => $upcomingBooking instanceof Booking
                ? $upcomingBooking->toClientArray()
                : null,
            'activeJob' => $activeJob instanceof JobCard
                ? $activeJob->toClientSummary()
                : null,
            'recentJobs' => $recentJobs,
            'rebook' => $latestBooking instanceof Booking
                ? $latestBooking->toClientSummary()
                : null,
            'pendingApprovals' => $pendingApprovals,
        ]);
    }
}
