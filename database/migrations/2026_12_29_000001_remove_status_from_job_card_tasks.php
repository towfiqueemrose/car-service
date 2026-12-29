<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('job_cards')
            ->select(['id', 'tasks'])
            ->orderBy('id')
            ->chunkById(100, function ($jobCards): void {
                foreach ($jobCards as $jobCard) {
                    $tasks = json_decode((string) $jobCard->tasks, true);

                    if (! is_array($tasks)) {
                        continue;
                    }

                    $tasks = array_map(function (mixed $task): mixed {
                        if (! is_array($task)) {
                            return $task;
                        }

                        unset($task['status']);

                        return $task;
                    }, $tasks);

                    DB::table('job_cards')
                        ->where('id', $jobCard->id)
                        ->update(['tasks' => json_encode($tasks)]);
                }
            });
    }

    public function down(): void
    {
        // Task status data was removed and cannot be restored.
    }
};
