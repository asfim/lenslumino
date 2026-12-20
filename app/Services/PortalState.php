<?php

namespace App\Services;

use App\Models\Client;
use App\Models\ClientAd;
use App\Models\Delivery;
use App\Models\DesignJob;
use App\Models\Feedback;
use App\Models\Invoice;
use App\Models\Setting;
use App\Models\VideoJob;
use Illuminate\Support\Collection;

/** Everything one client sees in their own portal. */
class PortalState
{
    private const INSTALLMENTS = [1 => ['অ্যাডভান্স (৫০%)', 'কাজ শুরুর আগে'], 2 => ['দ্বিতীয় কিস্তি (৫০%)', '৫০% কাজ সম্পন্ন হলে']];

    public function __construct(private Production $production) {}

    public function build(Client $client): array
    {
        $client->load(['lead', 'member', 'quotation.items', 'quotation.invoices', 'designOrder.jobs', 'videoOrder.jobs.stages', 'videoOrder.jobs.corrections', 'feedback', 'ads', 'deliveries']);
        $quotation = $client->quotation;
        $design = $client->designOrder;
        $videos = $client->videoOrder?->jobs ?? collect();
        $progress = $this->production->progress($client);
        $plainDone = min($design->done ?? 0, $design->total ?? 0) - ($design->motion_done ?? 0);

        return [
            'id' => $client->id,
            'client' => $client->lead->business,
            'code' => $client->code,
            'pkg' => 'কাস্টম প্যাকেজ',
            'soldBy' => ($client->member->name ?? 'LensLumino').' (সেলস)',
            'price' => $quotation->total(),
            'pct' => $progress['percent'],
            'locked' => $this->production->suspended($client),
            'del' => collect([
                ['ডিজাইন', ($design->total ?? 0) - ($design->motion_total ?? 0), $plainDone],
                ['মোশন গ্রাফিক্স', $design->motion_total ?? 0, $design->motion_done ?? 0],
                ['প্রমোশনাল কনটেন্ট / রিলস', $videos->count(), $videos->where('stage', VideoJob::DELIVERED)->count()],
            ])->filter(fn (array $row) => $row[1] > 0)->values(),
            'services' => $quotation->items->where('kind', 'other')->map(fn ($item) => ['n' => $item->service, 'q' => $item->qty])->values(),
            'done' => $this->deliveredWork(collect($design?->jobs), $videos),
            'up' => $this->upcoming($client->deliveries, $videos),
            'inv' => $quotation->invoices->map(fn (Invoice $invoice) => [
                ...StateBuilder::invoice($invoice),
                'm' => self::INSTALLMENTS[$invoice->installment][0],
                'when' => self::INSTALLMENTS[$invoice->installment][1],
            ])->values(),
            'doc' => self::document($client),
            'fb' => $client->feedback->sortBy('at')->map(fn (Feedback $feedback) => [
                'id' => $feedback->id, 't' => StateBuilder::ms($feedback->at), 'w' => $feedback->subject, 'x' => $feedback->body, 'st' => $feedback->status,
                'shot' => $feedback->screenshot ? route('media.feedback', $feedback) : '',
            ])->values(),
            'terms' => $client->terms['lines'] ?? [],
            'termsAt' => $client->terms['at'] ?? null,
            'ads' => $client->ads->map(fn (ClientAd $ad) => ['id' => $ad->id, 'n' => $ad->campaign, 'p' => $ad->platform, 'a' => $ad->spend, 'm' => $ad->messages, 'on' => $ad->running])->values(),
            'video' => $client->videoOrder ? [
                't' => $videos->count(),
                'd' => $videos->where('stage', VideoJob::DELIVERED)->count(),
                'obts' => StateBuilder::ms($client->videoOrder->onboarded_at),
                'dld' => $client->videoOrder->deadline_days,
                'jobs' => $videos->map(fn (VideoJob $job) => ['t' => $job->title, 'st' => $job->stage, 'hold' => StateBuilder::ms($job->hold_since), 'hw' => $job->hold_reason])->values(),
            ] : null,
            'company' => Setting::read('company'),
        ];
    }

    /** The invoice header and package lines, shared by the portal and the public quotation page. */
    public static function document(Client $client): array
    {
        $quotation = $client->quotation;

        return [
            'code' => $client->code, 'biz' => $client->lead->business, 'name' => $client->lead->name, 'phone' => $client->lead->phone,
            'qno' => $quotation->number(), 'by' => $client->member->name ?? 'LensLumino',
            'disc' => $quotation->discount, 'dl' => $quotation->delivery_days,
            'start' => StateBuilder::ms($quotation->pay_later_at ?? $quotation->invoice(1)?->paid_at),
            'items' => $quotation->items->map(fn ($item) => ['n' => $item->service, 'q' => $item->qty, 'p' => $item->price])->values(),
        ];
    }

    /** Approved designs and delivered videos. Scripts and raw footage never appear here. */
    private function deliveredWork(Collection $designs, Collection $videos): Collection
    {
        return $designs->where('round', 0)->filter(fn (DesignJob $job) => $job->file || $job->title !== '')->map(fn (DesignJob $job) => [
            'id' => $job->id,
            't' => $job->title ?: DesignJob::CATEGORIES[$job->category],
            'ty' => $job->category === DesignJob::MOTION ? 1 : 0,
            'sub' => $job->category === DesignJob::AD_COPY ? 'ad' : 'reg',
            'at' => StateBuilder::ms($job->approved_at),
            'img' => $job->preview(),
            'file' => $job->file ? route('media.design', [$job, 'download' => 1]) : '',
        ])->concat($videos->where('stage', VideoJob::DELIVERED)->map(function (VideoJob $job) {
            $edit = $job->stages->firstWhere('stage', VideoJob::EDIT);

            return [
                'id' => $job->id,
                't' => $job->title,
                'ty' => 2,
                'sub' => '',
                'at' => StateBuilder::ms($edit?->done_at ?? $job->updated_at),
                'img' => '',
                'file' => $job->corrections->whereNotNull('fixed_at')->last()?->link ?: ($edit->link ?? ''),
            ];
        }))->sortByDesc('at')->values();
    }

    /** Dates the design manager set, plus videos that are already in editing. */
    private function upcoming(Collection $deliveries, Collection $videos): Collection
    {
        return $deliveries->map(fn (Delivery $delivery) => [
            'id' => $delivery->id, 't' => $delivery->title, 'ty' => $delivery->type, 'at' => StateBuilder::ms($delivery->due_on),
        ])->concat($videos->where('stage', VideoJob::EDIT)->whereNull('hold_since')->map(fn (VideoJob $job) => [
            'id' => null, 't' => $job->title, 'ty' => 2, 'at' => StateBuilder::ms($job->currentStage()?->due_at ?? now()),
        ]))->sortBy('at')->values();
    }
}
