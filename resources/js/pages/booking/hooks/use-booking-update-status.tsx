import useAuthClinics from '@/hooks/use-auth-clinics';
import { router } from '@inertiajs/react';
import { Booking, BookingStatus } from '@/types';
import useImport from '@/hooks/use-import';
import { toast } from 'sonner';


export default function useBookingUpdateStatus() {
    const { authClinic } = useAuthClinics()
    const { tBooking } = useImport()

    const handleUpdateStatus = (booking: Booking, newStatus: string) => {
        if (!authClinic?.slug) return;
        router.patch(
            `/clinic/${authClinic?.slug}/booking/${booking.id}/status`,
            { status: newStatus },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(tBooking('status_updated'));
                },
                onError: () => {
                    toast.error(tBooking('status_update_failed'));
                },
            }
        );
    };
    return {
        handleUpdateStatus
    }
}
