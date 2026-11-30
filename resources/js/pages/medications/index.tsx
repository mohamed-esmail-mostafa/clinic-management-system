import { Head } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Pill, Plus } from 'lucide-react';
import PageHeader from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import useImport from '@/hooks/use-import';
import ClinicLayout from '@/layouts/clinic-layout';
import type { Medication } from '@/types/medication';
import MedicationCard from './components/medication-card';
import MedicationDeleteModal from './components/medication-delete-modal';
import MedicationEmptyState from './components/medication-empty-state';
import MedicationFilters from './components/medication-filters';
import MedicationFormModal from './components/medication-form-modal';
import MedicationStatsGrid from './components/medication-stats-grid';
import { useMedications } from './hooks/use-medications';

interface Props {
    clinic?: { slug?: string } | null;
    medications?: Medication[];
}

export default function MedicationsPage({
    clinic: serverClinic,
    medications = [],
}: Props) {
    const { t, isRtl } = useImport();
    const {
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
        currentPage,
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
    } = useMedications(medications, serverClinic);

    return (
        <ClinicLayout title={t('medications.title', 'Medications Management')}>
            <Head title={t('medications.title', 'Medications Management')} />

            <div className="space-y-6">
                <PageHeader
                    icon={<Pill className="h-7 w-7 text-primary shrink-0" />}
                    title={t('medications.title', 'Medications Management')}
                    subtitle={t(
                        'medications.subtitle',
                        'Manage clinic pharmacy items, dosage forms, strengths, and units.',
                    )}
                    count={filteredMedications.length}
                >
                    <Button
                        type="button"
                        onClick={handleOpenCreate}
                        className="gap-2 shrink-0 w-full sm:w-auto"
                    >
                        <Plus className="h-4 w-4" />
                        <span>
                            {t('medications.add_new', 'Add New Medication')}
                        </span>
                    </Button>
                </PageHeader>

                <MedicationStatsGrid stats={stats} />

                <MedicationFilters
                    searchTerm={searchTerm}
                    onSearchChange={handleSearchChange}
                    formFilter={formFilter}
                    onFormFilterChange={handleFormFilterChange}
                    statusFilter={statusFilter}
                    onStatusFilterChange={handleStatusFilterChange}
                    hasActiveFilters={hasActiveFilters}
                    onClearFilters={clearFilters}
                />

                {paginatedMedications.length === 0 ? (
                    <MedicationEmptyState
                        hasActiveFilters={hasActiveFilters}
                        onClearFilters={clearFilters}
                        onAddNew={handleOpenCreate}
                    />
                ) : (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {paginatedMedications.map((medication) => (
                                <MedicationCard
                                    key={medication.id}
                                    medication={medication}
                                    onEdit={handleOpenEdit}
                                    onDelete={setDeletingMedication}
                                    onToggleStatus={handleToggleStatus}
                                />
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xs">
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {t('common.page', 'Page')} {currentPage}{' '}
                                    {t('common.of', 'of')} {totalPages}
                                    {' · '}
                                    {filteredMedications.length}{' '}
                                    {t('medications.total', 'total')}
                                </p>
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() =>
                                            setCurrentPage((p) =>
                                                Math.max(1, p - 1),
                                            )
                                        }
                                        disabled={currentPage <= 1}
                                        className="h-8 w-8"
                                        aria-label="Previous page"
                                    >
                                        {isRtl ? (
                                            <ChevronRight className="h-4 w-4" />
                                        ) : (
                                            <ChevronLeft className="h-4 w-4" />
                                        )}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() =>
                                            setCurrentPage((p) =>
                                                Math.min(totalPages, p + 1),
                                            )
                                        }
                                        disabled={currentPage >= totalPages}
                                        className="h-8 w-8"
                                        aria-label="Next page"
                                    >
                                        {isRtl ? (
                                            <ChevronLeft className="h-4 w-4" />
                                        ) : (
                                            <ChevronRight className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <MedicationFormModal
                open={isFormModalOpen}
                onClose={handleCloseFormModal}
                clinicSlug={clinicSlug}
                medication={editingMedication}
            />

            <MedicationDeleteModal
                medication={deletingMedication}
                isDeleting={isDeleting}
                onClose={() => setDeletingMedication(null)}
                onConfirm={handleDelete}
            />
        </ClinicLayout>
    );
}
