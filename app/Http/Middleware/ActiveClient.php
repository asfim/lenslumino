<?php

namespace App\Http\Middleware;

use App\Models\Client;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/** A client session lasts only while their portal is open and their password is unchanged. */
class ActiveClient
{
    public function handle(Request $request, Closure $next)
    {
        /** @var Client|null $client */
        $client = Auth::guard('client')->user();

        if ($client && (! $client->portalOpen() || $request->session()->get('client_password') !== sha1((string) $client->password))) {
            Auth::guard('client')->logout();
            $client = null;
        }
        if (! $client && ! $request->routeIs('portal')) {
            return $request->expectsJson()
                ? response()->json(['message' => 'আবার লগইন করুন'], 401)
                : redirect()->route('portal');
        }

        return $next($request);
    }
}
