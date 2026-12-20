<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Client;
use App\Models\ClientAd;
use App\Models\Delivery;
use App\Models\Feedback;
use App\Models\Invoice;
use App\Models\User;
use App\Services\PortalState;
use App\Services\SalesFlow;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

/** The client portal, plus the same pages opened read-only by the team. */
class PortalController extends Controller
{
    public function __construct(private PortalState $portal) {}

    /* ---------- signing in ---------- */

    public function show()
    {
        $client = $this->client();

        return view('portal.index', [
            'state' => $client && $client->temp_password === null ? $this->portal->build($client) : null,
            'firstLogin' => $client !== null && $client->temp_password !== null ? $client->lead->business : null,
            'staff' => null,
        ]);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate(['code' => 'required|string|max:20', 'phone' => 'required|string|max:20', 'password' => 'required|string|max:255']);
        $key = 'portal-login:'.strtolower($data['code']).'|'.$request->ip();
        abort_if(RateLimiter::tooManyAttempts($key, 5), 429, 'অনেকবার ভুল হয়েছে। এক মিনিট পর আবার চেষ্টা করুন');

        $client = $this->matching($data['code'], $data['phone']);
        if (! $client || $client->password === null || ! Hash::check($data['password'], $client->password) || ! $client->portalOpen()) {
            RateLimiter::hit($key);
            abort(422, 'কোড, নম্বর বা পাসওয়ার্ড মেলেনি');
        }

        RateLimiter::clear($key);
        $this->signIn($request, $client);

        return response()->json(['first' => $client->temp_password !== null, 'name' => $client->lead->business]);
    }

    /** The temporary password must be replaced before anything in the portal is shown. */
    public function firstPassword(Request $request): JsonResponse
    {
        $client = $this->client();
        abort_if($client->temp_password === null, 422, 'পাসওয়ার্ড আগেই সেট করা হয়েছে');
        $password = $request->validate(['password' => 'required|string|min:6|max:255'])['password'];
        abort_if(Hash::check($password, $client->password), 422, 'অস্থায়ী পাসওয়ার্ডটা নয়, নতুন একটা দিন');

        $client->forceFill(['password' => $password, 'temp_password' => null])->save();
        $this->signIn($request, $client);

        return response()->json(['ok' => true]);
    }

    /** Without a WhatsApp API the sales member sends the new password, so this raises a flag for them. */
    public function forgot(Request $request): JsonResponse
    {
        $data = $request->validate(['code' => 'required|string|max:20', 'phone' => 'required|string|max:20']);
        $client = $this->matching($data['code'], $data['phone']);

        if ($client?->portalOpen() && $client->reset_requested_at === null) {
            $client->update(['reset_requested_at' => now()]);
            AuditLog::record($client->code.': ক্লায়েন্ট পাসওয়ার্ড রিসেট চেয়েছেন', 'পোর্টাল');
        }

        // The same answer either way, so nobody can use this to find valid codes.
        return response()->json(['message' => 'কোড আর নম্বর মিললে আপনার সেলস প্রতিনিধি WhatsApp-এ নতুন পাসওয়ার্ড পাঠাবেন']);
    }

    public function logout(Request $request)
    {
        Auth::guard('client')->logout();
        $request->session()->regenerate();

        return redirect()->route('portal');
    }

    private function matching(string $code, string $phone): ?Client
    {
        $client = Client::findByCode($code);

        return $client && hash_equals($client->lead->phone, preg_replace('/[\s-]/', '', $phone)) ? $client : null;
    }

    private function signIn(Request $request, Client $client): void
    {
        Auth::guard('client')->login($client);
        $request->session()->regenerate();
        $request->session()->put('client_password', sha1((string) $client->password));
    }

    private function client(): ?Client
    {
        return Auth::guard('client')->user();
    }

    /** Signed in and past the first-password step. */
    private function ready(): Client
    {
        $client = $this->client();
        abort_if($client->temp_password !== null, 403, 'আগে নিজের পাসওয়ার্ড দিন');

        return $client;
    }

    /* ---------- what a client can do ---------- */

    public function pay(Request $request, Invoice $invoice, SalesFlow $flow): JsonResponse
    {
        $client = $this->ready();
        abort_unless($invoice->client_id === $client->id, 404);
        QuoteController::acceptPayment($request, $invoice, $flow);

        return $this->answer($client);
    }

    /** Opening an invoice marks it as seen for the sales team. */
    public function seen(Invoice $invoice): JsonResponse
    {
        abort_unless($invoice->client_id === $this->ready()->id, 404);
        Invoice::whereKey($invoice->id)->where('status', Invoice::SENT)->update(['status' => Invoice::SEEN]);

        return response()->json(['ok' => true]);
    }

