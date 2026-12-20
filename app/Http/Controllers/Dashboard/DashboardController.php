<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use App\Services\StateBuilder;
use Illuminate\Http\JsonResponse;

/** Base for dashboard actions: each one answers with the parts of the state it changed. */
abstract class DashboardController extends Controller
{
    protected function user(): User
    {
        return request()->user();
    }

    protected function adminOnly(): void
    {
        abort_unless($this->user()->isAdmin(), 403, 'এটা শুধু অ্যাডমিন করতে পারবেন');
    }

    protected function state(array $parts, array $extra = []): JsonResponse
    {
        // Admins see the audit log, and almost every action writes to it.
        if ($this->user()->isAdmin()) {
            $parts[] = 'fin';
        }

        return response()->json($extra + ['state' => app(StateBuilder::class)->build($this->user()->fresh(), $parts)]);
    }

    protected function log(string $body): void
    {
        AuditLog::record($body);
    }
}
