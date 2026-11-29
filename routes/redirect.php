<?php

use App\Http\Controllers\RedirectController;
use Illuminate\Support\Facades\Route;

Route::controller(RedirectController::class)->group(function () {

    Route::get("/", "home_page")->name('home');
    // redirect user after login
    Route::get('/redirect', 'redirect')->name('dashboard')->middleware("auth");
    // redirect to admin dashboard
    Route::get('/admin/dashboard', 'admin_overview')->name('admin.dashboard')->middleware('auth');
});
