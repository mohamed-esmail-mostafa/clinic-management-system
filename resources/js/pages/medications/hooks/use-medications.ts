import { router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import useAuthClinics from '@/hooks/use-auth-clinics';
import useImport from '@/hooks/use-import';
import type { Medication } from '@/types/medication';

export interface MedicationStats {
    total: number;
    active: number;
    inactive: number;
    forms: number;
}

const PAGE_SIZE = 12;

export function useMedications(
    medications: Medication[],
    serverClinic?: { slug?: string } | null,
) {
    const { t } = useImport();
    const { clinics } = useAuthClinics() as { clinics?: Array<{ slug?: string }> };

    const clinicSlug =
        serverClinic?.slug ||
        (Array.isArray(clinics) && clinics.length > 0 ? clinics[0].slug ?? '' : '');

    // Search & filter state
    const [searchTerm, setSearchTerm] = useState('');
    const [formFilter, setFormFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);

    // Modal state
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [editingMedication, setEditingMedication] = useState<Medication | null>(
        null,
    );
    const [deletingMedication, setDeletingMedication] =
        useState<Medication | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const hasActiveFilters =
        searchTerm.trim() !== '' ||
        formFilter !== 'all' ||
        statusFilter !== 'all';

    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    const handleFormFilterChange = (value: string) => {
        setFormFilter(value);
        setCurrentPage(1);
    };

    const handleStatusFilterChange = (value: string) => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setSearchTerm('');
        setFormFilter('all');
        setStatusFilter('all');
        setCurrentPage(1);
    };

    const filteredMedications = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        return medications.filter((med) => {
            const name = (med.name || '').toLowerCase();
            const genericName = (med.generic_name || '').toLowerCase();

            const matchesSearch =
                !search || name.includes(search) || genericName.includes(search);
            const matchesForm = formFilter === 'all' || med.form === formFilter;
            const matchesStatus =
                statusFilter === 'all' ||
                (statusFilter === 'active' && med.is_active) ||
                (statusFilter === 'inactive' && !med.is_active);

            return matchesSearch && matchesForm && matchesStatus;
        });
    }, [medications, searchTerm, formFilter, statusFilter]);

    const stats: MedicationStats = useMemo(() => {
        const uniqueForms = new Set(
            medications.map((m) => m.form).filter(Boolean),
        );

        return {
            total: medications.length,
            active: medications.filter((m) => m.is_active).length,
            inactive: medications.filter((m) => !m.is_active).length,
            forms: uniqueForms.size,
        };
    }, [medications]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredMedications.length / PAGE_SIZE),
    );
    const safePage = Math.min(currentPage, totalPages);

    const paginatedMedications = useMemo(() => {
        const start = (safePage - 1) * PAGE_SIZE;

        return filteredMedications.slice(start, start + PAGE_SIZE);
    }, [filteredMedications, safePage]);

    const handleOpenCreate = () => {
        setEditingMedication(null);
        setIsFormModalOpen(true);
    };

    const handleOpenEdit = (medication: Medication) => {
        setEditingMedication(medication);
        setIsFormModalOpen(true);
    };

    const handleCloseFormModal = () => {
        setIsFormModalOpen(false);
        setEditingMedication(null);
    };

    const handleToggleStatus = (medication: Medication) => {
        if (!clinicSlug) {
return;
}

        router.patch(
            `/clinic/${clinicSlug}/medications/${medication.id}/toggle-status`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        t(
                            'medications.status_updated',
                            'Medication status updated!',
                        ),
                    );
                },
                onError: () => {
                    toast.error('Failed to update medication status');
                },
            },
        );
    };

    const handleDelete = () => {
        if (!deletingMedication || !clinicSlug) {
return;
}

        setIsDeleting(true);
        router.delete(
            `/clinic/${clinicSlug}/medications/${deletingMedication.id}`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        t(
                            'medications.deleted_success',
                            'Medication deleted successfully!',
                        ),
                    );
                    setDeletingMedication(null);
                },
                onError: () => {
                    toast.error('Failed to delete medication');
                },
                onFinish: () => setIsDeleting(false),
            },
        );
    };

    return {
        clinicSlug,
        stats,
        searchTerm,
        formFilter,
        statusFilter,
        hasActiveFilters,
        handleSearchChange,
        handleFormFilterChange,
        handleStatusFilterChange,
        clearFilters,
        filteredMedications,
        paginatedMedications,
        currentPage: safePage,
        totalPages,
        setCurrentPage,
        isFormModalOpen,
        editingMedication,
        deletingMedication,
        setDeletingMedication,
        isDeleting,
        handleOpenCreate,
        handleOpenEdit,
        handleCloseFormModal,
        handleToggleStatus,
        handleDelete,
    };
}
