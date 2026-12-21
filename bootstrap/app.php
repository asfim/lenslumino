<?php

use App\Http\Middleware\ActiveClient;
use App\Http\Middleware\ActiveStaff;
use App\Http\Middleware\RequireMenu;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');
        // The lead form changes nothing for a signed-in user, and a visitor may leave it open for hours.
        $middleware->preventRequestForgery(except: ['leads']);
        $middleware->alias([
            'staff' => ActiveStaff::class,
            'menu' => RequireMenu::class,
            'client' => ActiveClient::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
