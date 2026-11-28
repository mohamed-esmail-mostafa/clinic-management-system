import { useEffect, useRef, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Building2, Plus, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/shared/page-header';
import Pagination from '@/components/shared/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import useImport from '@/hooks/use-import';
import AdminLayout from '@/layouts/admin-layout';
import { User } from '@/types/auth';
import { City } from '@/types/city';
import { Clinic, ClinicStats, PaginatedClinics } from '@/types/clinic';
import { ClinicType } from '@/types/clinic-type';
import { Country } from '@/types/country';
import { Governorate } from '@/types/governorate';
import { Role } from '@/types/role';
import { Specialty } from '@/types/specialty';
import ClinicCard from './components/clinic-card';
import ClinicDeleteModal from './components/clinic-delete-modal';
import ClinicEditModal from './components/clinic-edit-modal';
import ClinicStatsGrid from './components/clinic-stats-grid';
import ClinicUsersModal from './components/clinic-users-modal';

interface Props {
    clinics: PaginatedClinics;
    stats: ClinicStats;
    filters?: {
        search?: string;
    };
    countries?: Country[];
    governorates?: Governorate[];
    cities?: City[];
    specialties?: Specialty[];
    clinic_types?: ClinicType[];
    all_users?: User[];
    roles?: Role[];
}

export default function ClinicsPage({
    clinics,
    stats,
    filters = {},
    countries = [],
    governorates = [],
    cities = [],
    specialties = [],
    clinic_types = [],
    all_users = [],
    roles = [],
}: Props) {
    const { tClinic, isRtl } = useImport();

    const [searchTerm, setSearchTerm] = useState(filters.search ?? '');
    const [editingClinic, setEditingClinic] = useState<Clinic | null>(null);
    const [deletingClinic, setDeletingClinic] = useState<Clinic | null>(null);
    const [selectedClinicForUsers, setSelectedClinicForUsers] =
        useState<Clinic | null>(null);
    const isInitialMount = useRef(true);

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timer = setTimeout(() => {
            const trimmed = searchTerm.trim();
            router.get(
                '/admin/clinics',
                trimmed ? { search: trimmed } : {},
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        }, 350);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    const handleToggleStatus = (clinic: Clinic) => {
        router.patch(
            `/admin/clinics/${clinic.id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(tClinic('status_updated'));
                },
            },
        );
    };

    return (
        <AdminLayout title={tClinic('title')}>
            <div className="space-y-6">
                <PageHeader
                    icon={<Building2 size={22} />}
                    title={tClinic('title')}
                    subtitle={tClinic('subtitle')}
                >
                    <Link href="/create/clinic/page">
                        <Button className="gap-2 rounded-xl cursor-pointer">
                            <Plus size={18} />
                            <span>{tClinic('add-new')}</span>
                        </Button>
                    </Link>
                </PageHeader>

                <ClinicStatsGrid stats={stats} />

                {/* Server-side Search Bar */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="relative w-full sm:w-96">
                        <Search
                            size={16}
                            className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${
                                isRtl ? 'right-3' : 'left-3'
                            }`}
                        />
                        <Input
                            placeholder={tClinic('search_placeholder')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className={`${
                                isRtl ? 'pr-9 pl-9' : 'pl-9 pr-9'
                            } h-10 rounded-xl bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 focus:ring-primary`}
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm('')}
                                className={`absolute top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer ${
                                    isRtl ? 'left-3' : 'right-3'
                                }`}
                                aria-label="Clear search"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Clinics Cards Grid */}
                {clinics.data.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {clinics.data.map((clinic) => (
                            <ClinicCard
                                key={clinic.id}
                                clinic={clinic}
                                onToggleStatus={handleToggleStatus}
                                onManageUsers={setSelectedClinicForUsers}
                                onEdit={setEditingClinic}
                                onDelete={setDeletingClinic}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-12 text-center text-gray-400 shadow-xs">
                        <Building2
                            size={40}
                            className="mx-auto text-gray-300 dark:text-gray-700 mb-3"
                        />
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {tClinic('no_clinics')}
                        </p>
                    </div>
                )}

                {/* Pagination */}
                <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden shadow-xs">
                    <Pagination
                        links={clinics.links}
                        from={clinics.from ?? undefined}
                        to={clinics.to ?? undefined}
                        total={clinics.total}
                    />
                </div>

                {/* Modals */}
                <ClinicUsersModal
                    clinic={selectedClinicForUsers}
                    onClose={() => setSelectedClinicForUsers(null)}
                    allUsers={all_users}
                    roles={roles}
                />

                <ClinicEditModal
                    clinic={editingClinic}
                    onClose={() => setEditingClinic(null)}
                    countries={countries}
                    governorates={governorates}
                    cities={cities}
                    specialties={specialties}
                    clinicTypes={clinic_types}
                />

                <ClinicDeleteModal
                    clinic={deletingClinic}
                    onClose={() => setDeletingClinic(null)}
                />
            </div>
        </AdminLayout>
    );
}
