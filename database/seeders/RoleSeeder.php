<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [
            [
                'name' => 'Admin / مدير النظام',
                'slug' => 'admin',
                'type' => 'system',
            ],
            [
                'name' => 'Doctor / دكتور',
                'slug' => 'doctor',
                'type' => 'clinic',
            ],
            [
                'name' => 'Nurse / ممرض',
                'slug' => 'nurse',
                'type' => 'clinic',
            ],
            [
                'name' => 'Receptionist / موظف استقبال',
                'slug' => 'receptionist',
                'type' => 'clinic',
            ],
            [
                'name' => 'Patient / مريض',
                'slug' => 'patient',
                'type' => 'system',
            ],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(
                ['slug' => $role['slug']],
                $role
            );
        }
    }
}
