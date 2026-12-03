<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Clinic;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;

class BookingService
{
    public function getClinicBookings(
        Clinic $clinic,
        ?string $search = null,
        ?string $status = null,
        ?string $type = null,
        ?string $date = null,
        int $perPage = 10
    ): LengthAwarePaginator {
        return $clinic->bookings()
            ->with(['patient', 'doctor'])
            ->when($search, function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('notes', 'like', "%{$search}%")
                        ->orWhere('booked_by', 'like', "%{$search}%")
                        ->orWhereHas('patient', function ($pq) use ($search) {
                            $pq->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%")
                                // ->orWhere('patient_number', 'like', "%{$search}%")
                                ->orWhere('phone', 'like', "%{$search}%");
                        });
                });
            })
            ->when($status && $status !== 'all', function ($query) use ($status) {
                $query->where('status', $status);
            })
            ->when($type && $type !== 'all', function ($query) use ($type) {
                $query->where('type', $type);
            })
            ->when($date, function ($query) use ($date) {
                $query->whereDate('appointment_date', $date);
            })
            ->orderBy('appointment_date', 'desc')
            ->orderBy('appointment_time', 'asc')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function createBooking(Clinic $clinic, array $data): Booking
    {
        $lastQueue = $this->getLastQueueForClinic($clinic->id, $data['appointment_date']);
        $booking = new Booking;
        $booking->clinic_id = $clinic->id;
        $booking->patient_id = ! empty($data['patient_id']) ? $data['patient_id'] : null;
        $booking->name = ! empty($data['name']) ? $data['name'] : null;
        $booking->phone = ! empty($data['phone']) ? $data['phone'] : null;
        $booking->doctor_id = ! empty($data['doctor_id']) ? $data['doctor_id'] : null;
        $booking->queue_number = ($lastQueue ?? 0) + 1;
        $booking->appointment_date = $data['appointment_date'];
        $booking->appointment_time = $data['appointment_time'];
        $booking->type = $data['type'] ?? 'new';
        $booking->status = $data['status'] ?? 'pending';
        $booking->booking_source = $data['booking_source'] ?? 'reception';
        $booking->booked_by = $data['booked_by'] ?? Auth::user()?->name ?? 'Reception';
        $booking->payment_method = $data['payment_method'] ?? 'cash';
        $booking->amount = $data['amount'] ?? 0;
        $booking->notes = $data['notes'] ?? null;

        $booking->save();

        return $booking->load(['patient', 'doctor']);
    }

    public function updateBooking(Booking $booking, array $data): Booking
    {
        $booking->patient_id = ! empty($data['patient_id']) ? $data['patient_id'] : null;
        $booking->name = ! empty($data['name']) ? $data['name'] : null;
        $booking->phone = ! empty($data['phone']) ? $data['phone'] : null;
        $booking->doctor_id = ! empty($data['doctor_id']) ? $data['doctor_id'] : null;
        $booking->appointment_date = $data['appointment_date'];
        $booking->appointment_time = $data['appointment_time'];
        $booking->type = $data['type'] ?? 'new';
        if (isset($data['status'])) {
            $booking->status = $data['status'];
        }
        if (isset($data['booking_source'])) {
            $booking->booking_source = $data['booking_source'];
        }
        if (isset($data['booked_by'])) {
            $booking->booked_by = $data['booked_by'];
        }
        if (isset($data['payment_method'])) {
            $booking->payment_method = $data['payment_method'];
        }
        if (isset($data['amount'])) {
            $booking->amount = $data['amount'];
        }
        $booking->notes = $data['notes'] ?? null;

        $booking->save();

        return $booking->load(['patient', 'doctor']);
    }

    public function updateBookingStatus(Booking $booking, string $status): Booking
    {
        $booking->status = $status;
        $booking->save();

        return $booking->load(['patient', 'doctor']);
    }

    public function deleteBooking(Booking $booking): ?bool
    {
        return $booking->delete();
    }

    public function getClinicTodayBookings(
        Clinic|string $clinic,
        ?string $search = null,
        ?string $status = null,
        ?string $type = null,
        ?string $doctorId = null,
        int $perPage = 10
    ): LengthAwarePaginator {
        $clinicModel = is_string($clinic)
            ? Clinic::where('slug', $clinic)->firstOrFail()
            : $clinic;

        return $clinicModel->bookings()
            ->with(['patient', 'doctor'])
            ->whereDate('appointment_date', Carbon::today())
            ->when($search, function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('notes', 'like', "%{$search}%")
                        ->orWhere('booked_by', 'like', "%{$search}%")
                        ->orWhereHas('patient', function ($pq) use ($search) {
                            $pq->where('first_name', 'like', "%{$search}%")
                                ->orWhere('last_name', 'like', "%{$search}%")
                                // ->orWhere('patient_number', 'like', "%{$search}%")
                                ->orWhere('phone', 'like', "%{$search}%");
                        })
                        ->orWhereHas('doctor', function ($dq) use ($search) {
                            $dq->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when($status && $status !== 'all', function ($query) use ($status) {
                $query->where('status', $status);
            })
            ->when($type && $type !== 'all', function ($query) use ($type) {
                $query->where('type', $type);
            })
            ->when($doctorId && $doctorId !== 'all', function ($query) use ($doctorId) {
                $query->where('doctor_id', $doctorId);
            })
            // ->orderBy('appointment_time', 'asc')
            ->orderBy('queue_number', 'asc')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();
    }



    public function getLastQueueForClinic($clinicId,$appointment_date){
       return Booking::where('clinic_id' , $clinicId)
                 ->whereDate('appointment_date' , $appointment_date)
                 ->lockForUpdate()
                 ->max('queue_number');
    }
}
