<?php

namespace App\Http\Controllers;

use App\Models\NewsletterSubscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NewsletterController extends Controller
{
    /** Adds an address to the list. An address already on it is kept as it is. */
    public function subscribe(Request $request): JsonResponse
    {
        // People never see this field, so anything in it came from a bot. Answer as if all went well.
        if ($request->filled('website')) {
            return response()->json(['ok' => true]);
        }

        $email = mb_strtolower(trim($request->validate(['email' => 'required|email|max:191'])['email']));
        NewsletterSubscriber::firstOrCreate(['email' => $email]);

        return response()->json(['ok' => true]);
    }
}
