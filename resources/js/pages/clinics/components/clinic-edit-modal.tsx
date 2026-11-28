import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import useImport from '@/hooks/use-import';
import { City } from '@/types/city';
import { Clinic } from '@/types/clinic';
import { ClinicType } from '@/types/clinic-type';
import { Country } from '@/types/country';
import { Governorate } from '@/types/governorate';
import { Specialty } from '@/types/specialty';
import { useClinicForm } from '../hooks/use-clinic-form';
import ClinicBasicInfoCard from './clinic-basic-info-card';
import ClinicLocationCard from './clinic-location-card';
import ClinicSpecialtiesCard from './clinic-specialties-card';

interface ClinicEditModalProps {
    clinic: Clinic | null;
    onClose: () => void;
    countries: Country[];
    governorates: Governorate[];
    cities: City[];
    specialties: Specialty[];
    clinicTypes: ClinicType[];
}

export default function ClinicEditModal({
    clinic,
    onClose,
    countries,
    governorates,
    cities,
    specialties,
    clinicTypes,
}: ClinicEditModalProps) {
    const { tClinic, tc } = useImport();

    const {
        formik,
        filteredGovernorates,
        filteredCities,
        handleCountryChange,
        handleGovernorateChange,
        handleCityChange,
        toggleSpecialty,
    } = useClinicForm({
        mode: 'update',
        clinic: clinic ?? undefined,
        governorates,
        cities,
        onSuccess: onClose,
    });

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            formik.resetForm();
            onClose();
        }
    };

    return (
        <Dialog open={!!clinic} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-3xl rounded-2xl bg-white dark:bg-gray-900 max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        {tClinic('edit')}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={formik.handleSubmit} className="space-y-4 mt-2">
                    <ClinicBasicInfoCard
                        formik={formik}
                        clinicTypes={clinicTypes}
                        initialImage={clinic?.image ?? null}
                        showStatusToggle
                    />

                    <ClinicLocationCard
                        formik={formik}
                        countries={countries}
                        governorates={filteredGovernorates}
                        cities={filteredCities}
                        onCountryChange={handleCountryChange}
                        onGovernorateChange={handleGovernorateChange}
                        onCityChange={handleCityChange}
                    />

                    <ClinicSpecialtiesCard
                        specialties={specialties}
                        selectedIds={formik.values.specialty_ids}
                        onToggle={toggleSpecialty}
                    />

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                            className="rounded-xl h-10 px-4 cursor-pointer"
                        >
                            {tc('cancel')}
                        </Button>
                        <Button
                            type="submit"
                            disabled={formik.isSubmitting}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-10 px-5 font-medium cursor-pointer gap-2"
                        >
                            {formik.isSubmitting && (
                                <Loader2 size={15} className="animate-spin" />
                            )}
                            <span>
                                {formik.isSubmitting
                                    ? tc('saving')
                                    : tc('save_changes')}
                            </span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
