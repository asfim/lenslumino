<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/** One address for everyone: clients sign in with their code, employees and admins with their email. */
class LoginController extends Controller
{
    /** Without a chosen tab, a visitor who is already signed in goes straight to their own page. */
    public function show(Request $request)
    {
        $as = $request->query('as');
        $as = in_array($as, ['client', 'employee', 'admin'], true) ? $as : null;

        if ($as !== 'client' && Auth::guard('web')->check()) {
            return redirect()->route('dashboard');
        }
        if (($as ?? 'client') === 'client' && Auth::guard('client')->check()) {
            return redirect()->route('portal');
        }

        return view('login.index', ['as' => $as ?? 'client']);
    }
}
