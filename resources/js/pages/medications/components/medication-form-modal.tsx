import { router } from '@inertiajs/react';
import { useFormik } from 'formik';
import { Pill } from 'lucide-react';
import { toast } from 'sonner';
import * as Yup from 'yup';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import useImport from '@/hooks/use-import';
import type { Medication, MedicationFormValues } from '@/types/medication';
import { DOSAGE_FORMS, DOSAGE_UNITS } from '../constants/medication-options';
import InputError from '@/components/input-error';

interface MedicationFormModalProps {
    open: boolean;
    onClose: () => void;
    clinicSlug: string;
    medication: Medication | null;
}

export default function MedicationFormModal({
    open,
    onClose,
    clinicSlug,
    medication,
}: MedicationFormModalProps) {
    const { t , tc} = useImport();

    const validationSchema = Yup.object({
        name: Yup.string()
            .trim()
            .required(tc('required')),
        generic_name: Yup.string().nullable(),
        form: Yup.string().nullable(),
        strength: Yup.string().nullable(),
        unit: Yup.string().nullable(),
        is_active: Yup.boolean().default(true),
    });

    const formik = useFormik<MedicationFormValues>({
        initialValues: {
            name: medication?.name || '',
            generic_name: medication?.generic_name || '',
            form: medication?.form || '',
            strength: medication?.strength || '',
            unit: medication?.unit || '',
            is_active: medication ? Boolean(medication.is_active) : true,
        },
        enableReinitialize: true,
        validationSchema,
        onSubmit: (values, { setSubmitting, resetForm }) => {
            if (!clinicSlug) {
                toast.error('Clinic slug is missing.');
                setSubmitting(false);

                return;
            }

            if (medication) {
                router.put(
                    `/clinic/${clinicSlug}/medications/${medication.id}`,
                    values as unknown as Record<string, string | boolean>,
                    {
                        preserveScroll: true,
                        onSuccess: () => {
                            toast.success(
                                t(
                                    'medications.updated_success',
                                    'Medication updated successfully!',
                                ),
                            );
                            resetForm();
                            onClose();
                        },
                        onError: (errors) => {
                            toast.error(
                                (Object.values(errors)[0] as string) ||
                                    'Error updating medication',
                            );
                        },
                        onFinish: () => setSubmitting(false),
                    },
                );
            } else {
                router.post(
                    `/clinic/${clinicSlug}/medications`,
                    values as unknown as Record<string, string | boolean>,
                    {
                        preserveScroll: true,
                        onSuccess: () => {
                            toast.success(
                                t(
                                    'medications.created_success',
                                    'Medication created successfully!',
                                ),
                            );
                            resetForm();
                            onClose();
                        },
                        onError: (errors) => {
                            toast.error(
                                (Object.values(errors)[0] as string) ||
                                    'Error creating medication',
                            );
                        },
                        onFinish: () => setSubmitting(false),
                    },
                );
            }
        },
    });

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            formik.resetForm();
            onClose();
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader className="mt-5">
                    <DialogTitle className="text-xl font-bold flex items-center gap-2">
                        <Pill className="h-5 w-5 text-primary" />
                        {medication
                            ? t('medications.edit', 'Edit Medication')
                            : t('medications.add_new', 'Add New Medication')}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={formik.handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name">
                            {t('medications.name')} *
                        </Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder="e.g. Panadol Extra 500mg"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className="mt-1"
                        />
                        {formik.touched.name && formik.errors.name && (
                            <InputError message= {formik.errors.name} />
                        )}
                    </div>

                    {/* <div>
                        <Label htmlFor="generic_name">
                            {t(
                                'medications.generic_name',
                                'Generic / Scientific Name',
                            )}
                        </Label>
                        <Input
                            id="generic_name"
                            name="generic_name"
                            placeholder="e.g. Paracetamol"
                            value={formik.values.generic_name || ''}
                            onChange={formik.handleChange}
                            className="mt-1"
                        />
                    </div> */}

                    <div>
                        <Label htmlFor="form">
                            {t('medications.form', 'Dosage Form')}
                        </Label>
                        <Select
                            value={formik.values.form || ''}
                            onValueChange={(val) =>
                                formik.setFieldValue('form', val)
                            }
                        >
                            <SelectTrigger className="mt-1 w-full">
                                <SelectValue
                                    placeholder={t(
                                        'medications.select_form',
                                        'Select Dosage Form',
                                    )}
                                />
                            </SelectTrigger>
                            <SelectContent>
                                {DOSAGE_FORMS.map((form) => (
                                    <SelectItem key={form} value={form}>
                                        {form}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <Label htmlFor="strength">
                                {t('medications.strength', 'Strength')}
                            </Label>
                            <Input
                                id="strength"
                                name="strength"
                                placeholder="e.g. 500"
                                value={formik.values.strength || ''}
                                onChange={formik.handleChange}
                                className="mt-1 font-mono"
                            />
                        </div>

                        <div>
                            <Label htmlFor="unit">
                                {t('medications.unit', 'Unit')}
                            </Label>
                            <Select
                                value={formik.values.unit || ''}
                                onValueChange={(val) =>
                                    formik.setFieldValue('unit', val)
                                }
                            >
                                <SelectTrigger className="mt-1 w-full">
                                    <SelectValue
                                        placeholder={t(
                                            'medications.select_unit',
                                            'Select Unit',
                                        )}
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {DOSAGE_UNITS.map((unit) => (
                                        <SelectItem key={unit} value={unit}>
                                            {unit}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        <Label
                            htmlFor="is_active"
                            className="cursor-pointer font-medium text-sm"
                        >
                            {t('medications.is_active', 'Active Status')}
                        </Label>
                        <Switch
                            id="is_active"
                            checked={formik.values.is_active}
                            onCheckedChange={(val) =>
                                formik.setFieldValue('is_active', val)
                            }
                        />
                    </div>

                    <DialogFooter className="pt-4 border-t border-gray-100 dark:border-gray-800">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                        >
                            {tc('cancel')}
                        </Button>
                        <Button type="submit" disabled={formik.isSubmitting}>
                            {formik.isSubmitting
                                ? tc('processing')
                                : tc('save')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