    public function feedback(Request $request): JsonResponse
    {
        $client = $this->ready();
        $data = $request->validate([
            'subject' => 'required|string|max:200', 'body' => 'required|string|max:3000',
            'shot' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:6144',
        ]);
        $client->feedback()->create([
            'subject' => $data['subject'], 'body' => $data['body'], 'screenshot' => $request->file('shot')?->store('feedback'), 'at' => now(),
        ]);

        return $this->answer($client);
    }

    public function anotherPackage(): JsonResponse
    {
        $client = $this->ready();
        $client->lead->timeline('ক্লায়েন্ট পোর্টাল থেকে নতুন প্যাকেজ চেয়েছেন');
        $client->lead->update(['follow_up_at' => now()]);
        $client->feedback()->create(['subject' => 'নতুন প্যাকেজ', 'body' => 'ক্লায়েন্ট আবার প্যাকেজ নিতে চান', 'at' => now()]);

        return $this->answer($client);
    }

    /* ---------- the team's view of a client's portal ---------- */

    public function view(string $code)
    {
        $client = $this->viewable($code);

        return view('portal.index', [
            'state' => $this->portal->build($client),
            'firstLogin' => null,
            'staff' => ['manage' => $this->canManage(), 'back' => route('dashboard')],
        ]);
    }

    public function terms(Request $request, string $code): JsonResponse
    {
        $client = $this->viewable($code);
        $lines = $request->validate(['lines' => 'present|array|max:60', 'lines.*' => 'required|string|max:500'])['lines'];
        $client->update(['terms' => ['lines' => array_values($lines), 'at' => now()->getTimestampMs()]]);
        AuditLog::record($client->code.': শর্তাবলি বদলানো হয়েছে');

        return $this->answer($client);
    }

    public function feedbackStatus(Request $request, string $code, Feedback $feedback): JsonResponse
    {
        $client = $this->viewable($code);
        abort_unless($feedback->client_id === $client->id, 404);
        $feedback->update($request->validate(['status' => 'required|integer|between:0,3']));

        return $this->answer($client);
    }

    public function storeDelivery(Request $request, string $code): JsonResponse
    {
        $client = $this->managed($code);
        $client->deliveries()->create($request->validate([
            'title' => 'required|string|max:160', 'type' => 'required|integer|between:0,2', 'due_on' => 'required|date_format:Y-m-d|after_or_equal:today',
        ]));

        return $this->answer($client);
    }

    public function removeDelivery(string $code, Delivery $delivery): JsonResponse
    {
        $client = $this->managed($code);
        abort_unless($delivery->client_id === $client->id, 404);
        $delivery->delete();

        return $this->answer($client);
    }

    /** Ad numbers are typed in until the Meta Ads API is connected. */
    public function saveAd(Request $request, string $code): JsonResponse
    {
        $client = $this->managed($code);
        $data = $request->validate([
            'id' => 'nullable|integer', 'campaign' => 'required|string|max:160', 'platform' => 'required|in:Facebook,Instagram',
            'spend' => 'required|integer|min:0|max:1000000000', 'messages' => 'required|integer|min:0|max:100000000', 'running' => 'required|boolean',
        ]);
        $fields = array_diff_key($data, ['id' => 1]);
        empty($data['id']) ? $client->ads()->create($fields) : $client->ads()->findOrFail($data['id'])->update($fields);

        return $this->answer($client);
    }

    public function removeAd(string $code, ClientAd $ad): JsonResponse
    {
        $client = $this->managed($code);
        abort_unless($ad->client_id === $client->id, 404);
        $ad->delete();

        return $this->answer($client);
    }

    private function viewable(string $code): Client
    {
        $user = $this->staff();
        abort_unless($user->isAdmin() || $user->can_view_portals, 403, 'ক্লায়েন্টের পোর্টাল দেখার অনুমতি নেই');

        return Client::findByCode($code) ?? abort(404);
    }

    private function managed(string $code): Client
    {
        abort_unless($this->canManage(), 403, 'এটা শুধু অ্যাডমিন বা ডিপার্টমেন্ট হেড বদলাতে পারবেন');

        return $this->viewable($code);
    }

    private function canManage(): bool
    {
        return $this->staff()->isAdmin() || $this->staff()->isHead();
    }

    private function staff(): User
    {
        return Auth::guard('web')->user();
    }

    private function answer(Client $client): JsonResponse
    {
        return response()->json(['state' => $this->portal->build(Client::findOrFail($client->id))]);
    }
}
