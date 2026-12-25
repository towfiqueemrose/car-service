<?php

namespace Database\Seeders;

use App\Models\JobCard;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class JobCardSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();
        $at = fn (float $hours): string => $now->copy()->addHours($hours)->toIso8601String();
        $loc = fn (string $bn, string $en): array => ['bn' => $bn, 'en' => $en];

        $advisors = [
            'nusrat' => [
                'name' => $loc('নুসরাত জাহান', 'Nusrat Jahan'),
                'role' => $loc('সার্ভিস ম্যানেজার', 'Service Manager'),
                'phone' => '+8801712345678',
            ],
            'kamrul' => [
                'name' => $loc('মো. কামরুল ইসলাম', 'Md. Kamrul Islam'),
                'role' => $loc('হেড মেকানিক', 'Head Mechanic'),
                'phone' => '+8801712345678',
            ],
            'tanvir' => [
                'name' => $loc('তানভীর আহমেদ', 'Tanvir Ahmed'),
                'role' => $loc('ডায়াগনস্টিকস লিড', 'Diagnostics Lead'),
                'phone' => '+8801712345678',
            ],
        ];

        $jobs = [
            [
                'job_card_id' => 'JC-2026-1042',
                'customer_name' => 'Rafi Ahmed',
                'phone' => '01745850755',
                'registration' => 'DHAKA METRO-GA-11-2345',
                'vehicle_brand' => 'Toyota',
                'vehicle_model' => 'Corolla 2018',
                'vehicle_year' => 2018,
                'status' => 'waiting_approval',
                'timestamps' => [
                    'checked_in' => $at(-3.1),
                    'inspection' => $at(-2.6),
                    'waiting_approval' => $at(-1.7),
                ],
                'check_in_at' => $at(-3.1),
                'eta' => $at(2.4),
                'status_updated_at' => $at(-1.7),
                'advisor' => $advisors['nusrat'],
                'estimate_id' => 'EST-8841',
                'tasks' => [
                    ['id' => 'oil-change', 'name' => $loc('ইঞ্জিন অয়েল ও ফিল্টার চেঞ্জ', 'Engine Oil Change'), 'status' => 'done'],
                    ['id' => 'brake-pads', 'name' => $loc('ব্রেক প্যাড রিপ্লেসমেন্ট', 'Brake Pad Replacement'), 'status' => 'in_progress'],
                    ['id' => 'ac-gas', 'name' => $loc('এসি গ্যাস রিফিল', 'AC Gas Refill'), 'status' => 'pending'],
                    ['id' => 'suspension-check', 'name' => $loc('সামনের সাসপেনশন চেক', 'Front Suspension Check'), 'status' => 'pending'],
                ],
            ],
            [
                'job_card_id' => 'JC-2026-1037',
                'customer_name' => 'Nabila Karim',
                'phone' => '01812345678',
                'registration' => 'DHAKA METRO-GA-45-6789',
                'vehicle_brand' => 'Honda',
                'vehicle_model' => 'Civic 2019',
                'vehicle_year' => 2019,
                'status' => 'work_in_progress',
                'timestamps' => [
                    'checked_in' => $at(-4.2),
                    'inspection' => $at(-3.8),
                    'waiting_approval' => $at(-3.1),
                    'work_in_progress' => $at(-2.2),
                ],
                'check_in_at' => $at(-4.2),
                'eta' => $at(3.2),
                'status_updated_at' => $at(-1.4),
                'advisor' => $advisors['kamrul'],
                'estimate_id' => null,
                'tasks' => [
                    ['id' => 'oil-change', 'name' => $loc('ইঞ্জিন অয়েল ও ফিল্টার চেঞ্জ', 'Engine Oil Change'), 'status' => 'done'],
                    ['id' => 'brake-pads', 'name' => $loc('ব্রেক প্যাড রিপ্লেসমেন্ট', 'Brake Pad Replacement'), 'status' => 'in_progress'],
                    ['id' => 'ac-gas', 'name' => $loc('এসি গ্যাস রিফিল', 'AC Gas Refill'), 'status' => 'pending'],
                ],
            ],
            [
                'job_card_id' => 'JC-2026-1029',
                'customer_name' => 'Sabbir Hossain',
                'phone' => '01912345678',
                'registration' => 'DHAKA METRO-HA-22-4410',
                'vehicle_brand' => 'Nissan',
                'vehicle_model' => 'X-Trail 2016',
                'vehicle_year' => 2016,
                'status' => 'ready_for_delivery',
                'timestamps' => [
                    'checked_in' => $at(-7.4),
                    'inspection' => $at(-7),
                    'waiting_approval' => $at(-6.4),
                    'work_in_progress' => $at(-5.6),
                    'washing_qc' => $at(-1.6),
                    'ready_for_delivery' => $at(-0.7),
                ],
                'check_in_at' => $at(-7.4),
                'eta' => $at(1.2),
                'status_updated_at' => $at(-0.7),
                'advisor' => $advisors['tanvir'],
                'estimate_id' => null,
                'tasks' => [
                    ['id' => 'brake-pads', 'name' => $loc('ব্রেক প্যাড রিপ্লেসমেন্ট', 'Brake Pad Replacement'), 'status' => 'done'],
                    ['id' => 'wheel-balance', 'name' => $loc('হুইল অ্যালাইনমেন্ট ও ব্যালান্সিং', 'Wheel Alignment & Balancing'), 'status' => 'done'],
                    ['id' => 'wash-detail', 'name' => $loc('ফুল ওয়াশ ও ইন্টেরিয়র ক্লিন', 'Full Wash & Interior Clean'), 'status' => 'done'],
                ],
            ],
            [
                'job_card_id' => 'JC-2026-1015',
                'customer_name' => 'Farhana Akter',
                'phone' => '01612345678',
                'registration' => 'DHAKA METRO-LA-33-5521',
                'vehicle_brand' => 'Toyota',
                'vehicle_model' => 'Axio 2017',
                'vehicle_year' => 2017,
                'status' => 'delivered',
                'timestamps' => [
                    'checked_in' => $at(-27.5),
                    'inspection' => $at(-27.1),
                    'waiting_approval' => $at(-26.5),
                    'work_in_progress' => $at(-25.8),
                    'washing_qc' => $at(-23.1),
                    'ready_for_delivery' => $at(-22.7),
                    'delivered' => $at(-22.2),
                ],
                'check_in_at' => $at(-27.5),
                'eta' => $at(-22.2),
                'status_updated_at' => $at(-22.2),
                'advisor' => $advisors['nusrat'],
                'estimate_id' => null,
                'tasks' => [
                    ['id' => 'diagnostics', 'name' => $loc('ইঞ্জিন ডায়াগনস্টিকস', 'Engine Diagnostics'), 'status' => 'done'],
                    ['id' => 'oil-change', 'name' => $loc('ইঞ্জিন অয়েল ও ফিল্টার চেঞ্জ', 'Engine Oil Change'), 'status' => 'done'],
                    ['id' => 'wash-detail', 'name' => $loc('ফুল ওয়াশ ও ইন্টেরিয়র ক্লিন', 'Full Wash & Interior Clean'), 'status' => 'done'],
                ],
            ],
        ];

        foreach ($jobs as $job) {
            $advisor = $job['advisor'];
            unset($job['advisor']);

            $stageTimestamps = $job['timestamps'];
            unset($job['timestamps']);

            JobCard::query()->updateOrCreate(
                ['job_card_id' => $job['job_card_id']],
                [
                    ...$job,
                    'stage_timestamps' => $stageTimestamps,
                    'advisor_name' => $advisor['name'],
                    'advisor_role' => $advisor['role'],
                    'advisor_phone' => $advisor['phone'],
                ],
            );
        }
    }
}
