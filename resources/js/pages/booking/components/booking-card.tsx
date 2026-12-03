import { Card, CardContent } from '@/components/ui/card';
import useImport from '@/hooks/use-import';
import { AlertCircle, CheckCircle2, Clock, DollarSign, MoreVertical, Pencil, Phone, Stethoscope, Trash2, UserCheck, UserX, XCircle } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Booking, BookingStatus } from '@/types';
import { Button } from '@/components/ui/button';
import useAuthClinics from '@/hooks/use-auth-clinics';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import DeleteDialog from '@/components/ui/delete-dialog';
import BookingCardActionMenu from './booking-card-action-menu';
import useBookingUpdateStatus from '../hooks/use-booking-update-status';

export default function BookingCard({ booking, index }: any) {
    const { t, tc, tBooking } = useImport()
    const [deletingBooking, setDeletingBooking] = useState<Booking | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const { authClinic } = useAuthClinics()
    const isRegistered = Boolean(booking.patient);
    const patientName = isRegistered ? `${booking.patient?.first_name} ${booking.patient?.last_name}` : booking.name || tBooking('unregistered_patient');
    const phone = booking.patient?.phone || booking.phone;
    const isCompleted = booking.status === 'completed';
    const isPending = booking.status === 'pending';
    const isConfirmed = booking.status === 'confirmed';

    const { handleUpdateStatus } = useBookingUpdateStatus()


    const getStatusBadge = (status: BookingStatus) => {
        switch (status) {
            case 'confirmed':
                return (
                    <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200">
                        {tBooking('status_confirmed')}
                    </Badge>
                );
            case 'completed':
                return (
                    <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200">
                        {tBooking('status_completed')}
                    </Badge>
                );
            case 'pending':
                return (
                    <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200">
                        {tBooking('status_pending')}
                    </Badge>
                );
            case 'cancelled':
                return (
                    <Badge className="bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border-red-200">
                        {tBooking('status_cancelled')}
                    </Badge>
                );
            case 'no_show':
                return (
                    <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-200">
                        {tBooking('status_no_show')}
                    </Badge>
                );
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };



    const getPaymentMethodLabel = (method?: string | null) => {
        switch (method) {
            case 'cash':
                return tBooking('payment_cash');
            case 'card':
                return tBooking('payment_card');
            case 'insurance':
                return tBooking('payment_insurance');
            case 'other':
                return tBooking('payment_other');
            default:
                return method || '';
        }
    };



    const handleDelete = () => {
        if (!deletingBooking || !authClinic.slug) return;

        setIsDeleting(true);
        router.delete(`/clinic/${authClinic.slug}/booking/${deletingBooking.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(tBooking('deleted_success'));
                setDeletingBooking(null);
            },
            onError: () => {
                toast.error(tBooking('delete_failed'));
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <>
            <Card
                className={`h-full min-w-0 overflow-hidden border-t-2 transition-all duration-200 hover:shadow-md ${isCompleted
                    ? 'border-t-blue-500 bg-blue-50/20 dark:bg-blue-950/10'
                    : isConfirmed
                        ? 'border-t-emerald-500'
                        : isPending
                            ? 'border-t-amber-500'
                            : 'border-t-gray-300 dark:border-t-gray-700'
                    }`}
            >
                <CardContent className="flex h-full flex-col gap-4 p-4">
                    {/* Header: appointment time and actions */}
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-18 min-w-19 flex-col items-center justify-center rounded-xl bg-muted px-3 py-2">
                                <Clock className="mb-1 h-4 w-4 text-primary" />
                                <span className="text-sm font-bold tabular-nums">
                                    {booking.appointment_time}
                                </span>
                                 <span className="text-sm font-bold tabular-nums">
                                    {booking?.queue_number}
                                </span>
                            </div>

                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="wrap-break-word font-semibold text-foreground">
                                        {patientName}
                                    </h4>
                                    {getStatusBadge(booking.status)}
                                </div>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    {isRegistered
                                        ? booking.patient?.patient_number
                                            ? `${tBooking('patient_number')}: ${booking.patient.patient_number}`
                                            : tBooking('registered_patient')
                                        : tBooking('walk_in_unregistered')}
                                </p>
                            </div>
                        </div>


                        <BookingCardActionMenu
                            booking={booking}
                            setDeletingBooking={setDeletingBooking}
                            setShowDeleteDialog={setShowDeleteDialog}
                        />
                    </div>

                    {/* Patient details */}
                    <div className="space-y-3 rounded-lg border bg-card p-3">
                        {phone && (
                            <a
                                href={`tel:${phone}`}
                                className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                            >
                                <Phone className="h-4 w-4 shrink-0" />
                                <span className="break-all">{phone}</span>
                            </a>
                        )}

                        {booking.doctor && (
                            <div className="flex min-w-0 items-center gap-2 text-sm">
                                <Stethoscope className="h-4 w-4 shrink-0 text-primary" />
                                <span className="truncate">
                                    {booking.doctor.name}
                                </span>
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline">
                                {booking.type === 'new'
                                    ? tBooking('type_new')
                                    : tBooking('type_follow_up')}
                            </Badge>

                            {booking.amount != null && (
                                <Badge variant="secondary" className="gap-1">
                                    <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                                    {booking.amount}
                                    {booking.payment_method && (
                                        <span>
                                            · {getPaymentMethodLabel(booking.payment_method)}
                                        </span>
                                    )}
                                </Badge>
                            )}
                        </div>
                    </div>

                    {/* Notes */}
                    {booking.notes && (
                        <p className="line-clamp-3 rounded-md bg-muted/60 p-3 text-sm italic text-muted-foreground">
                            “{booking.notes}”
                        </p>
                    )}

                    {/* Actions: anchored at the bottom */}
                    <div className="mt-auto border-t pt-3">
                        {isPending && (
                            <div className="grid grid-cols-2 gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="min-w-0 border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400"
                                    onClick={() => handleUpdateStatus(booking, 'confirmed')}
                                >
                                    <UserCheck className="me-1 h-4 w-4 shrink-0" />
                                    <span className="truncate">
                                        {tBooking('confirm_arrival')}
                                    </span>
                                </Button>

                                <Button
                                    size="sm"
                                    className="min-w-0 bg-blue-600 text-white hover:bg-blue-700"
                                    onClick={() => handleUpdateStatus(booking, 'completed')}
                                >
                                    <CheckCircle2 className="me-1 h-4 w-4 shrink-0" />
                                    <span className="truncate">
                                        {tBooking('mark_completed')}
                                    </span>
                                </Button>
                            </div>
                        )}

                        {isConfirmed && (
                            <Button
                                size="sm"
                                className="w-full bg-blue-600 text-white hover:bg-blue-700"
                                onClick={() => handleUpdateStatus(booking, 'completed')}
                            >
                                <CheckCircle2 className="me-2 h-4 w-4" />
                                {tBooking('mark_completed')}
                            </Button>
                        )}

                        {isCompleted && (
                            <div className="flex items-center justify-center gap-2 rounded-md bg-blue-50 py-2 text-sm font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                                <CheckCircle2 className="h-4 w-4" />
                                {tBooking('status_completed')}
                            </div>
                        )}

                        {!isPending && !isConfirmed && !isCompleted && (
                            <p className="py-2 text-center text-sm text-muted-foreground">
                                {getStatusBadge(booking.status)}
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Delete confirmation */}
            {/* <Dialog
            open={Boolean(deletingBooking)}
            onOpenChange={(open) => {
                if (!open && !isDeleting) {
                    setDeletingBooking(null);
                }
            }}
        >
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-destructive">
                        <AlertCircle className="h-5 w-5" />
                        {t('bookings.delete', 'Delete Booking')}
                    </DialogTitle>

                    <DialogDescription>
                        {t(
                            'bookings.delete_confirm',
                            'Are you sure you want to delete this booking? This action cannot be undone.'
                        )}
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter className="gap-2">
                    <Button
                        variant="outline"
                        onClick={() => setDeletingBooking(null)}
                        disabled={isDeleting}
                    >
                        {tc('cancel')}
                    </Button>

                    <Button
                        variant="destructive"
                        onClick={handleDelete}
                        disabled={isDeleting}
                    >
                        {isDeleting
                            ? tc('deleting')
                            : tc('delete')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog> */}

            <DeleteDialog
                showDeleteDialog={showDeleteDialog}
                setshowDeleteDialog={setShowDeleteDialog}
                handleDelete={handleDelete}
            />
        </>

    )
}
