<?php

namespace App\Services;

use App\Models\Clinic;
use App\Models\Patient;
use App\Models\PatientFieldValue;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class PatientService
{
    // public function getClinicPatients(Clinic $clinic, ?string $search = null, ?string $gender = null, ?string $status = null, int $perPage = 10): LengthAwarePaginator
    // {
    //     return $clinic->patients()
    //         ->with(['fieldValues.field'])

    //         ->when($search, function ($query) use ($search) {
    //             $query->where(function ($q) use ($search) {
    //                 $q->where('first_name', 'like', "%{$search}%")
    //                     ->orWhere('last_name', 'like', "%{$search}%")
    //                     ->orWhere('patient_number', 'like', "%{$search}%")
    //                     ->orWhere('phone', 'like', "%{$search}%");
    //             });
    //         })

    //         ->when($gender && $gender !== 'all', function ($query) use ($gender) {
    //             $query->where('gender', $gender);
    //         })

    //         ->when($status && $status !== 'all', function ($query) use ($status) {
    //             $query->where('is_active', $status === 'active');
    //         })

    //         ->orderByDesc('id')
    //         ->paginate($perPage)
    //         ->withQueryString();
    // }


    public function getClinicPatients(
        Clinic $clinic,
        ?string $search = null,
        ?string $gender = null,
        ?string $status = null,
        int $perPage = 10
    ): LengthAwarePaginator {
        return $clinic->patients()
            ->with(['fieldValues.field'])

            ->when($search, function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('patients.first_name', 'like', "%{$search}%")
                        ->orWhere('patients.last_name', 'like', "%{$search}%")
                        // ->orWhere('patients.patient_number', 'like', "%{$search}%")
                        ->orWhere('patients.phone', 'like', "%{$search}%");
                });
            })

            ->when($gender && $gender !== 'all', function ($query) use ($gender) {
                $query->where('patients.gender', $gender);
            })

            ->when($status && $status !== 'all', function ($query) use ($status) {
                $query->where('patients.is_active', $status === 'active');
            })

            ->orderByDesc('patients.id')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function generatePatientNumber(Clinic $clinic): string
    {
        $count = $clinic->patients()->count() + 1;
        return 'PAT-' . str_pad((string) $count, 5, '0', STR_PAD_LEFT);
    }

    public function createPatient(Clinic $clinic, array $data): Patient
    {
        return DB::transaction(function () use ($clinic, $data) {


            // Lock clinic to prevent duplicate file numbers
            $clinic = Clinic::query()
                ->whereKey($clinic->id)
                ->lockForUpdate()
                ->firstOrFail();



            $patient = new Patient;
            // $patient->patient_number = ! empty($data['patient_number']) ? $data['patient_number'] : $this->generatePatientNumber($clinic);
            $patient->first_name = $data['first_name'];
            $patient->last_name = $data['last_name'];
            $patient->gender = $data['gender'] ?? null;
            $patient->date_of_birth = $data['date_of_birth'] ?? null;
            $patient->phone = $data['phone'] ?? null;
            $patient->secondary_phone = $data['secondary_phone'] ?? null;
            $patient->address = $data['address'] ?? null;
            $patient->emergency_contact_name = $data['emergency_contact_name'] ?? null;
            $patient->emergency_contact_phone = $data['emergency_contact_phone'] ?? null;
            $patient->emergency_contact_relation = $data['emergency_contact_relation'] ?? null;
            $patient->blood_type = $data['blood_type'] ?? null;
            $patient->notes = $data['notes'] ?? null;
            $patient->marital_status = $data['marital_status'] ?? null;
            $patient->is_active = isset($data['is_active']) ? filter_var($data['is_active'], FILTER_VALIDATE_BOOLEAN) : true;

            $patient->save();
            // attach the patient to the clinic
            // $clinic->patients()->attach($patient->id);
            $clinic->patients()->attach($patient->id, [
                'file_number' => $data['file_number']
                    ?? $this->generateClinicFileNumber($clinic),

                'status' => $data['status'] ?? 'active',

                'registered_at' => now(),

                'notes' => $data['clinic_notes'] ?? null,
            ]);



            if (! empty($data['custom_fields']) && is_array($data['custom_fields'])) {
                $this->saveCustomFieldValues($patient, $data['custom_fields']);
            }

            return $patient;
        });
    }

    public function updatePatient(Patient $patient, array $data): Patient
    {
        return DB::transaction(function () use ($patient, $data) {

            if (!empty($data['patient_number'])) {
                $patient->patient_number = $data['patient_number'];
            }

            $patient->first_name = $data['first_name'];
            $patient->last_name = $data['last_name'];
            $patient->gender = $data['gender'] ?? null;
            $patient->date_of_birth = $data['date_of_birth'] ?? null;
            $patient->phone = $data['phone'] ?? null;
            $patient->secondary_phone = $data['secondary_phone'] ?? null;
            $patient->address = $data['address'] ?? null;
            $patient->emergency_contact_name = $data['emergency_contact_name'] ?? null;
            $patient->emergency_contact_phone = $data['emergency_contact_phone'] ?? null;
            $patient->emergency_contact_relation = $data['emergency_contact_relation'] ?? null;
            $patient->blood_type = $data['blood_type'] ?? null;
            $patient->notes = $data['notes'] ?? null;
            $patient->marital_status = $data['marital_status'] ?? null;

            if (isset($data['is_active'])) {
                $patient->is_active = filter_var(
                    $data['is_active'],
                    FILTER_VALIDATE_BOOLEAN
                );
            }

            $patient->save();

            if (isset($data['custom_fields']) && is_array($data['custom_fields'])) {
                $this->saveCustomFieldValues(
                    $patient,
                    $data['custom_fields']
                );
            }

            return $patient;
        });
    }

    public function deletePatient(Patient $patient): ?bool
    {
        return $patient->delete();
    }

    public function togglePatientStatus(Patient $patient): Patient
    {
        $patient->is_active = ! $patient->is_active;
        $patient->save();

        return $patient;
    }

    protected function saveCustomFieldValues(Patient $patient, array $customFields): void
    {
        foreach ($customFields as $fieldId => $value) {
            if (is_array($value)) {
                $value = json_encode(array_values($value));
            } elseif ($value !== null) {
                $value = (string) $value;
            }

            if ($value === null || $value === '') {
                PatientFieldValue::where('patient_id', $patient->id)
                    ->where('patient_field_id', $fieldId)
                    ->delete();
            } else {
                PatientFieldValue::updateOrCreate(
                    [
                        'patient_id' => $patient->id,
                        'patient_field_id' => $fieldId,
                    ],
                    [
                        'value' => $value,
                    ]
                );
            }
        }
    }


    public function generateClinicFileNumber(Clinic $clinic): string
    {
        $count = $clinic->patients()->count() + 1;

        return 'FILE-' . str_pad(
            (string) $count,
            5,
            '0',
            STR_PAD_LEFT
        );
    }
}
