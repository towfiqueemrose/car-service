<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\JobCard;
use App\Models\JobCardChangeRequest;
use App\Models\User;
use App\Support\JobCardApproval;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ApprovalController extends Controller
{
    public function approve(Request $request, JobCardChangeRequest $approvalRequest): RedirectResponse
    {
        $user = $this->actor($request);
        $this->authorizeOwnership($approvalRequest, $user);

        JobCardApproval::approve(
            $approvalRequest,
            $user,
            JobCardChangeRequest::DECIDED_VIA_CLIENT,
        );

        return redirect()
            ->route('client.services.show', $approvalRequest->job_card_id)
            ->with('status', 'approval-approved');
    }

    public function reject(Request $request, JobCardChangeRequest $approvalRequest): RedirectResponse
    {
        $user = $this->actor($request);
        $this->authorizeOwnership($approvalRequest, $user);

        $data = $request->validate([
            'reason' => ['nullable', 'string', 'max:1000'],
        ]);

        JobCardApproval::reject(
            $approvalRequest,
            $user,
            $data['reason'] ?? null,
            JobCardChangeRequest::DECIDED_VIA_CLIENT,
        );

        return redirect()
            ->route('client.services.show', $approvalRequest->job_card_id)
            ->with('status', 'approval-rejected');
    }

    private function actor(Request $request): User
    {
        $user = $request->user();

        if ($user === null) {
            abort(403);
        }

        return $user;
    }

    private function authorizeOwnership(JobCardChangeRequest $approvalRequest, User $user): void
    {
        $ownsJobCard = JobCard::query()
            ->whereKey($approvalRequest->job_card_id)
            ->whereHas('booking', fn ($query) => $query->where('user_id', $user->id))
            ->exists();

        abort_unless($ownsJobCard, 404);
    }
}
