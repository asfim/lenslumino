<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/** Lets a request through when the member has any of the listed menus. "admin" means the admin role. */
class RequireMenu
{
    public function handle(Request $request, Closure $next, string ...$menus)
    {
        abort_unless($request->user()->hasMenu(...$menus), 403, 'এই কাজের অনুমতি আপনার নেই');

        return $next($request);
    }
}
