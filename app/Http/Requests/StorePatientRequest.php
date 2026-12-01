<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePatientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
        
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'gender' => ['nullable', 'string', 'in:male,female,other'],
            'date_of_birth' => ['nullable', 'date'],
            'phone' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('patients', 'phone'),
            ],
            'secondary_phone' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string'],
            'emergency_contact_name' => ['nullable', 'string', 'max:255'],
            'emergency_contact_phone' => ['nullable', 'string', 'max:255'],
            'emergency_contact_relation' => ['nullable', 'string', 'max:255'],
            'blood_type' => ['nullable', 'string', 'in:A+,A-,B+,B-,AB+,AB-,O+,O-'],
            'notes' => ['nullable', 'string'],
            'marital_status' => ['nullable', 'string', 'in:single,married,divorced,widowed'],
            'is_active' => ['nullable', 'boolean'],
            'custom_fields' => ['nullable', 'array'],
        ];
    }

     public function messages(): array
    {
        return [
            // 'phone.unique' => 'This phone number is already registered.',
            'phone.unique' => 'phone-registed',
        ];
    }
}
