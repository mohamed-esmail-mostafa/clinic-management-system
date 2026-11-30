import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    FileText,
    Phone,
    Plus,
    Stethoscope,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import PageHeader from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import useAuthClinics from '@/hooks/use-auth-clinics';
import useImport from '@/hooks/use-import';
import ClinicLayout from '@/layouts/clinic-layout';
import type { Medication } from '@/types/medication';
import type { Patient } from '@/types/patient';
import type { Visit, VisitField } from '@/types/visit';
import VisitDialog from './components/visit-dialog';
import VisitsFilterSearch from './components/visits-filter-search';
import VisitsStats from './components/visits-stats';
import VisitsTable from './components/visits-table';

interface Props {
    clinic?: { slug?: string } | null;
    patient: Patient;
    visits?: Visit[];
    medications?: Medication[];
    visit_fields?: VisitField[];
    custom_fields?: VisitField[];
}

export default function PatientVisitsPage({
    clinic: serverClinic,
    patient,
    visits = [],
    medications = [],
    visit_fields = [],
    custom_fields = [],
}: Props) {
    const { isRtl, tVisits } = useImport();
    const { clinics } = useAuthClinics() as {
        clinics?: Array<{ slug?: string }>;
    };
    const allVisitFields =
        visit_fields.length > 0 ? visit_fields : custom_fields;

    const clinicSlug =
        serverClinic?.slug ||
        (Array.isArray(clinics) && clinics.length > 0
            ? (clinics[0].slug ?? '')
            : '');

    // Search & filter state
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');

    // Dialog state
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingVisit, setEditingVisit] = useState<Visit | null>(null);

    // Filter visits
    const filteredVisits = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        return visits.filter((visit) => {
            const type = (visit.type || '').toLowerCase();
            const date = (visit.visited_at || '').toLowerCase();
            const medsNames = (visit.visit_medications || [])
                .map((m) => m.medication_name)
                .join(' ')
                .toLowerCase();

            const matchesSearch =
                !search ||
                type.includes(search) ||
                date.includes(search) ||
                medsNames.includes(search);
            const matchesType =
                typeFilter === 'all' || visit.type === typeFilter;

            return matchesSearch && matchesType;
        });
    }, [visits, searchTerm, typeFilter]);

    // Statistics
    const stats = useMemo(() => {
        const total = visits.length;
        const examinations = visits.filter(
            (v) => v.type === 'examination',
        ).length;
        const followUps = visits.filter((v) => v.type === 'follow_up').length;
        const lastVisitDate = visits.length > 0 ? visits[0].visited_at : null;

        return { total, examinations, followUps, lastVisitDate };
    }, [visits]);

    const handleOpenAdd = () => {
        setEditingVisit(null);
        setIsAddModalOpen(true);
    };

    const handleEditVisit = (visit: Visit) => {
        setEditingVisit(visit);
        setIsAddModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsAddModalOpen(false);
        setEditingVisit(null);
    };

    const patientFullName =
        `${patient.first_name || ''} ${patient.last_name || ''}`.trim();

    return (
        <ClinicLayout title={`${tVisits('title')} - ${patientFullName}`}>
            <Head title={`${tVisits('title')} - ${patientFullName}`} />

            <div className="space-y-6">
                <PageHeader
                    icon={
                        <Stethoscope className="h-7 w-7 text-primary shrink-0" />
                    }
                    title={patientFullName}
                    subtitle={tVisits('subtitle')}
                    count={filteredVisits.length}
                >
                    <div className="flex flex-wrap items-center gap-2.5">
                        <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                        >
                            <Link href={`/clinic/${clinicSlug}/patients`}>
                                {isRtl ? (
                                    <ArrowRight className="h-3.5 w-3.5" />
                                ) : (
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                )}
                                <span>{tVisits('back_to_patients')}</span>
                            </Link>
                        </Button>

                        <Button
                            type="button"
                            onClick={handleOpenAdd}
                            className="gap-2 cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                            <span>{tVisits('add_new')}</span>
                        </Button>
                    </div>
                </PageHeader>

                {/* Patient Quick Context Strip */}
                {(patient.phone || patient.pivot?.file_number) && (
                    <div className="flex flex-wrap items-center gap-2">
                        {patient.pivot?.file_number && (
                            <Badge
                                variant="outline"
                                className="gap-1.5 py-1 px-2.5 font-mono text-xs bg-primary/5 text-primary border-primary/20"
                            >
                                <FileText className="h-3 w-3" />
                                <span>{patient.pivot.file_number}</span>
                            </Badge>
                        )}
                        {patient.phone && (
                            <Badge
                                variant="outline"
                                className="gap-1.5 py-1 px-2.5 text-xs bg-white dark:bg-gray-900"
                            >
                                <Phone className="h-3 w-3 text-gray-400" />
                                <span dir="ltr">{patient.phone}</span>
                            </Badge>
                        )}
                    </div>
                )}

                <VisitsStats stats={stats} />

                <VisitsFilterSearch
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    typeFilter={typeFilter}
                    setTypeFilter={setTypeFilter}
                />

                <VisitsTable
                    filteredVisits={filteredVisits}
                    handleOpenAdd={handleOpenAdd}
                    onEditVisit={handleEditVisit}
                    patient={patient}
                    visit_fields={allVisitFields}
                />
            </div>

            <VisitDialog
                key={`${editingVisit?.id ?? 'new'}-${isAddModalOpen ? 'open' : 'closed'}`}
                isAddModalOpen={isAddModalOpen}
                handleCloseModal={handleCloseModal}
                editingVisit={editingVisit}
                patient={patient}
                medications={medications}
                visit_fields={allVisitFields}
            />
        </ClinicLayout>
    );
}
