<?php

use App\Http\Controllers\Dashboard\AdminController;
use App\Http\Controllers\Dashboard\CmsController;
use App\Http\Controllers\Dashboard\ContentController;
use App\Http\Controllers\Dashboard\DesignController;
use App\Http\Controllers\Dashboard\FinanceController;
use App\Http\Controllers\Dashboard\HomeController;
use App\Http\Controllers\Dashboard\LeadController;
use App\Http\Controllers\Dashboard\RolePermissionController;
use App\Http\Controllers\Dashboard\SalesController;
use App\Http\Controllers\LandingController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\NewsletterController;
use App\Http\Controllers\PortalController;
use App\Http\Controllers\QuoteController;
use App\Services\StateBuilder;
use Illuminate\Support\Facades\Route;

/* ---------- public pages ---------- */

// The main website is the home page. The landing page with the lead form is private: only its link opens it.
Route::get('/', [LandingController::class, 'site'])->name('site');
Route::redirect('/site', '/', 301);
Route::get('/p/{token}', [LandingController::class, 'show'])->where('token', '[A-Za-z0-9]{20,64}')->name('landing');
// Laravel counts all unnamed limits of a visitor together, so each one here has its own name.
// Mobile visitors often share an address, which is why the form allows more than one person needs.
Route::post('/leads', [LandingController::class, 'submit'])->middleware('throttle:30,1,lead-form')->name('leads.submit');
Route::post('/newsletter', [NewsletterController::class, 'subscribe'])->middleware('throttle:10,1,newsletter')->name('newsletter.subscribe');

// The one sign-in page. Each form posts to its own side: /portal/login or /dashboard/login.
Route::get('/login', [LoginController::class, 'show'])->name('login');

Route::controller(QuoteController::class)->prefix('/q/{token}')->middleware('throttle:60,1,quote')->group(function () {
    Route::get('/', 'show')->name('quote');
    Route::post('/confirm', 'confirm')->name('quote.confirm');
    Route::post('/pay', 'pay')->middleware('throttle:10,1,quote-pay')->name('quote.pay');
});
Route::get('/q/{token}/shot/{invoice}', [MediaController::class, 'quotePayment'])->name('quote.shot');

/* ---------- client portal ---------- */

Route::controller(PortalController::class)->prefix('/portal')->group(function () {
    Route::get('/', 'show')->middleware('client')->name('portal');
    Route::post('/login', 'login')->middleware('throttle:30,1,portal-login');
    Route::post('/forgot', 'forgot')->middleware('throttle:5,1,portal-forgot');

    Route::middleware('client')->group(function () {
        Route::post('/logout', 'logout');
        Route::post('/password', 'firstPassword');
        Route::post('/invoices/{invoice}/pay', 'pay')->middleware('throttle:10,1,portal-pay');
        Route::post('/invoices/{invoice}/seen', 'seen');
        Route::post('/feedback', 'feedback')->middleware('throttle:10,1,portal-feedback');
        Route::post('/package', 'anotherPackage')->middleware('throttle:3,1,portal-package');
    });

    // The team's read-only view, with the few parts they keep up to date.
    Route::prefix('/view/{code}')->middleware('staff')->group(function () {
        Route::get('/', 'view')->name('portal.view');
        Route::post('/terms', 'terms');
        Route::post('/feedback/{feedback}', 'feedbackStatus');
        Route::post('/deliveries', 'storeDelivery');
        Route::post('/deliveries/{delivery}/remove', 'removeDelivery');
        Route::post('/ads', 'saveAd');
        Route::post('/ads/{ad}/remove', 'removeAd');
    });
});

/* ---------- uploaded files, each checked in the controller ---------- */

Route::controller(MediaController::class)->prefix('/media')->name('media.')->group(function () {
    Route::get('/design/{job}', 'design')->name('design');
    Route::get('/payment/{invoice}', 'payment')->name('payment');
    Route::get('/feedback/{feedback}', 'feedback')->name('feedback');
    Route::get('/receipt/{expense}', 'receipt')->name('receipt');
});

/* ---------- team dashboard ---------- */

Route::post('/dashboard/login', [HomeController::class, 'login'])->middleware('throttle:30,1,staff-login')->name('dashboard.login');

