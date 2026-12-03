import React, { useState } from 'react';
import AdminLayout from '@/layouts/admin-layout';
import { City, CityFormValues } from '@/types/city';
import { Governorate } from '@/types/governorate';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import useImport from '@/hooks/use-import';

// UI Components
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
// Icons
import {
    Plus,
    Pencil,
    Trash2,
    Building2,
    MapPin,
    Globe,
} from 'lucide-react';
import PageHeader from '@/components/shared/page-header';
import StatsOverview from './components/stats-overview';
import FilterSearch from './components/filter-search';
import CityDialog from './components/city-dialog';
import DeleteDialog from '@/components/ui/delete-dialog';

interface Props {
    cities: City[];
    governorates: Governorate[];
}

export default function CitiesPage({ cities = [], governorates = [] }: Props) {
    const { t, isRtl, tc } = useImport();
    const [searchTerm, setSearchTerm] = useState('');
    const [governorateFilter, setGovernorateFilter] = useState<string>('all');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingCity, setEditingCity] = useState<City | null>(null);
    const [deletingCity, setDeletingCity] = useState<City | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Validation Schema using Yup
    const validationSchema = Yup.object({
        governorate_id: Yup.mixed()
            .required(tc('required')),
        name_ar: Yup.string()
            .trim()
            .required(tc('required')),
        name_en: Yup.string()
            .trim()
            .required(t('required')),
        is_active: Yup.boolean().default(true),
    });

    // Formik for Add/Edit City
    const formik = useFormik<CityFormValues>({
        initialValues: {
            governorate_id: editingCity?.governorate_id || '',
            name_ar: editingCity?.name_ar || '',
            name_en: editingCity?.name_en || '',
            is_active: editingCity ? editingCity.is_active : true,
        },
        enableReinitialize: true,
        validationSchema,
        onSubmit: (values, { setSubmitting, resetForm }) => {
            const payload = {
                ...values,
                governorate_id: Number(values.governorate_id),
            };

            if (editingCity) {
                // Update operation
                router.put(`/admin/cities/${editingCity.id}`, payload, {
                    onSuccess: () => {
                        toast.success(t('cities.updated_success'));
                        handleCloseModal();
                    },
                    onError: (errors) => {
                        toast.error((Object.values(errors)[0] as string) || 'Error updating city');
                    },
                    onFinish: () => setSubmitting(false),
                });
            } else {
                // Create operation
                router.post('/admin/cities', payload, {
                    onSuccess: () => {
                        toast.success(t('cities.created_success'));
                        handleCloseModal();
                        resetForm();
                    },
                    onError: (errors) => {
                        toast.error((Object.values(errors)[0] as string) || 'Error creating city');
                    },
                    onFinish: () => setSubmitting(false),
                });
            }
        },
    });

    const handleOpenAdd = () => {
        setEditingCity(null);
        formik.resetForm({
            values: {
                governorate_id: governorates.length > 0 ? governorates[0].id : '',
                name_ar: '',
                name_en: '',
                is_active: true,
            },
        });
        setIsAddModalOpen(true);
    };

    const handleOpenEdit = (city: City) => {
        setEditingCity(city);
        formik.setValues({
            governorate_id: city.governorate_id,
            name_ar: city.name_ar,
            name_en: city.name_en,
            is_active: city.is_active,
        });
        setIsAddModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsAddModalOpen(false);
        setEditingCity(null);
        formik.resetForm();
    };

    // Toggle Active Status
    const handleToggleStatus = (city: City) => {
        router.patch(`/admin/cities/${city.id}/toggle-status`, {}, {
            onSuccess: () => {
                toast.success(t('cities.status_updated', 'City status updated!'));
            },
            onError: () => {
                toast.error('Failed to update status');
            },
        });
    };

    // Confirm Delete
    const handleDeleteConfirm = () => {
        if (!deletingCity) return;
        setIsDeleting(true);

        router.delete(`/admin/cities/${deletingCity.id}`, {
            onSuccess: () => {
                toast.success(t('cities.deleted_success'));
                setDeletingCity(null);
            },
            onError: () => {
                toast.error('Failed to delete city');
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    // Filtering cities
    const filteredCities = cities.filter((c) => {
        const query = searchTerm.toLowerCase().trim();
        const matchesQuery =
            c.name_ar.toLowerCase().includes(query) ||
            c.name_en.toLowerCase().includes(query) ||
            (c.governorate && (c.governorate.name_ar.toLowerCase().includes(query) || c.governorate.name_en.toLowerCase().includes(query)));
        const matchesGov = governorateFilter === 'all' || String(c.governorate_id) === governorateFilter;
        return matchesQuery && matchesGov;
    });

    const activeCount = cities.filter((c) => c.is_active).length;
    const inactiveCount = cities.length - activeCount;

    return (
        <AdminLayout title={t('cities.title', 'Cities Management')}>
            <div className="space-y-6">
                {/* Header Title & Add Button */}


                <PageHeader
                    icon={<Building2 size={22} />}
                    title={t('cities.title')}
                    subtitle={t('cities.subtitle')}
                >
                    <Button
                        onClick={handleOpenAdd}

                    >
                        <Plus size={18} />
                        <span>{t('cities.add_new')}</span>
                    </Button>
                </PageHeader>

                {/* Stats Overview */}
                <StatsOverview
                    cities={cities}
                    activeCount={activeCount}
                    inactiveCount={inactiveCount}
                />

                {/* Filter and Search Bar */}
                <FilterSearch
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    governorateFilter={governorateFilter}
                    setGovernorateFilter={setGovernorateFilter}
                    governorates={governorates} />

                {/* Cities Data - Mobile Cards View (No horizontal scroll) */}
                <div className="grid grid-cols-1 gap-3 ">
                    {filteredCities.length > 0 ? (
                        filteredCities.map((city, idx) => (
                            <div
                                key={city.id}
                                className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-4 space-y-3 shadow-xs"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-gray-400">#{idx + 1}</span>
                                            <h3 className="font-bold text-gray-900 dark:text-gray-100 text-sm truncate">
                                                {city.name_ar}
                                            </h3>
                                        </div>
                                        <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mt-0.5">
                                            {city.name_en}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <Switch
                                            checked={city.is_active}
                                            onCheckedChange={() => handleToggleStatus(city)}
                                        />
                                        <Badge
                                            className={
                                                city.is_active
                                                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50'
                                                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700'
                                            }
                                        >
                                            {city.is_active
                                                ? t('cities.active', 'Active')
                                                : t('cities.inactive', 'Inactive')}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800 flex-wrap gap-2">
                                    <div className="flex items-center gap-2">
                                        <Badge
                                            variant="outline"
                                            className="bg-primary/10 text-primary border-primary/20 gap-1"
                                        >
                                            <MapPin size={12} />
                                            <span>{city.governorate ? (isRtl ? city.governorate.name_ar : city.governorate.name_en) : '—'}</span>
                                        </Badge>
                                        <div className="flex items-center gap-1 text-xs text-gray-500">
                                            <Globe size={13} className="text-primary" />
                                            <span>
                                                {city.governorate?.country
                                                    ? (isRtl ? city.governorate.country.name_ar : city.governorate.country.name_en)
                                                    : '—'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => handleOpenEdit(city)}
                                            className="h-8 px-2 text-xs text-gray-600 hover:text-primary hover:bg-primary/10 rounded-lg gap-1"
                                        >
                                            <Pencil size={14} />
                                            <span>{t('cities.edit', 'Edit')}</span>
                                        </Button>

                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => setDeletingCity(city)}
                                            className="h-8 px-2 text-xs text-gray-600 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg gap-1"
                                        >
                                            <Trash2 size={14} />
                                            <span>{t('cities.delete', 'Delete')}</span>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-8 text-center text-gray-400">
                            <Building2 size={32} className="mx-auto text-gray-300 dark:text-gray-700 mb-2" />
                            <span>{t('cities.no_cities', 'No cities found.')}</span>
                        </div>
                    )}
                </div>




                {/* Create / Edit City Modal */}

                <CityDialog
                    isAddModalOpen={isAddModalOpen}
                    handleCloseModal={handleCloseModal}
                    editingCity={editingCity}
                    formik={formik}
                    governorates={governorates}
                />

                {/* Delete Confirmation Modal */}


                <DeleteDialog
                    showDeleteDialog={!!deletingCity}
                    setshowDeleteDialog={setIsDeleting}
                    processing={isDeleting}
                    handleDelete={handleDeleteConfirm}


                />
            </div>
        </AdminLayout>
    );
}
