<?php

use App\Services\Production;
use Illuminate\Support\Facades\Schedule;

// The dashboard also checks this when it loads, so a server without cron still records missed deadlines.
Schedule::call(fn () => app(Production::class)->penaliseMissedDeadlines())->name('missed-deadlines')->hourly()->withoutOverlapping();
