import React, { useState } from 'react'
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import { City, CityFormValues } from '@/types/city';
import useImport from '@/hooks/use-import';
export default function useCities({cities,governorates}:any) {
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
    const filteredCities = cities.filter((c:City) => {
        const query = searchTerm.toLowerCase().trim();
        const matchesQuery =
            c.name_ar.toLowerCase().includes(query) ||
            c.name_en.toLowerCase().includes(query) ||
            (c.governorate && (c.governorate.name_ar.toLowerCase().includes(query) || c.governorate.name_en.toLowerCase().includes(query)));
        const matchesGov = governorateFilter === 'all' || String(c.governorate_id) === governorateFilter;
        return matchesQuery && matchesGov;
    });

    const activeCount = cities.filter((c:City) => c.is_active).length;
    const inactiveCount = cities.length - activeCount;

    return {
         handleOpenAdd,
        activeCount,
        inactiveCount,
        searchTerm,
        setSearchTerm,
        governorateFilter,
        setGovernorateFilter,
        filteredCities,
        isAddModalOpen,
        handleCloseModal,
        editingCity,
        formik,
        deletingCity,
        setIsDeleting,
        isDeleting,
        handleDeleteConfirm,
        handleToggleStatus,
        handleOpenEdit,
        setDeletingCity
    }
}
