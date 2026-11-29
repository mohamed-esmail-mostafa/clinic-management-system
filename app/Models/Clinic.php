<?php

namespace App\Models;

use Database\Factories\ClinicFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Clinic extends Model
{
    /** @use HasFactory<ClinicFactory> */
    use HasFactory;

    protected $fillable = [
        'country_id',
        'governorate_id',
        'city_id',
        'clinic_type_id',
        'name',
        'slug',
        'image',
        'public_id',
        'phone',
        'address',
        'description',
        'latitude',
        'longitude',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
        ];
    }

    public function clinicType(): BelongsTo
    {
        return $this->belongsTo(ClinicType::class);
    }

    public function country(): BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    public function governorate(): BelongsTo
    {
        return $this->belongsTo(Governorate::class);
    }

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class);
    }

    public function clinicUsers(): HasMany
    {
        return $this->hasMany(ClinicUser::class);
    }

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'clinic_users')
            ->withPivot('role_id')
            ->withTimestamps();
    }

    public function specialties(): BelongsToMany
    {
        return $this->belongsToMany(Specialty::class, 'clinic_specialties')
            ->withTimestamps();
    }



    // public function patients()
    // {
    //     return $this->belongsToMany(
    //         Patient::class,
    //         'clinic_patients',
    //         'clinic_id',
    //         'patient_id'
    //     )->withTimestamps();
    // }

    public function patients()
    {
        return $this->belongsToMany(
            Patient::class,
            'clinic_patients',
            'clinic_id',
            'patient_id'
        )
            ->withPivot([
                'id',
                'file_number',
                'status',
                'registered_at',
                'notes',
            ])
            ->withTimestamps();
    }

    public function medications(): HasMany
    {
        return $this->hasMany(Medication::class);
    }

    public function visits(): HasMany
    {
        return $this->hasMany(Visit::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function patientFields(): HasMany
    {
        return $this->hasMany(PatientFields::class)->orderBy('sort_order', 'asc');
    }

    public function visitFields(): HasMany
    {
        return $this->hasMany(VisitField::class)->orderBy('sort_order', 'asc');
    }

    public function phones(): HasMany
    {
        return $this->hasMany(ClinicPhone::class);
    }

    public function workingHours(): HasMany
    {
        return $this->hasMany(ClinicWorkingHour::class)
            ->orderBy('day_of_week', 'asc')
            ->orderBy('start_time', 'asc')
            ->orderBy('sort_order', 'asc');
    }
}
