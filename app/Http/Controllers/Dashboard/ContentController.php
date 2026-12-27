<?php

namespace App\Http\Controllers\Dashboard;

use App\Models\User;
use App\Models\VideoJob;
use App\Services\Production;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ContentController extends DashboardController
{
    private const DRIVE = '/^https:\/\/(drive|docs)\.google\.com\/\S+$/';

    private const ROUNDS = ['Original work (first time)', '1st correction', '2nd correction', '3rd correction'];

    private const POSITION_NAMES = ['ed' => 'Editor', 'cam' => 'Cinematographer', 'sw' => 'Script writer'];

    private const UPLOAD_STAGE = ['sw' => 1, 'cam' => 2, 'ed' => 3];

    public function __construct(private Production $production) {}

    /** "Got it". On a new card this also starts the promoter stage and its clock. */
    public function accept(VideoJob $job): JsonResponse
    {
        DB::transaction(function () use ($job) {
            $job = VideoJob::lockForUpdate()->findOrFail($job->id);
            $this->guardOpen($job);
            abort_if($job->stage >= VideoJob::DELIVERED, 422, 'This video has already been delivered');
            $user = $this->user();
            $stage = $job->currentStage();

            if ($stage === null) {
                $position = VideoJob::STAGE_POSITIONS[$job->stage];
                $this->guardPosition($position);
                $stage = $this->production->startStage($job, $job->stage, now());
                if ($user->hasPosition($position)) {
                    $stage->update(['member_id' => $user->id]);
                }
            } else {
                $this->guardOwner($stage->member_id);
            }
            $stage->update(['accepted_at' => $stage->accepted_at ?? now()]);
        });

        return $this->state(['content']);
    }

    /** Hand in the current stage from the card itself. */
    public function submit(Request $request, VideoJob $job): JsonResponse
    {
        $link = trim($request->validate(['link' => 'required|string|max:500'])['link']);

        $message = DB::transaction(function () use ($job, $link) {
            $job = VideoJob::lockForUpdate()->findOrFail($job->id);
            if ($correction = $job->openCorrection()) {
                $this->guardOwner($correction->member_id);
                $this->guardDrive($link);
                $correction->update(['fixed_at' => now(), 'link' => $link]);
                $this->log('Correction submitted: '.$job->title);

                return 'Correction submitted, it can be sent to the client again';
            }

            $this->guardOpen($job);
            $stage = $job->currentStage();
            $stage ? $this->guardOwner($stage->member_id) : $this->guardPosition(VideoJob::STAGE_POSITIONS[$job->stage] ?? '');
            if ($job->stage > 0) {
                $this->guardDrive($link);
            }
            $user = $this->user();

            return $this->finishStage($job, $link, $stage === null && $user->hasPosition('cam') ? $user->id : null);
        });

        return $this->state(['content', 'disc', 'sales'], ['message' => $message]);
    }

    /** The upload form: the member picks the video and which round this is. */
    public function upload(Request $request): JsonResponse
    {
        $data = $request->validate([
            'job' => 'required|integer',
            'position' => 'required|in:ed,cam,sw',
            'member' => 'nullable|integer',
            'category' => 'required|integer|between:0,4',
            'title' => 'nullable|string|max:200',
            'link' => 'required|string|max:500',
            'round' => 'required|integer|between:0,3',
            'day' => 'nullable|date_format:Y-m-d|before_or_equal:today',
        ]);
        $link = trim($data['link']);
        $this->guardDrive($link);
        $user = $this->user();
        $member = $user->seesOnlyOwn() ? $user : User::active()->where('department', 'content')->find($data['member'] ?? 0);
        abort_unless($member?->hasPosition($data['position']) ?? false, 422, 'Select who worked in this position');
        $at = empty($data['day']) || $data['day'] === today()->toDateString() ? now() : Carbon::parse($data['day'])->setTime(17, 0);

        $message = DB::transaction(function () use ($data, $link, $member, $at) {
            $job = VideoJob::lockForUpdate()->findOrFail($data['job']);
            $message = (int) $data['round'] > 0
                ? $this->recordRound($job, $data['position'], (int) $data['round'], $member, $link, $at)
                : $this->recordOriginal($job, $data['position'], $member, $link, $at);

            $job->update(['category' => $data['category']]
                + ($data['position'] === 'ed' && ! empty($data['title']) ? ['title' => $data['title']] : []));
            $this->log(self::POSITION_NAMES[$data['position']].' submitted: '.$job->title.' · '.$member->name);

            return $message;
        });

        return $this->state(['content', 'disc', 'sales'], ['message' => $message]);
    }

    private function recordOriginal(VideoJob $job, string $position, User $member, string $link, Carbon $at): string
    {
        $this->guardOpen($job);
        abort_if($job->stage >= VideoJob::DELIVERED, 422, 'This video has already been delivered. For a correction, choose a round');
        abort_unless($job->stage === self::UPLOAD_STAGE[$position], 422, 'This video is no longer at this stage, refresh the list');

        return $this->finishStage($job, $link, $member->id, $at);
    }

    private function recordRound(VideoJob $job, string $position, int $round, User $member, string $link, Carbon $at): string
    {
        $open = $position === 'ed' ? $job->openCorrection() : null;
        if ($open) {
            $open->update(['fixed_at' => max($at, $open->requested_at), 'link' => $link, 'round' => $round]);
        } else {
            $job->corrections()->create([
                'member_id' => $member->id, 'note' => self::POSITION_NAMES[$position].' · '.self::ROUNDS[$round],
                'round' => $round, 'requested_at' => $at, 'fixed_at' => $at, 'link' => $link,
            ]);
        }

        return self::ROUNDS[$round].' submitted, not counted in KPI';
    }

    public function correction(Request $request, VideoJob $job): JsonResponse
    {
        $this->manage();
        $request->validate(['note' => 'nullable|string|max:500']);
        abort_unless($job->stage === VideoJob::DELIVERED && $job->openCorrection() === null, 422,
            'Corrections can only be added to delivered videos, one at a time');
        $job->corrections()->create([
            'member_id' => $job->stages->firstWhere('stage', VideoJob::EDIT)?->member_id,
            'note' => trim((string) $request->input('note')) ?: 'Client correction',
            'round' => min(3, $job->corrections->count() + 1), 'requested_at' => now(),
        ]);

        return $this->state(['content']);
    }

    public function urgent(Request $request, VideoJob $job): JsonResponse
    {
        $this->adminOnly();
        $day = $request->validate(['day' => 'nullable|date_format:Y-m-d|after_or_equal:today'])['day'] ?? null;
        $job->update($job->urgent
            ? ['urgent' => false, 'urgent_until' => null]
            : ['urgent' => true, 'urgent_until' => $day ? Carbon::parse($day)->setTime(20, 0) : null]);
        $this->log($job->title.($job->urgent ? ' marked urgent' : ' no longer urgent'));

        return $this->state(['content']);
    }

    /** Stop or restart the clock while the team waits for the client. */
    public function hold(Request $request, VideoJob $job): JsonResponse
    {
        $this->manage();
        $reason = trim((string) ($request->validate(['reason' => 'nullable|string|max:250'])['reason'] ?? ''));

        DB::transaction(function () use ($reason, $job) {
            $job = VideoJob::lockForUpdate()->findOrFail($job->id);
            if ($job->hold_since) {
                $this->production->releaseHold($job);
                $this->log($job->title.': clock resumed');

                return;
            }
            $this->guardOpen($job);
            abort_if($reason === '', 422, 'Enter a reason to pause the clock');
            abort_if($job->stage >= VideoJob::DELIVERED, 422, 'This video has already been delivered');
            $job->update(['hold_since' => now(), 'hold_reason' => $reason]);
            $this->log($job->title.': clock paused · Reason: '.$reason);
        });

        return $this->state(['content']);
    }

    private function finishStage(VideoJob $job, string $link, ?int $memberId = null, ?Carbon $at = null): string
    {
        $finished = $job->stage;
        abort_if($finished >= VideoJob::DELIVERED, 422, 'This video has already been delivered');
        if ($finished === VideoJob::EDIT) {
            $blocked = $this->production->blockedReason($job->order->client, $this->user());
            abort_if($blocked !== null, 422, (string) $blocked);
        }
        $this->production->advance($job, $link, $memberId, $at);

        if ($job->stage >= VideoJob::DELIVERED) {
            return 'Video delivered and added to the client portal';
        }
        $next = User::find($job->currentStage()?->member_id)->name ?? 'Admin';

        return VideoJob::STAGES[$finished]." finished, the work is now with $next";
    }

    private function guardDrive(string $link): void
    {
        abort_unless(preg_match(self::DRIVE, $link) === 1, 422, 'Enter a Google Drive link');
    }

    private function guardOpen(VideoJob $job): void
    {
        abort_if($job->order->closed, 422, "This client's package has been cancelled");
        abort_if((bool) $job->order->client?->quotation->locked, 422, "This client's work is locked because a payment is due. Let the admin know");
    }

    private function guardOwner(?int $memberId): void
    {
        abort_if($this->user()->seesOnlyOwn() && $memberId !== $this->user()->id, 403, 'This stage belongs to another member');
    }

    private function guardPosition(string $position): void
    {
        abort_if($this->user()->seesOnlyOwn() && ! $this->user()->hasPosition($position), 403, 'This stage is not part of your position');
    }

    /** Corrections and holds are for admins and the department head. */
    private function manage(): void
    {
        abort_if($this->user()->seesOnlyOwn(), 403, 'Only an admin or department head can do this');
    }
}
