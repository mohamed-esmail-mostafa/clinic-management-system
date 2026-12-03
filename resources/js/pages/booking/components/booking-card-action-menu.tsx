import React from 'react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import useImport from '@/hooks/use-import';
import { MoreVertical, Clock, UserCheck, CheckCircle2, UserX, XCircle, Trash2 } from 'lucide-react';
import { Booking } from '@/types';
import useBookingUpdateStatus from '../hooks/use-booking-update-status';


type Props = {
    booking: Booking,
    setDeletingBooking: any,
    setShowDeleteDialog: any
}
export default function BookingCardActionMenu({ booking, setDeletingBooking, setShowDeleteDialog }: Props) {
    const { tBooking } = useImport()
    const { handleUpdateStatus } = useBookingUpdateStatus()
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    aria-label={tBooking('actions')}
                >
                    <MoreVertical className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48">
                {booking.status !== 'pending' && (
                    <DropdownMenuItem
                        onClick={() => handleUpdateStatus(booking, 'pending')}
                    >
                        <Clock className="me-2 h-4 w-4 text-amber-500" />
                        {tBooking('set_pending')}
                    </DropdownMenuItem>
                )}

                {booking.status !== 'confirmed' && (
                    <DropdownMenuItem
                        onClick={() => handleUpdateStatus(booking, 'confirmed')}
                    >
                        <UserCheck className="me-2 h-4 w-4 text-emerald-500" />
                        {tBooking('set_confirmed')}
                    </DropdownMenuItem>
                )}

                {booking.status !== 'completed' && (
                    <DropdownMenuItem
                        onClick={() => handleUpdateStatus(booking, 'completed')}
                    >
                        <CheckCircle2 className="me-2 h-4 w-4 text-blue-500" />
                        {tBooking('set_completed')}
                    </DropdownMenuItem>
                )}

                {booking.status !== 'no_show' && (
                    <DropdownMenuItem
                        onClick={() => handleUpdateStatus(booking, 'no_show')}
                    >
                        <UserX className="me-2 h-4 w-4" />
                        {tBooking('set_no_show')}
                    </DropdownMenuItem>
                )}

                {booking.status !== 'cancelled' && (
                    <DropdownMenuItem
                        onClick={() => handleUpdateStatus(booking, 'cancelled')}
                    >
                        <XCircle className="me-2 h-4 w-4 text-red-500" />
                        {tBooking('cancel')}
                    </DropdownMenuItem>
                )}

                <DropdownMenuSeparator />

                <DropdownMenuItem
                    onClick={() => {
                        setDeletingBooking(booking)
                        setShowDeleteDialog(true)
                    }}
                    className="text-destructive focus:text-destructive"
                >
                    <Trash2 className="me-2 h-4 w-4" />
                    {tBooking('delete')}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
