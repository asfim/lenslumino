<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\DesignJob;
use App\Models\Expense;
use App\Models\Feedback;
use App\Models\Invoice;
use App\Models\Quotation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/** Uploaded files are private: each request is checked against who is asking. */
class MediaController extends Controller
{
    public function design(Request $request, DesignJob $job)
    {
        $this->allow($job->order->client, ['design', 'sales'], true);
        $path = $request->boolean('thumb') && $job->thumb ? $job->thumb : $job->file;

        return $this->send($path, $request->boolean('download') ? ($job->title ?: 'LensLumino design') : null);
    }

    public function payment(Invoice $invoice)
    {
        $this->allow($invoice->client, ['sales', 'acc']);

        return $this->send($invoice->screenshot);
    }

    public function quotePayment(string $token, Invoice $invoice)
    {
        abort_unless(Quotation::where('token', $token)->whereKey($invoice->quotation_id)->exists(), 404);

        return $this->send($invoice->screenshot);
    }

    public function feedback(Feedback $feedback)
    {
        $this->allow(Client::find($feedback->client_id), ['sales', 'design', 'content']);

        return $this->send($feedback->screenshot);
    }

    public function receipt(Expense $expense)
    {
        $this->allow(null, ['acc']);

        return $this->send($expense->receipt);
    }

    private function allow(?Client $owner, array $menus, bool $portalViewers = false): void
    {
        $staff = Auth::guard('web')->user();
        $client = Auth::guard('client')->user();

        abort_unless(
            ($staff?->active && ($staff->hasMenu(...$menus) || ($portalViewers && $staff->can_view_portals)))
            || ($owner !== null && $client?->is($owner) && $client->portalOpen()),
            403
        );
    }

    private function send(?string $path, ?string $downloadAs = null)
    {
        abort_unless($path && Storage::exists($path), 404);
        $headers = ['X-Content-Type-Options' => 'nosniff', 'Cache-Control' => 'private, max-age=86400'];

        return $downloadAs
            ? Storage::download($path, Str::limit(str_replace(['/', '\\', '%'], '-', $downloadAs), 80, '').'.'.pathinfo($path, PATHINFO_EXTENSION), $headers)
            : Storage::response($path, null, $headers);
    }
}
