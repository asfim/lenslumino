<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/** Signs out a member the moment an admin removes them, whatever session they still hold. The team dashboard runs in English. */
class ActiveStaff
{
    public function handle(Request $request, Closure $next)
    {
        $user = Auth::guard('web')->user();

        if ($user && ! $user->active) {
            Auth::guard('web')->logout();
            $user = null;
        }
        app()->setLocale('en');
        if (! $user) {
            return $request->expectsJson()
                ? response()->json(['message' => 'Please log in again'], 401)
                : redirect()->guest(route('login', ['as' => 'employee']));
        }

        return $next($request);
    }
}
