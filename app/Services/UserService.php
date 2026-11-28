<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;

class UserService
{
    public function __construct(protected CloudinaryService $cloudinary_service) {}

    public function getAllUsers(): Collection
    {
        return User::select(['id', 'name', 'email', 'phone', 'avatar'])
            ->orderBy('name', 'asc')
            ->get();
    }

    public function getPaginatedUsers(?string $search = null, ?int $roleId = null, int $perPage = 12): LengthAwarePaginator
    {
        return User::with('role')
            ->when($search, function ($query, string $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->when($roleId, fn ($query, int $roleId) => $query->where('role_id', $roleId))
            ->orderBy('id', 'desc')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * @return array{total: int, with_role: int, without_role: int}
     */
    public function getUserStats(): array
    {
        $total = User::count();
        $withRole = User::whereNotNull('role_id')->count();

        return [
            'total' => $total,
            'with_role' => $withRole,
            'without_role' => $total - $withRole,
        ];
    }

    public function createUser(array $data): User
    {
        return User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'phone' => $data['phone'] ?? null,
            'role_id' => $data['role_id'] ?? null,
        ]);
    }

    public function updateProfile(User $user, array $data): User
    {
        if (! empty($data['remove_avatar'])) {
            if ($user->avatar_public_id) {
                $this->cloudinary_service->deleteFromCloudinary($user->avatar_public_id);
            }
            $user->avatar = null;
            $user->avatar_public_id = null;
        } elseif (isset($data['avatar']) && $data['avatar'] instanceof UploadedFile) {
            if ($user->avatar_public_id) {
                $this->cloudinary_service->deleteFromCloudinary($user->avatar_public_id);
            }
            $uploaded = $this->cloudinary_service->uploadToCloudinary($data['avatar'], 'avatars');
            if ($uploaded) {
                $user->avatar = $uploaded['url'];
                $user->avatar_public_id = $uploaded['public_id'];
            }
        }

        if (isset($data['name'])) {
            $user->name = $data['name'];
        }

        if (isset($data['email'])) {
            $user->email = $data['email'];
        }

        if (array_key_exists('phone', $data)) {
            $user->phone = ! empty($data['phone']) ? $data['phone'] : null;
        }

        if (! empty($data['password'])) {
            $user->password = Hash::make($data['password']);
        }

        $user->save();

        return $user;
    }

    public function updateUser(User $user, array $data): User
    {
        if (isset($data['name'])) {
            $user->name = $data['name'];
        }

        if (isset($data['email'])) {
            $user->email = $data['email'];
        }

        if (array_key_exists('phone', $data)) {
            $user->phone = ! empty($data['phone']) ? $data['phone'] : null;
        }

        if (! empty($data['password'])) {
            $user->password = Hash::make($data['password']);
        }

        if (! empty($data['role_id'])) {
            $user->role_id = $data['role_id'];
        }

        $user->save();

        return $user;
    }
}
