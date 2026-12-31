<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\JobCard;
use App\Models\JobCardChangeRequest;
use App\Models\User;
use App\Support\JobCardApproval;
use App\Support\Localized;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class JobCardApprovalController extends Controller
{
    public function store(Request $request, JobCard $jobCard): RedirectResponse
    {
        $data = $request->validate([
            'note' => ['nullable', 'string', 'max:1000'],
            'items' => ['required', 'array', 'min:1', 'max:10'],
            'items.*.serviceId' => ['nullable', 'integer', Rule::exists('services', 'id')->where('is_active', true)],
            'items.*.name' => ['required', 'array', Localized::atLeastOne('Enter the task name in Bangla or English.')],
            'items.*.name.bn' => ['nullable', 'string', 'max:255'],
            'items.*.name.en' => ['nullable', 'string', 'max:255'],
            'items.*.price' => ['required', 'integer', 'min:0', 'max:10000000'],
        ]);

        JobCardApproval::create($jobCard, $data, $this->actor($request));

        return redirect()
            ->route('admin.job-cards.show', $jobCard)
            ->with('success', 'Approval request sent to the client.');
    }

    public function cancel(Request $request, JobCardChangeRequest $approvalRequest): RedirectResponse
    {
        $jobCardId = $approvalRequest->job_card_id;

        JobCardApproval::cancel($approvalRequest, $this->actor($request));

        return redirect()
            ->route('admin.job-cards.show', $jobCardId)
            ->with('success', 'Approval request cancelled.');
    }

    public function approveByPhone(Request $request, JobCardChangeRequest $approvalRequest): RedirectResponse
    {
        $jobCardId = $approvalRequest->job_card_id;

        JobCardApproval::approve(
            $approvalRequest,
            $this->actor($request),
            JobCardChangeRequest::DECIDED_VIA_STAFF,
        );

        return redirect()
            ->route('admin.job-cards.show', $jobCardId)
            ->with('success', 'Phone approval recorded and the work was added to the job card.');
    }

    private function actor(Request $request): User
    {
        $user = $request->user();

        if ($user === null) {
            abort(403);
        }

        return $user;
    }
}
