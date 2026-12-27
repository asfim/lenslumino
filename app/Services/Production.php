<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Client;
use App\Models\Correction;
use App\Models\DesignJob;
use App\Models\DesignOrder;
use App\Models\Invoice;
use App\Models\Restriction;
use App\Models\Setting;
use App\Models\User;
use App\Models\VideoJob;
use App\Models\VideoStage;
use App\Support\Bangla;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use Illuminate\Support\Traits\Localizable;

/** Design and video work: creating it from a package, moving it along, and measuring progress. */
class Production
{
    use Localizable;

    /** Create the design order and video cards a package calls for. Safe to call twice. */
    public function onboard(Client $client): string
    {
        $quotation = $client->quotation;
        $count = fn (string ...$kinds) => (int) $quotation->items->whereIn('kind', $kinds)->sum('qty');
        $name = $client->lead->business;
        $made = [];

        if (($designs = $count('post', 'ad', 'motion')) && ! $client->designOrder()->exists()) {
            $client->designOrder()->create([
                'name' => $name,
                'total' => $designs,
                'motion_total' => $count('motion'),
                'onboarded_at' => now(),
            ]);
            $this->rebuildPlan();
            $made[] = Bangla::digits($designs).' designs';
        }

        if (($videos = $count('video')) && ! $client->videoOrder()->exists()) {
            $order = $client->videoOrder()->create([
                'name' => $name,
                'deadline_days' => $quotation->delivery_days,
                'onboarded_at' => now(),
            ]);
            foreach (range(1, $videos) as $i) {
                // No stage yet: the first deadline starts when a cinematographer picks the card up.
                $order->jobs()->create(['title' => $this->withLocale('bn', fn () => $name.' · ভিডিও '.Bangla::digits($i))]);
            }
            $made[] = Bangla::digits($videos).' video cards';
        }

        $summary = implode(', ', $made);
        if ($summary !== '') {
            AuditLog::record("$name onboarded: $summary created automatically", '');
        }

        return $summary;
    }

    /** Stop all work for a cancelled client. What was delivered stays on record. */
    public function close(Client $client): void
    {
        $client->designOrder()->update(['closed' => true]);
        $client->videoOrder()->update(['closed' => true]);
        $this->rebuildPlan();
    }

    /** Delivered work against the package total. Every screen that shows a % uses this. */
    public function progress(Client $client): array
    {
        $design = $client->designOrder;
        $videos = $client->videoOrder?->jobs;
        $total = ($design->total ?? 0) + ($videos?->count() ?? 0);
        $done = min($design->done ?? 0, $design->total ?? 0) + ($videos?->where('stage', VideoJob::DELIVERED)->count() ?? 0);

        return ['total' => $total, 'done' => $done, 'percent' => $total ? (int) round($done / $total * 100) : 0];
    }

    /** Half the work is done and the second installment is still unpaid. */
    public function suspended(Client $client): bool
    {
        $second = $client->quotation->invoice(2);

        return $client->quotation->pay_later_at === null
            && $second !== null
            && in_array($second->status, [Invoice::SENT, Invoice::SEEN, Invoice::CHECKING], true)
            && $this->progress($client)['percent'] >= 50;
    }

    /** Why this client cannot receive new deliveries right now, if anything stands in the way. */
    public function blockedReason(?Client $client, User $user): ?string
    {
        if ($client === null) {
            return null;
        }
        if ($client->quotation->cancelled_at) {
            return "This client's package has been cancelled";
        }
        if ($client->quotation->locked) {
            return "This client's work is locked because a payment is due. Let the admin know";
        }
        if (! $user->isAdmin() && $this->suspended($client)) {
            return "The 2nd installment is due, so this client's deliveries are paused";
        }

        return null;
    }

    /** Once half the work is delivered, the second invoice goes out by itself. */
    public function afterDelivery(?Client $client): void
    {
        $client = $client?->fresh(['quotation.invoices', 'designOrder', 'videoOrder.jobs', 'lead']);
        $second = $client?->quotation->invoice(2);

        if ($second?->status === Invoice::NOT_SENT && $this->progress($client)['percent'] >= 50) {
            $second->update(['status' => Invoice::SENT, 'issued_at' => now(), 'due_at' => now()->addDays(3)]);
            $client->lead->timeline('50% of work done: 2nd installment invoice of '.Bangla::money($second->amount).' issued');
            AuditLog::record($client->code.': 50% of work done, 2nd installment invoice issued automatically', '');
        }
    }

    /* ---------- design roadmap ---------- */

    /** Three days of work, oldest client first, up to the team's daily capacity. */
    public function buildPlan(): array
    {
        $capacity = (int) Setting::read('design_capacity');
        $orders = DesignOrder::where('closed', false)->orderBy('onboarded_at')->orderBy('id')->get();
        $left = $orders->mapWithKeys(fn (DesignOrder $order) => [$order->id => max(0, $order->total - $order->done)])->all();
        $plan = [[], [], []];

        foreach ($plan as $day => $_) {
            $room = $capacity;
            foreach ($left as $id => $remaining) {
                if ($room > 0 && ($n = min($remaining, $room)) > 0) {
                    $plan[$day][] = ['o' => $id, 'n' => $n];
                    $left[$id] -= $n;
                    $room -= $n;
                }
            }
        }

        return $plan;
    }

    public function rebuildPlan(): array
    {
        return $this->savePlan($this->buildPlan());
    }

    public function savePlan(array $plan): array
    {
        Setting::write('design_plan', ['day' => today()->toDateString(), 'plan' => $plan]);

        return $plan;
    }

