<?php

namespace App\Services;

use App\Models\Clinic;
use App\Models\ClinicUser;
use App\Models\Role;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

class ClinicService
{
    public function __construct(
        protected CloudinaryService $cloudinary_service, 
        protected RoleService $role_service
    ) {}

    public function getAllClinics(?string $search = null, int $perPage = 12): LengthAwarePaginator
    {
        return Clinic::with(['country', 'governorate', 'city', 'clinicType', 'specialties', 'clinicUsers.user', 'clinicUsers.role'])
            ->when($search, function ($query, string $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('address', 'like', "%{$search}%");
                });
            })
            ->orderBy('id', 'desc')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * @return array{total: int, active: int, inactive: int}
     */
    public function getClinicStats(): array
    {
        $total = Clinic::count();
        $active = Clinic::where('is_active', true)->count();

        return [
            'total' => $total,
            'active' => $active,
            'inactive' => $total - $active,
        ];
    }

    public function createClinic(array $data, ?User $user = null): Clinic
    {
        $imageUrl = null;
        $publicId = null;

        if (isset($data['image']) && $data['image'] instanceof UploadedFile) {
            $uploadResult = $this->cloudinary_service->uploadToCloudinary($data['image'], 'clinics');
            if ($uploadResult) {
                $imageUrl = $uploadResult['url'];
                $publicId = $uploadResult['public_id'];
            }
        } elseif (isset($data['image']) && is_string($data['image'])) {
            $imageUrl = $data['image'];
        }

        $clinic = new Clinic;
        $clinic->country_id = $data['country_id'] ?? null;
        $clinic->governorate_id = $data['governorate_id'] ?? null;
        $clinic->city_id = $data['city_id'] ?? null;
        $clinic->clinic_type_id = $data['clinic_type_id'] ?? null;
        $clinic->name = $data['name'];
        $clinic->slug = $this->generateSlug($data['name']);
        $clinic->image = $imageUrl;
        $clinic->public_id = $publicId;
        $clinic->phone = $data['phone'] ?? null;
        $clinic->address = $data['address'] ?? null;
        $clinic->description = $data['description'] ?? null;
        $clinic->latitude = $data['latitude'] ?? null;
        $clinic->longitude = $data['longitude'] ?? null;
        $clinic->is_active = $data['is_active'] ?? true;
        $clinic->save();

        // Sync specialties if provided
        if (! empty($data['specialty_ids']) && is_array($data['specialty_ids'])) {
            $clinic->specialties()->sync($data['specialty_ids']);
        }

        // Attach user to clinic_users if user provided and user has no clinic yet
        if ($user) {
            $dockerRole = $this->role_service->getRole('doctor');
            $existingAssociation = ClinicUser::where('user_id', $user->id)->first();
            if (! $existingAssociation) {
                $dockerRole = $this->role_service->getRole('doctor');
                ClinicUser::create([
                    'clinic_id' => $clinic->id,
                    'user_id' => $user->id,
                    'role_id' => $dockerRole->id,
                ]);

                User::where('id', $user->id)->update([
                    'role_id' => $dockerRole->id,
                ]);
            }
        }

        return $clinic;
    }

    public function updateClinic(Clinic $clinic, array $data): bool
    {
        $name = $data['name'];
        $slug = $clinic->slug;

        if ($name !== $clinic->name) {
            $baseSlug = Str::slug($name);
            $slug = $baseSlug;
            $counter = 1;

            while (Clinic::where('slug', $slug)->where('id', '!=', $clinic->id)->exists()) {
                $slug = $baseSlug . '-' . $counter;
                $counter++;
            }
        }

        if (isset($data['image']) && $data['image'] instanceof UploadedFile) {
            if ($clinic->public_id) {
                $this->cloudinary_service->deleteFromCloudinary($clinic->public_id);
            }
            $uploadResult = $this->cloudinary_service->uploadToCloudinary($data['image'], 'clinics');
            if ($uploadResult) {
                $clinic->image = $uploadResult['url'];
                $clinic->public_id = $uploadResult['public_id'];
            }
        }

        $clinic->country_id = array_key_exists('country_id', $data) ? $data['country_id'] : $clinic->country_id;
        $clinic->governorate_id = array_key_exists('governorate_id', $data) ? $data['governorate_id'] : $clinic->governorate_id;
        $clinic->city_id = array_key_exists('city_id', $data) ? $data['city_id'] : $clinic->city_id;
        if (array_key_exists('clinic_type_id', $data)) {
            $clinic->clinic_type_id = $data['clinic_type_id'];
        }
        $clinic->name = $name;
        $clinic->slug = $slug;
        $clinic->phone = array_key_exists('phone', $data) ? $data['phone'] : $clinic->phone;
        $clinic->address = array_key_exists('address', $data) ? $data['address'] : $clinic->address;
        $clinic->description = array_key_exists('description', $data) ? $data['description'] : $clinic->description;
        $clinic->latitude = array_key_exists('latitude', $data) ? $data['latitude'] : $clinic->latitude;
        $clinic->longitude = array_key_exists('longitude', $data) ? $data['longitude'] : $clinic->longitude;
        if (isset($data['is_active'])) {
            $clinic->is_active = $data['is_active'];
        }

        $updated = $clinic->save();

        if (isset($data['specialty_ids']) && is_array($data['specialty_ids'])) {
            $clinic->specialties()->sync($data['specialty_ids']);
        }

        return $updated;
    }

    public function deleteClinic(Clinic $clinic): ?bool
    {
        return $clinic->delete();
    }

    public function toggleClinicStatus(Clinic $clinic): Clinic
    {
        $clinic->update([
            'is_active' => ! $clinic->is_active,
        ]);

        return $clinic;
    }

    public function addUserToClinic(Clinic $clinic, int $userId, int $roleId): ClinicUser
    {
        User::where('id', $userId)->update([
            'role_id' => $roleId,
        ]);

        return ClinicUser::updateOrCreate(
            [
                'clinic_id' => $clinic->id,
                'user_id' => $userId,
            ],
            [
                'role_id' => $roleId,
            ]
        );
    }

    public function removeUserFromClinic(Clinic $clinic, int $userId): bool
    {
        return (bool) ClinicUser::where('clinic_id', $clinic->id)
            ->where('user_id', $userId)
            ->delete();
    }

    public function getClinic(string $slug): Clinic
    {
        return Clinic::with(['country', 'governorate', 'city', 'clinicType', 'specialties'])
            ->where('slug', $slug)
            ->firstOrFail();
    }

    public function getClinicEmployees(Clinic $clinic): Collection
    {
        return ClinicUser::with(['user', 'role'])
            ->where('clinic_id', $clinic->id)
            ->latest('id')
            ->get();
    }


