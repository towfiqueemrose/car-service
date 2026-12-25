<?php

namespace App\Http\Controllers;

use App\Models\JobCard;
use Inertia\Inertia;
use Inertia\Response;

class ClientEstimateController extends Controller
{
    public function show(string $id): Response
    {
        $job = JobCard::query()->where('estimate_id', $id)->first();

        return Inertia::render('client/estimate', [
            'estimateId' => $id,
            'available' => $job !== null,
        ]);
    }
}
