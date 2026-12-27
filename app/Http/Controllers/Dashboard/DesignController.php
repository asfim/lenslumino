<?php

namespace App\Http\Controllers\Dashboard;

use App\Models\DesignJob;
use App\Models\DesignOrder;
use App\Models\Setting;
use App\Models\User;
use App\Services\Production;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class DesignController extends DashboardController
{
    private const ROUNDS = ['', ' · ১ম কারেকশন', ' · ২য় কারেকশন', ' · ৩য় কারেকশন'];

    public function __construct(private Production $production) {}

    /** Only work the client has already approved is uploaded, so it goes straight to their portal. */
    public function upload(Request $request): JsonResponse
    {
        $data = $request->validate([
            'order' => 'required|integer',
            'category' => 'required|integer|between:0,5',
            'round' => 'required|integer|between:0,3',
            'member' => 'nullable|integer',
            'title' => 'nullable|string|max:160',
            // Motion graphics arrive as GIF or MP4.
            'file' => 'required|file|mimes:jpg,jpeg,png,webp,gif,mp4|max:15360',
            'thumb' => 'nullable|file|mimes:jpg,jpeg|max:1024',
        ]);
        $user = $this->user();
        $member = $user->seesOnlyOwn() ? $user : User::active()->where('department', 'design')->find($data['member'] ?? 0);
        abort_unless($member?->department === 'design', 422, 'Select who made the design');

        $paths = ['file' => $request->file('file')->store('designs'), 'thumb' => $request->file('thumb')?->store('designs/thumbs')];
        try {
            DB::transaction(function () use ($data, $member, $user, $paths) {
                $order = DesignOrder::lockForUpdate()->findOrFail($data['order']);
                $round = (int) $data['round'];
                if ($round === 0) {
                    $blocked = $order->closed ? "This client's package has been cancelled" : $this->production->blockedReason($order->client, $user);
                    abort_if($blocked !== null, 422, (string) $blocked);
                    abort_if($order->done >= $order->total, 422, "All designs in this client's package are done. For a correction, choose a round");
                }
                $category = (int) $data['category'];
                $title = (($data['title'] ?? '') ?: $order->name.' · '.DesignJob::CATEGORIES[$category]).self::ROUNDS[$round];
                $this->production->recordDesign($order, $paths + [
                    'member_id' => $member->id, 'category' => $category, 'round' => $round, 'title' => $title,
                ]);
                $this->log('Design uploaded: '.$title.' · '.$member->name);
            });
        } catch (\Throwable $e) {
            Storage::delete(array_filter($paths));
            throw $e;
        }

        return $this->state(['design', 'sales']);
    }

    public function capacity(Request $request): JsonResponse
    {
        $this->managePlan();
        Setting::write('design_capacity', (int) $request->validate(['cap' => 'required|integer|between:1,500'])['cap']);
        $this->production->rebuildPlan();

        return $this->state(['design']);
    }

    public function autoPlan(): JsonResponse
    {
        $this->managePlan();
        $this->production->rebuildPlan();

        return $this->state(['design']);
    }

    public function movePlan(Request $request): JsonResponse
    {
        $this->managePlan();
        $data = $request->validate(['order' => 'required|integer', 'from' => 'required|integer|between:0,2', 'to' => 'required|integer|between:0,2']);
        $plan = $this->production->plan();
        $at = array_search((int) $data['order'], array_column($plan[$data['from']], 'o'), true);
        abort_if($at === false, 409, 'The roadmap has changed, please check again');

        [$row] = array_splice($plan[$data['from']], $at, 1);
        $existing = array_search($row['o'], array_column($plan[$data['to']], 'o'), true);
        if ($existing === false) {
            $plan[$data['to']][] = $row;
        } else {
            $plan[$data['to']][$existing]['n'] += $row['n'];
        }
        $this->production->savePlan($plan);

        return $this->state(['design']);
    }

    private function managePlan(): void
    {
        abort_if($this->user()->seesOnlyOwn(), 403, 'Only the design head or an admin can change the roadmap');
    }
}
