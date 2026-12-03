import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import useImport from '@/hooks/use-import';
import { router, Link } from '@inertiajs/react';
import { toast } from 'sonner';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Booking, BookingFormValues, BookingStatus, PaginatedBookings } from '@/types/booking';
import useAuthClinics from '@/hooks/use-auth-clinics';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import InputError from '@/components/input-error';


export default function BookingDialog({ isAddModalOpen, setIsAddModalOpen, patientType, editingBooking ,setPatientType , doctors , handleCloseModal , patientList,todayStr}: any) {
    const { t ,tc , tBooking } = useImport()
    const { authClinic } = useAuthClinics()



    const validationSchema = Yup.object({
        appointment_date: Yup.string().required(tc('required')),
        appointment_time: Yup.string().required(tc('required')),
        type: Yup.string().required(t('required')),
        status: Yup.string().required(t('required')),
        patient_id: Yup.string().when([], {
            is: () => patientType === 'registered',
            then: (schema) => schema.required(t('required')),
            otherwise: (schema) => schema.nullable(),
        }),
        name: Yup.string().when([], {
            is: () => patientType === 'unregistered',
            then: (schema) => schema.required(t('required')),
            otherwise: (schema) => schema.nullable(),
        }),
    });

    const initialValues: BookingFormValues = {
        patient_id: editingBooking?.patient_id ? String(editingBooking.patient_id) : '',
        doctor_id: editingBooking?.doctor_id ? String(editingBooking.doctor_id) : '',
        name: editingBooking?.name || '',
        phone: editingBooking?.phone || '',
        appointment_date: editingBooking?.appointment_date || todayStr,
        appointment_time: editingBooking?.appointment_time || '10:00',
        type: editingBooking?.type || 'new',
        status: editingBooking?.status || 'pending',
        booking_source: editingBooking?.booking_source || 'reception',
        booked_by: editingBooking?.booked_by || '',
        payment_method: editingBooking?.payment_method || 'cash',
        amount: editingBooking?.amount !== undefined && editingBooking?.amount !== null ? editingBooking.amount : 0,
        notes: editingBooking?.notes || '',
    };



    const formik = useFormik<BookingFormValues>({
        initialValues,
        enableReinitialize: true,
        validationSchema,
        onSubmit: (values, { setSubmitting, resetForm }) => {
            if (!authClinic.slug) {
                toast.error(tBooking('missing_clinic_slug'));
                setSubmitting(false);
                return;
            }

            const isReg = patientType === 'registered';
            const payload = {
                ...values,
                patient_id: isReg && values.patient_id ? Number(values.patient_id) : null,
                name: !isReg && values.name ? values.name.trim() : null,
                phone: !isReg && values.phone ? values.phone.trim() : null,
                doctor_id: values.doctor_id ? Number(values.doctor_id) : null,
                amount: values.amount ? Number(values.amount) : 0,
            };

            if (editingBooking) {
                router.put(`/clinic/${authClinic.slug}/booking/${editingBooking.id}`, payload as any, {
                    onSuccess: () => {
                        toast.success(tBooking('.updated_success'));
                        handleCloseModal();
                    },
                    onError: (errors) => {
                        toast.error((Object.values(errors)[0] as string) || t('bookings.updated_error', 'Error updating booking'));
                    },
                    onFinish: () => setSubmitting(false),
                });
            } else {
                router.post(`/clinic/${authClinic.slug}/booking`, payload as any, {
                    onSuccess: () => {
                        toast.success(tBooking('created_success'));
                        handleCloseModal();
                        resetForm();
                    },
                    onError: (errors) => {
                        toast.error((Object.values(errors)[0] as string) || t('bookings.created_error', 'Error creating booking'));
                    },
                    onFinish: () => setSubmitting(false),
                });
            }
        },
    });
    return (
        <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {editingBooking
                            ? tBooking('edit')
                            : tBooking('add_new')}
                    </DialogTitle>
                    <DialogDescription>
                        {editingBooking
                            ? tBooking('edit_description')
                            : tBooking('add_description')}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={formik.handleSubmit} className="space-y-4">
                    {/* Patient Type Switcher: Registered vs Unregistered */}
                    {!editingBooking && (
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">
                                {tBooking('patient_type')}
                            </Label>
                            <div className="grid grid-cols-2 gap-2">
                                <Button
                                    type="button"
                                    variant={patientType === 'registered' ? 'default' : 'outline'}
                                    size="sm"
                                    className="h-9 text-xs"
                                    onClick={() => {
                                        setPatientType('registered');
                                        formik.setFieldValue('name', '');
                                        formik.setFieldValue('phone', '');
                                    }}
                                >
                                    {tBooking('registered_patient')}
                                </Button>
                                <Button
                                    type="button"
                                    variant={patientType === 'unregistered' ? 'default' : 'outline'}
                                    size="sm"
                                    className="h-9 text-xs"
                                    onClick={() => {
                                        setPatientType('unregistered');
                                        formik.setFieldValue('patient_id', '');
                                    }}
                                >
                                    {tBooking('unregistered_patient')}
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Registered Patient Selection */}
                    {patientType === 'registered' ? (
                        <div className="space-y-1.5">
                            <Label htmlFor="patient_id" className="text-xs font-semibold">
                                {tBooking('select_patient')} *
                            </Label>
                            <Select
                                value={formik.values.patient_id ? String(formik.values.patient_id) : ''}
                                onValueChange={(val) => formik.setFieldValue('patient_id', val)}
                            >
                                <SelectTrigger className="h-9 text-xs w-full">
                                    <SelectValue placeholder={tBooking('select_patient')} />
                                </SelectTrigger>
                                <SelectContent className="max-h-56">
                                    {patientList.map((p:any) => (
                                        <SelectItem key={p.id} value={String(p.id)}>
                                            {p.first_name} {p.last_name}{' '}
                                            {p.phone ? `(${p.phone})` : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {formik.touched.patient_id && formik.errors.patient_id && (
                                <InputError message={formik.errors.patient_id} />
                            )}
                        </div>
                    ) : (
                        /* Unregistered Patient Inputs */
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="name" className="text-xs font-semibold">
                                    {t('patient_name')} *
                                </Label>
                                <Input
                                    id="name"
                                    name="name"
                                    placeholder={tBooking('enter_patient_name')}
                                    value={formik.values.name}
                                    onChange={formik.handleChange}
                                
                                />
                                {formik.touched.name && formik.errors.name && (
                                    <InputError message={formik.errors.name} />
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="phone" className="text-xs font-semibold">
                                    {tBooking('patient_phone')}
                                </Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    placeholder={tBooking('.enter_patient_phone')}
                                    value={formik.values.phone}
                                    onChange={formik.handleChange}
                                    
                                />
                            </div>
                        </div>
                    )}

                    {/* Doctor Selection */}
                    {/* {doctors.length > 0 && (
                        <div className="space-y-1.5">
                            <Label htmlFor="doctor_id" className="text-xs font-semibold">
                                {tBooking('doctor')}
                            </Label>
                            <Select
                                value={formik.values.doctor_id ? String(formik.values.doctor_id) : 'none'}
                                onValueChange={(val) =>
                                    formik.setFieldValue('doctor_id', val === 'none' ? '' : val)
                                }
                            >
                                <SelectTrigger className="h-9 text-xs w-full">
                                    <SelectValue placeholder={tBooking('select_doctor')} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        {t('bookings.unassigned', 'Unassigned')}
                                    </SelectItem>
                                    {doctors.map((doc:any) => (
                                        <SelectItem key={doc.id} value={String(doc.id)}>
                                            {doc.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )} */}

                    {/* Date & Time */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="appointment_date" className="text-xs font-semibold">
                                {tBooking('appointment_date')} *
                            </Label>
                            <Input
                                id="appointment_date"
                                name="appointment_date"
                                type="date"
                                value={formik.values.appointment_date}
                                onChange={formik.handleChange}
                               
                            />
                            {formik.touched.appointment_date && formik.errors.appointment_date && (
                                <p className="text-xs text-red-500">{formik.errors.appointment_date}</p>
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="appointment_time" className="text-xs font-semibold">
                                {tBooking('appointment_time')} *
                            </Label>
                            <Input
                                id="appointment_time"
                                name="appointment_time"
                                type="time"
                                value={formik.values.appointment_time}
                                onChange={formik.handleChange}
                                className="h-9 text-xs"
                            />
                            {formik.touched.appointment_time && formik.errors.appointment_time && (
                                <p className="text-xs text-red-500">{formik.errors.appointment_time}</p>
                            )}
                        </div>
                    </div>

                    {/* Type & Status */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">
                                {tBooking('type')} *
                            </Label>
                            <Select
                                value={formik.values.type}
                                onValueChange={(val) => formik.setFieldValue('type', val)}
                            >
                                <SelectTrigger className="h-9 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="new">
                                        {tBooking('type_new')}
                                    </SelectItem>
                                    <SelectItem value="follow_up">
                                        {tBooking('type_follow_up')}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">
                                {tBooking('status')} *
                            </Label>
                            <Select
                                value={formik.values.status}
                                onValueChange={(val) => formik.setFieldValue('status', val)}
                            >
                                <SelectTrigger className="h-9 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">
                                        {tBooking('status_pending')}
                                    </SelectItem>
                                    <SelectItem value="confirmed">
                                        {tBooking('status_confirmed')}
                                    </SelectItem>
                                    <SelectItem value="completed">
                                        {tBooking('status_completed')}
                                    </SelectItem>
                                    <SelectItem value="cancelled">
                                        {tBooking('status_cancelled')}
                                    </SelectItem>
                                    <SelectItem value="no_show">
                                        {tBooking('status_no_show')}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Payment Method & Amount */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">
                                {tBooking('payment_method')}
                            </Label>
                            <Select
                                value={formik.values.payment_method || 'cash'}
                                onValueChange={(val) => formik.setFieldValue('payment_method', val)}
                            >
                                <SelectTrigger className="h-9 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="cash">{tBooking('payment_cash')}</SelectItem>
                                    <SelectItem value="card">{tBooking('payment_card')}</SelectItem>
                                    <SelectItem value="insurance">{tBooking('payment_insurance')}</SelectItem>
                                    <SelectItem value="other">{tBooking('payment_other')}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="amount" className="text-xs font-semibold">
                                {tBooking('amount')}
                            </Label>
                            <Input
                                id="amount"
                                name="amount"
                                type="number"
                                min="0"
                                step="0.01"
                                value={formik.values.amount}
                                onChange={formik.handleChange}
                            
                            />
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-1.5">
                        <Label htmlFor="notes" className="text-xs font-semibold">
                            {tBooking('notes')}
                        </Label>
                        <Input
                            id="notes"
                            name="notes"
                            placeholder={tBooking('notes_placeholder')}
                            value={formik.values.notes || ''}
                            onChange={formik.handleChange}
                            
                        />
                    </div>

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCloseModal}
                            disabled={formik.isSubmitting}
                        >
                            {tc('cancel')}
                        </Button>
                        <Button type="submit" disabled={formik.isSubmitting}>
                            {formik.isSubmitting ? tc('saving') : tc('save')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
