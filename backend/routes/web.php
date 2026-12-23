<?php

use App\Models\User;
use App\Support\Envelope;
use App\Support\ErrorCodes;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\Rules\Password;

/*
|--------------------------------------------------------------------------
| Web routes
|--------------------------------------------------------------------------
|
| Swasthya is API-first (MASTER_RULES.md §2.2). There is no web UI: the
| SPA is served by the frontend build, not by Laravel.
|
| The single exception is the named 'login' route. Laravel's Authenticate
| middleware redirects unauthenticated non-JSON requests there; it must
| exist (otherwise the redirect itself 500s) and it must return the standard
| 401 envelope — never a web login page that does not exist.
|
*/

Route::get('login', function () {
    return Envelope::error(
        ErrorCodes::INVALID_TOKEN,
        'Authentication required.',
        401,
        request: request(),
    );
})->name('login');

/*
|--------------------------------------------------------------------------
| One-time admin bootstrap (guarded, POST-only)
|--------------------------------------------------------------------------
|
| Disabled unless ALLOW_BOOTSTRAP=true AND a strong BOOTSTRAP_TOKEN is set.
| Caller must pass the matching token in the X-Bootstrap-Token header and
| supply a strong email + password in the JSON body (never hardcoded).
| Disable ALLOW_BOOTSTRAP immediately after creating the initial admin.
|
*/
if (config('swasthya.bootstrap.enabled', false)) {
    Route::post('bootstrap/create-admin', function (Request $request) {
        $expectedToken = (string) config('swasthya.bootstrap.token', '');
        $providedToken = (string) $request->header('X-Bootstrap-Token', '');

        if ($expectedToken === '' || ! hash_equals($expectedToken, $providedToken)) {
            return Envelope::error(
                ErrorCodes::FORBIDDEN,
                'Forbidden.',
                403,
                request: $request,
            );
        }

        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', Password::min(12)->mixedCase()->numbers()->symbols()],
        ]);

        $email = strtolower(trim($validated['email']));
        $existing = User::where('email', $email)->first();

        if ($existing) {
            return response()->json([
                'data' => [
                    'created' => false,
                    'email' => $existing->email,
                ],
            ]);
        }

        $user = User::create([
            'email' => $email,
            'password' => Hash::make($validated['password']),
            'status' => 'active',
            'email_verified_at' => now(),
        ]);
        $user->assignRole('hospital_admin');

        return response()->json([
            'data' => [
                'created' => true,
                'email' => $user->email,
            ],
        ], 201);
    });
}