Route::middleware('staff')->prefix('/dashboard')->group(function () {
    Route::get('/', [HomeController::class, 'show'])->name('dashboard');
    // Dedicated GET page route for every dashboard menu & submenu item.
    foreach ([
        'admin/overview' => 'adm',
        'admin/performance' => 'perf',
        'admin/members' => 'mem',
        'admin/kpi' => 'h-kpi',
        'admin/restrictions' => 'h-str',
        'admin/integrations' => 'intg',
        'admin/landing-page' => 'land',
        'admin/newsletter' => 'nl',
        'accounts/master' => 'master',
        'accounts/sub' => 'sub',
        'accounts/dues' => 'due',
        'sales/overview' => 'ov',
        'sales/leads' => 'leads',
        'sales/quotations' => 'quo',
        'sales/invoices' => 'inv',
        'sales/clients' => 'cli',
        'sales/marketing' => 'mkt',
        'sales/settings' => 'set',
        'content/overview' => 'c-ov',
        'content/tracking' => 'c-trk',
        'content/upload' => 'c-up',
        'content/roadmap' => 'c-plan',
        'content/calendar' => 'c-cal',
        'content/kpi' => 'c-kpi',
        'design/overview' => 'g-ov',
        'design/upload' => 'g-up',
        'design/roadmap' => 'g-plan',
        'design/kpi' => 'g-kpi',
        'reports' => 'rep',
        'system-guide' => 'guide',
    ] as $pagePath => $pageTab) {
        Route::get($pagePath, fn (StateBuilder $builder) => app(HomeController::class)->show($builder, $pageTab))
            ->name('dashboard.page.'.$pageTab);
    }
    Route::post('/logout', [HomeController::class, 'logout'])->name('dashboard.logout');
    Route::get('/state', [HomeController::class, 'refresh']);
    Route::post('/password', [HomeController::class, 'password']);
    Route::post('/email', [HomeController::class, 'email']);
    Route::post('/exported', [HomeController::class, 'exported']);

    // Shown in an iframe on the dashboard's guide tab, which only the admin has.
    Route::middleware('menu:admin')->get('/guide', fn () => response()->file(
        resource_path('guide/system-guide.html'),
        ['Content-Type' => 'text/html; charset=UTF-8'],
    ))->name('guide');

    Route::middleware('menu:sales')->group(function () {
        Route::controller(LeadController::class)->prefix('/leads')->group(function () {
            Route::post('/', 'store');
            Route::post('/import', 'import');
            Route::post('/{lead}/assign', 'assign');
            Route::post('/{lead}/status', 'status');
            Route::post('/{lead}/follow-up', 'followUp');
            Route::post('/{lead}/lost', 'lost');
            Route::post('/{lead}/note', 'note');
        });
        Route::controller(SalesController::class)->group(function () {
            Route::post('/quotations', 'storeQuotation');
            Route::post('/quotations/{quotation}', 'updateQuotation');
            Route::post('/quotations/{quotation}/send', 'sendQuotation');
            Route::post('/quotations/{quotation}/confirm', 'confirmQuotation');
            Route::post('/quotations/{quotation}/pay-later', 'payLater');
            Route::post('/quotations/{quotation}/lock', 'lock');
            Route::post('/quotations/{quotation}/cancel', 'cancel');
            Route::post('/invoices/{invoice}', 'updateInvoice');
            Route::post('/invoices/{invoice}/send', 'sendInvoice');
            Route::post('/invoices/{invoice}/remind', 'remind');
            Route::post('/invoices/{invoice}/record', 'recordPayment');
            Route::post('/invoices/{invoice}/confirm', 'confirmPayment');
            Route::post('/clients/{client}/welcome', 'welcome');
            Route::post('/clients/{client}/reset', 'resetPassword');
            Route::post('/renewals', 'renewed');
        });
        Route::post('/offer', [AdminController::class, 'offer']);
        Route::controller(CmsController::class)->prefix('/cms')->group(function () {
            Route::post('/', 'save');
            Route::post('/case-image', 'uploadCaseImage');
            Route::post('/hero-image', 'uploadHeroImage');
            Route::post('/hero-image/remove', 'removeHeroImage');
            Route::post('/subscribers/{subscriber}/remove', 'removeSubscriber');
        });
    });

    Route::controller(FinanceController::class)->group(function () {
        Route::middleware('menu:acc')->group(function () {
            Route::post('/transactions', 'transaction');
            Route::post('/expenses', 'expense');
            Route::post('/expenses/{expense}', 'updateExpense');
            Route::post('/expenses/{expense}/remove', 'removeExpense');
            Route::post('/payroll', 'payroll');
            Route::post('/account-lists', 'lists');
        });
        Route::middleware('menu:sales,acc')->group(function () {
            Route::post('/rates', 'rate');
            Route::post('/ads', 'storeAd');
            Route::post('/ads/{ad}', 'updateAd');
        });
    });

    Route::middleware('menu:design')->controller(DesignController::class)->prefix('/design')->group(function () {
        Route::post('/upload', 'upload');
        Route::post('/capacity', 'capacity');
        Route::post('/plan', 'autoPlan');
        Route::post('/plan/move', 'movePlan');
    });

    Route::middleware('menu:content')->controller(ContentController::class)->prefix('/videos')->group(function () {
        Route::post('/upload', 'upload');
        Route::post('/{job}/accept', 'accept');
        Route::post('/{job}/submit', 'submit');
        Route::post('/{job}/correction', 'correction');
        Route::post('/{job}/urgent', 'urgent');
        Route::post('/{job}/hold', 'hold');
    });

    Route::middleware('menu:admin')->group(function () {
        Route::post('/landing-link', [AdminController::class, 'newLandingLink']);
        Route::post('/invoices/{invoice}/write-off', [SalesController::class, 'writeOff']);
        Route::controller(AdminController::class)->group(function () {
            Route::post('/members', 'storeMember');
            Route::post('/members/{member}', 'updateMember');
            Route::post('/members/{member}/remove', 'removeMember');
            Route::post('/kpi', 'kpi');
            Route::post('/target', 'target');
            Route::post('/stage-days', 'stageDays');
            Route::post('/discipline', 'discipline');
            Route::post('/restrictions', 'restrict');
            Route::post('/restrictions/{restriction}/lift', 'liftRestriction');
            Route::post('/company', 'company');
            Route::post('/services', 'services');
            Route::post('/work-samples', 'workSamples');
            Route::post('/partners', 'partners');
        });
        Route::controller(RolePermissionController::class)->group(function () {
            Route::post('/roles', 'storeRole');
            Route::post('/roles/{role}', 'updateRole');
            Route::post('/roles/{role}/remove', 'destroyRole');
            Route::post('/permissions', 'storePermission');
            Route::post('/permissions/{permission}', 'updatePermission');
            Route::post('/permissions/{permission}/remove', 'destroyPermission');
        });
    });
});