// public function getClinicEmployees(
//     Clinic $clinic,
//     array $columns = ['id', 'clinic_id', 'user_id', 'role_id'],
//     array $relations = [
//         'user:id,name,email,phone',
//         'role:id,name',
//     ],
//     ?string $search = null,
//     array $searchColumns = ['name', 'email', 'phone'],
//     ?int $roleId = null,
//     int $perPage = 10
// ) {
//     return $clinic->clinicUsers()
//         ->select($columns)
//         ->with($relations)
//         ->when($roleId, function ($query) use ($roleId) {
//             $query->where('role_id', $roleId);
//         })
//         ->when($search && $searchColumns, function ($query) use ($search, $searchColumns) {
//             $query->whereHas('user', function ($q) use ($search, $searchColumns) {
//                 $q->where(function ($subQuery) use ($search, $searchColumns) {
//                     foreach ($searchColumns as $column) {
//                         $subQuery->orWhere($column, 'LIKE', "%{$search}%");
//                     }
//                 });
//             });
//         })
//         ->paginate($perPage)
//         ->withQueryString();
// }


    public function updateClinicUserRole(Clinic $clinic, int $userId, int $roleId): bool
    {
        User::where('id', $userId)->update([
            'role_id' => $roleId,
        ]);

        return (bool) ClinicUser::where('clinic_id', $clinic->id)
            ->where('user_id', $userId)
            ->update([
                'role_id' => $roleId,
            ]);
    }


    private function generateSlug(string $name): string
    {
        $baseSlug = mb_strtolower(
            preg_replace('/[^\p{Arabic}\p{L}\p{N}]+/u', '-', $name),
            'UTF-8'
        );

        $baseSlug = trim($baseSlug, '-');

        $slug = $baseSlug;
        $counter = 1;

        while (Clinic::where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . $counter;
            $counter++;
        }

        return $slug;
    }


    public function getClinicPatients(
        string $slug ,
        ?string $search = null,
        ?string $gender = null,
        ?string $status = null, 
        array $relations =[], 
        array $columns = ["*"] , 
        array $counts =[]){
       return $this->getClinic($slug)
            ->patients()
            ->select($columns)
             ->when($search, function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('patients.first_name', 'like', "%{$search}%")
                        ->orWhere('patients.last_name', 'like', "%{$search}%")
                        ->orWhere('patients.phone', 'like', "%{$search}%");
                });
            })

            ->when($gender && $gender !== 'all', function ($query) use ($gender) {
                $query->where('patients.gender', $gender);
            })

            ->when($status && $status !== 'all', function ($query) use ($status) {
                $query->where('patients.is_active', $status === 'active');
            })
            ->with($relations)
            ->withCount($counts)
            ->paginate(10)
            ->withQueryString();   
    }


 
}