    /** Today's plan. Yesterday's is stale, so a new day starts from a fresh one. */
    public function plan(): array
    {
        $saved = Setting::read('design_plan');

        return ($saved['day'] ?? null) === today()->toDateString() ? $saved['plan'] : $this->buildPlan();
    }

    /** Take one finished design off the roadmap, keeping any manual arrangement. */
    private function takeFromPlan(DesignOrder $order): void
    {
        $plan = $this->plan();
        foreach ($plan as $day => $rows) {
            foreach ($rows as $i => $row) {
                if ($row['o'] === $order->id) {
                    if (--$plan[$day][$i]['n'] < 1) {
                        array_splice($plan[$day], $i, 1);
                    }
                    $this->savePlan($plan);

                    return;
                }
            }
        }
    }

    public function recordDesign(DesignOrder $order, array $attributes): DesignJob
    {
        $job = $order->jobs()->create($attributes + ['approved_at' => now()]);

        if ($job->round === 0 && $order->done < $order->total) {
            $order->done++;
            if ($job->category === DesignJob::MOTION && $order->motion_done < $order->motion_total) {
                $order->motion_done++;
            }
            $order->save();
            $this->takeFromPlan($order);
            $this->afterDelivery($order->client);
        }

        return $job;
    }

    /* ---------- video cards ---------- */

    public function startStage(VideoJob $job, int $stage, CarbonInterface $at): VideoStage
    {
        return $job->stages()->create([
            'stage' => $stage,
            'member_id' => $this->leastBusy(VideoJob::STAGE_POSITIONS[$stage])?->id,
            'assigned_at' => $at,
            'due_at' => Carbon::instance($at)->addDays((int) (Setting::read('stage_days')[$stage] ?? 1)),
        ]);
    }

    /** The active member in this position with the fewest open stages. */
    public function leastBusy(string $position, ?int $except = null): ?User
    {
        $members = User::active()->where('department', 'content')->orderBy('id')->get()
            ->filter(fn (User $user) => $user->hasPosition($position) && $user->id !== $except);
        $load = VideoStage::whereNull('done_at')->whereIn('member_id', $members->pluck('id'))
            ->selectRaw('member_id, count(*) as n')->groupBy('member_id')->pluck('n', 'member_id');

        return $members->sortBy(fn (User $user) => $load[$user->id] ?? 0)->first();
    }

    /** Finish the current stage and hand the card to the next person, or deliver it. */
    public function advance(VideoJob $job, string $link, ?int $memberId = null, ?CarbonInterface $at = null): void
    {
        $at ??= now();
        $stage = $job->stages()->firstWhere('stage', $job->stage) ?? $this->startStage($job, $job->stage, $at);
        $at = $at->lessThan($stage->assigned_at) ? $stage->assigned_at : $at;

        $this->releaseHold($job);
        $stage->update([
            'member_id' => $memberId ?? $stage->member_id,
            'accepted_at' => $stage->accepted_at ?? $at,
            'done_at' => $at,
            'link' => $link,
        ]);
        $job->update(['stage' => $job->stage + 1]);

        if ($job->stage < VideoJob::DELIVERED) {
            $this->startStage($job, $job->stage, $at);
        } else {
            $this->afterDelivery($job->order->client);
        }
        $job->unsetRelations();
    }

    /** The clock stops while a card waits for the client, so that time moves the deadline. */
    public function releaseHold(VideoJob $job): void
    {
        if ($job->hold_since) {
            $held = (int) $job->hold_since->diffInSeconds(now(), true);
            $job->stages()->whereNull('done_at')->get()
                ->each(fn (VideoStage $stage) => $stage->update(['due_at' => $stage->due_at->addSeconds($held)]));
            $job->update(['hold_since' => null, 'hold_reason' => null, 'held_seconds' => $job->held_seconds + $held]);
        }
    }

    /** Give a leaving member's open video stages and corrections to whoever is free in that position. */
    public function reassignFrom(User $member): void
    {
        VideoStage::whereNull('done_at')->where('member_id', $member->id)->get()->each(
            fn (VideoStage $stage) => $stage->update([
                'member_id' => $this->leastBusy(VideoJob::STAGE_POSITIONS[$stage->stage], $member->id)?->id,
            ])
        );
        Correction::whereNull('fixed_at')->where('member_id', $member->id)->get()->each(
            fn (Correction $correction) => $correction->update(['member_id' => $this->leastBusy('ed', $member->id)?->id])
        );
    }

    /** Each missed stage deadline becomes one automatic restriction. */
    public function penaliseMissedDeadlines(): int
    {
        $missed = VideoStage::with('job.order')
            ->where('penalised', false)->whereNotNull('member_id')
            ->where(fn ($query) => $query->whereColumn('done_at', '>', 'due_at')
                ->orWhere(fn ($open) => $open->whereNull('done_at')->where('due_at', '<', now())
                    ->whereHas('job', fn ($job) => $job->whereNull('hold_since'))))
            ->whereHas('job.order', fn ($order) => $order->where('closed', false))
            ->get();

        $count = 0;
        foreach ($missed as $stage) {
            // The conditional update keeps two requests from both recording the same miss.
            if (! VideoStage::whereKey($stage->id)->where('penalised', false)->update(['penalised' => true])) {
                continue;
            }
            Restriction::create([
                'member_id' => $stage->member_id,
                'reason' => 'Missed deadline: '.$stage->job->title.' · '.VideoJob::STAGES[$stage->stage],
                'automatic' => true,
                'at' => $stage->due_at,
            ]);
            $count++;
        }

        return $count;
    }
}
