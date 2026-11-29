<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Clinic;
use App\Models\ClinicType;
use App\Models\Patient;
use App\Models\Role;
use App\Models\Specialty;
use App\Models\User;
use App\Models\Visit;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class RedirectController extends Controller
{

    // Home Page
    public function home_page()
    {
       return Inertia::render('home/index');
        
    }

    // Redirect user after login
    public function redirect()
    {
        $user = Auth::user();

        switch ($user->role?->slug ?? '') {
            case 'admin':
                return redirect()->route('admin.website-settings.index');
            case 'doctor':
                return redirect()->route('clinics.overview');
            case 'user':
                return redirect()->route('user.dashboard');
            default:
                return redirect()->route('clinic.create.page');
        }
    }

    // admin Overview
    public function admin_overview(): Response
    {
        $today = Carbon::today();
        $startOfMonth = Carbon::now()->startOfMonth();

        $totalClinics = Clinic::count();
        $activeClinics = Clinic::where('is_active', true)->count();

        $stats = [
            'total_clinics' => $totalClinics,
            'active_clinics' => $activeClinics,
            'inactive_clinics' => $totalClinics - $activeClinics,
            'total_users' => User::count(),
            'users_this_month' => User::where('created_at', '>=', $startOfMonth)->count(),
            'total_patients' => Patient::count(),
            'total_bookings' => Booking::count(),
            'todays_bookings' => Booking::whereDate('appointment_date', $today)->count(),
            'total_visits' => Visit::count(),
            'total_specialties' => Specialty::count(),
            'total_clinic_types' => ClinicType::count(),
        ];

        $roleDistribution = Role::withCount('users')
            ->orderByDesc('users_count')
            ->get(['id', 'name', 'slug', 'type']);

        $bookingStatuses = [
            'confirmed' => Booking::where('status', 'confirmed')->count(),
            'pending' => Booking::where('status', 'pending')->count(),
            'completed' => Booking::where('status', 'completed')->count(),
            'cancelled' => Booking::where('status', 'cancelled')->count(),
        ];

        $recentClinics = Clinic::with([
            'clinicType:id,title_en,title_ar',
            'country:id,name_en,name_ar',
            'city:id,name_en,name_ar',
        ])
            ->latest('id')
            ->take(5)
            ->get(['id', 'name', 'slug', 'image', 'is_active', 'clinic_type_id', 'country_id', 'city_id', 'created_at']);

        $recentUsers = User::with('role:id,name,slug,type')
            ->latest('id')
            ->take(5)
            ->get(['id', 'name', 'email', 'avatar', 'role_id', 'created_at']);

        return Inertia::render('admin-overview/index', [
            'stats' => $stats,
            'role_distribution' => $roleDistribution,
            'booking_statuses' => $bookingStatuses,
            'recent_clinics' => $recentClinics,
            'recent_users' => $recentUsers,
        ]);
    }
}
