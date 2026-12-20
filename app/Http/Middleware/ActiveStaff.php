<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/** Signs out a member the moment an admin removes them, whatever session they still hold. */
class ActiveStaff
{
    public function handle(Request $request, Closure $next)
    {
        $user = Auth::guard('web')->user();

        if ($user && ! $user->active) {
            Auth::guard('web')->logout();
            $user = null;
        }
        if (! $user && ! $request->routeIs('dashboard')) {
            return $request->expectsJson()
                ? response()->json(['message' => 'আবার লগইন করুন'], 401)
                : redirect()->guest(route('dashboard'));
        }

        return $next($request);
    }
}
