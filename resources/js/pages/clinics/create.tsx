import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Building2 } from 'lucide-react';
import useImport from '@/hooks/use-import';
import { City } from '@/types/city';
import { ClinicType } from '@/types/clinic-type';
import { Country } from '@/types/country';
import { Governorate } from '@/types/governorate';
import { Specialty } from '@/types/specialty';
import ClinicForm from './components/clinic-form';
import AuthMenu from '@/components/shared/auth-menu';
import LanguageToggle from '@/components/shared/language-toggle';
import ThemeToggle from '@/components/shared/theme-toggle';

interface CreateClinicPageProps {
    countries?: Country[];
    governorates?: Governorate[];
    cities?: City[];
    specialties?: Specialty[];
    clinic_types?: ClinicType[];
}

export default function CreateClinicPage({
    countries = [],
    governorates = [],
    cities = [],
    specialties = [],
    clinic_types = [],
}: CreateClinicPageProps) {
    const { isRtl, tClinic } = useImport();

    return (
        <div >
            <Head title={tClinic('create_title')} />

            <div className='shadow-md sticky top-0 py-2 z-50 bg-white dark:bg-background'>
                <div className="container mx-auto flex items-center justify-between px-3">
                    <div>
                        <AuthMenu />
                    </div>
                    <div className='flex items-center gap-2'>
                        <LanguageToggle />
                        <ThemeToggle />
                    </div>
                </div>
            </div>
            <div className="py-6 px-4 sm:px-6">
                <div className="max-w-4xl mx-auto space-y-6">
                   

                    <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xs">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-orange-500/10 text-primary dark:text-primary rounded-xl shrink-0">
                                <Building2 size={24} />
                            </div>
                            <div className="min-w-0">
                                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                                    {tClinic('create_title')}
                                </h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                                    {tClinic('create_subtitle')}
                                </p>
                            </div>
                        </div>
                    </div>

                    <ClinicForm
                        mode="create"
                        countries={countries}
                        governorates={governorates}
                        cities={cities}
                        specialties={specialties}
                        clinicTypes={clinic_types}
                        cancelHref="/admin/clinics"
                    />
                </div>
            </div>

        </div>
    );
}
