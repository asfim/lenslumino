<?php

namespace App\Http\Controllers\Dashboard;

use App\Services\StateBuilder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\Rules\Password;

class HomeController extends DashboardController
{
    public function show(StateBuilder $builder, ?string $initialTab = null)
    {
        $user = $this->user();
        $state = $builder->build($user);
        if ($initialTab !== null) {
            $state['initial_tab'] = $initialTab;
        }

        return view('dashboard.index', ['user' => $user, 'state' => $state]);
    }

    public function login(Request $request)
    {
        $data = $request->validate(['email' => 'required|string|max:255', 'password' => 'required|string|max:255']);
        $key = 'staff-login:'.strtolower($data['email']).'|'.$request->ip();

        if (RateLimiter::tooManyAttempts($key, 5)) {
            return back()->withInput(['email' => $data['email']])->withErrors(['email' => 'অনেকবার ভুল হয়েছে। এক মিনিট পর আবার চেষ্টা করুন']);
        }
        if (! Auth::attempt(['email' => $data['email'], 'password' => $data['password'], 'active' => true], true)) {
            RateLimiter::hit($key);

            return back()->withInput(['email' => $data['email']])->withErrors(['email' => 'ইমেইল বা পাসওয়ার্ড মেলেনি']);
        }

        RateLimiter::clear($key);
        $request->session()->regenerate();
        $request->user()->forceFill(['last_login_at' => now()])->save();

        return redirect()->intended(route('dashboard'));
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->regenerate();
        $request->session()->regenerateToken();

        return redirect()->route('login', ['as' => 'employee']);
    }

    /** Polled while the dashboard is open so new leads and payments show up. */
    public function refresh(): JsonResponse
    {
        return $this->state(StateBuilder::PARTS);
    }

    public function password(Request $request): JsonResponse
    {
        $data = $request->validate(['current' => 'required|string', 'password' => ['required', 'string', 'max:255', Password::min(8)]]);
        abort_unless(Hash::check($data['current'], $this->user()->password), 422, 'এখনকার পাসওয়ার্ড মেলেনি');

        $this->user()->update(['password' => $data['password']]);
        $this->log('নিজের পাসওয়ার্ড বদলেছেন');

        return response()->json(['ok' => true]);
    }

    public function email(Request $request): JsonResponse
    {
        $user = $this->user();
        $data = $request->validate([
            'current' => 'required|string',
            'email' => 'required|email|max:255|unique:users,email,'.$user->id,
        ]);
        abort_unless(Hash::check($data['current'], $user->password), 422, 'এখনকার পাসওয়ার্ড মেলেনি');

        $user->update(['email' => $data['email']]);
        $this->log('নিজের ইমেইল বদলেছেন');

        return response()->json(['ok' => true, 'email' => $data['email']]);
    }

    /** Exports are built in the browser; this keeps the record the guide asks for. */
    public function exported(Request $request): JsonResponse
    {
        abort_unless($this->user()->hasMenu('sales', 'admin'), 403);
        $data = $request->validate(['what' => 'required|in:overview,leads', 'count' => 'nullable|integer|min:0']);
        $this->log($data['what'] === 'leads' ? 'লিড লিস্ট এক্সপোর্ট: '.($data['count'] ?? 0).'টা' : 'ওভারভিউ এক্সপোর্ট (Excel)');

        return $this->state([]);
    }
}
