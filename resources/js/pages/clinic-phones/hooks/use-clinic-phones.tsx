
import React, { useState, useMemo } from 'react';
import ClinicLayout from '@/layouts/clinic-layout';
import useImport from '@/hooks/use-import';
import useAuthClinics from '@/hooks/use-auth-clinics';
import { ClinicPhone, ClinicPhoneFormValues } from '@/types/clinic-phone';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import {
    Phone,
    Smartphone,
    PhoneCall,
    Flame,
    MessageCircle,
} from 'lucide-react';
export default function useClinicPhones({phones}:any) {
const {tc,t}=useImport()
    const { authClinic } = useAuthClinics();
    const clinicSlug = authClinic?.slug || authClinic?.slug;

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState<string>('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPhone, setEditingPhone] = useState<ClinicPhone | null>(null);
    const [deletingPhone, setDeletingPhone] = useState<ClinicPhone | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Stats
    const stats = useMemo(() => {
        return {
            total: phones.length,
            active: phones.filter((p:any) => p.is_active).length,
            inactive: phones.filter((p:any) => !p.is_active).length,
            whatsapp: phones.filter((p:any) => p.is_whatsapp).length,
            primary: phones.find((p:any) => p.is_primary)?.phone || '-',
        };
    }, [phones]);

    // Filtered Phones
    const filteredPhones = useMemo(() => {
        return phones.filter((item:any) => {
            const matchesSearch =
                item.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (item.label && item.label.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (item.country_code && item.country_code.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesType = selectedType === 'all' || item.type === selectedType;

            return matchesSearch && matchesType;
        });
    }, [phones, searchTerm, selectedType]);

    // Formik & Yup
    const validationSchema = Yup.object({
        phone: Yup.string().trim().required(tc('required')),
        country_code: Yup.string().nullable(),
        type: Yup.string().required(tc('required')),
        label: Yup.string().nullable(),
        is_whatsapp: Yup.boolean().default(false),
        is_primary: Yup.boolean().default(false),
        is_active: Yup.boolean().default(true),
        sort_order: Yup.number().typeError(tc('number_required')).min(0).default(0),
    });

    const initialValues: ClinicPhoneFormValues = {
        phone: editingPhone?.phone || '',
        country_code: editingPhone?.country_code || '+20',
        type: editingPhone?.type || 'phone',
        label: editingPhone?.label || '',
        is_whatsapp: editingPhone ? Boolean(editingPhone.is_whatsapp) : false,
        is_primary: editingPhone ? Boolean(editingPhone.is_primary) : false,
        is_active: editingPhone ? Boolean(editingPhone.is_active) : true,
        sort_order: editingPhone?.sort_order ?? 0,
    };

    const formik = useFormik<ClinicPhoneFormValues>({
        initialValues,
        enableReinitialize: true,
        validationSchema,
        onSubmit: (values, { setSubmitting, resetForm }) => {
            if (!clinicSlug) {
                toast.error('Clinic slug is missing.');
                setSubmitting(false);
                return;
            }

            if (editingPhone) {
                // Update Phone
                router.put(`/clinic/${clinicSlug}/phones/${editingPhone.id}`, values as any, {
                    onSuccess: () => {
                        toast.success(t('clinic_phones.updated_success'));
                        handleCloseModal();
                    },
                    onError: (errors) => {
                        toast.error((Object.values(errors)[0] as string));
                    },
                    onFinish: () => setSubmitting(false),
                });
            } else {
                // Create Phone
                router.post(`/clinic/${clinicSlug}/phones`, values as any, {
                    onSuccess: () => {
                        toast.success(t('clinic_phones.created_success'));
                        handleCloseModal();
                        resetForm();
                    },
                    onError: (errors) => {
                        toast.error((Object.values(errors)[0] as string));
                    },
                    onFinish: () => setSubmitting(false),
                });
            }
        },
    });

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingPhone(null);
        formik.resetForm();
    };

    const handleOpenEdit = (phoneItem: ClinicPhone) => {
        setEditingPhone(phoneItem);
        setIsModalOpen(true);
    };

    const handleToggleStatus = (phoneItem: ClinicPhone) => {
        if (!clinicSlug) return;
        router.patch(`/clinic/${clinicSlug}/phones/${phoneItem.id}/toggle-status`, {}, {
            onSuccess: () => {
                toast.success(t('clinic_phones.status_updated', 'Phone status updated successfully!'));
            },
            onError: () => {
                toast.error('Failed to update phone status');
            },
        });
    };

    const handleTogglePrimary = (phoneItem: ClinicPhone) => {
        if (!clinicSlug) return;
        router.patch(`/clinic/${clinicSlug}/phones/${phoneItem.id}/toggle-primary`, {}, {
            onSuccess: () => {
                toast.success(t('clinic_phones.primary_updated', 'Primary phone updated successfully!'));
            },
            onError: () => {
                toast.error('Failed to set primary phone');
            },
        });
    };

    const handleDelete = () => {
        if (!deletingPhone || !clinicSlug) return;

        setIsDeleting(true);
        router.delete(`/clinic/${clinicSlug}/phones/${deletingPhone.id}`, {
            onSuccess: () => {
                toast.success(t('clinic_phones.deleted_success', 'Phone number deleted successfully!'));
                setDeletingPhone(null);
            },
            onError: () => {
                toast.error('Failed to delete phone number');
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    // Helper for type icons
    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'mobile':
                return <Smartphone className="h-4 w-4 text-primary" />;
            case 'landline':
                return <PhoneCall className="h-4 w-4 text-primary" />;
            case 'emergency':
            case 'hotline':
                return <Flame className="h-4 w-4 text-red-500" />;
            case 'whatsapp':
                return <MessageCircle className="h-4 w-4 text-emerald-600" />;
            default:
                return <Phone className="h-4 w-4 text-primary" />;
        }
    };


    const PHONE_TYPES = [
        { value: 'phone', labelKey: 'clinic_phones.types.phone', defaultLabel: 'General Phone' },
        { value: 'mobile', labelKey: 'clinic_phones.types.mobile', defaultLabel: 'Mobile' },
        { value: 'landline', labelKey: 'clinic_phones.types.landline', defaultLabel: 'Landline' },
        { value: 'emergency', labelKey: 'clinic_phones.types.emergency', defaultLabel: 'Emergency' },
        { value: 'whatsapp', labelKey: 'clinic_phones.types.whatsapp', defaultLabel: 'WhatsApp Only' },
        { value: 'hotline', labelKey: 'clinic_phones.types.hotline', defaultLabel: 'Hotline' },
    ];

  return {
    setEditingPhone,
        setIsModalOpen,
        stats,
        searchTerm,
        setSearchTerm,
        selectedType,
        setSelectedType,
        PHONE_TYPES,
        filteredPhones,
        isModalOpen,
        handleCloseModal,
        editingPhone,
        formik,
        deletingPhone,
        setIsDeleting,
        handleDelete,
        getTypeIcon,
        handleTogglePrimary,
        handleToggleStatus,
        handleOpenEdit,
        setDeletingPhone
  }
}
