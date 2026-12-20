<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'landing.index')->name('landing');
Route::view('/site', 'site.index')->name('site');
Route::view('/portal', 'portal.index')->name('portal');
Route::view('/dashboard', 'dashboard.index')->name('dashboard');

// Shown in an iframe on the dashboard's guide tab.
Route::get('/dashboard/guide', fn () => response()->file(
    resource_path('guide/system-guide.html'),
    ['Content-Type' => 'text/html; charset=UTF-8'],
))->name('guide');
