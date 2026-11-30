import { router } from '@inertiajs/react';
import { toPng } from 'html-to-image';
import { AlertCircle, Download, ExternalLink, FileImage } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import useAuthClinics from '@/hooks/use-auth-clinics';
import useImport from '@/hooks/use-import';
import type { Patient, Visit, VisitField } from '@/types';
import NoVisits from './no-visits';
import VisitCard from './visit-card';
import VisitPrescription from './visit-prescription';

interface VisitsTableProps {
    filteredVisits: Visit[];
    handleOpenAdd: () => void;
    onEditVisit: (visit: Visit) => void;
    patient: Patient;
    visit_fields?: VisitField[];
}

export default function VisitsTable({
    filteredVisits,
    handleOpenAdd,
    onEditVisit,
    patient,
    visit_fields = [],
}: VisitsTableProps) {
    const { t, tVisits, tc } = useImport();
    const { authClinic } = useAuthClinics();
    const prescriptionRef = useRef<HTMLDivElement>(null);

    const [deletingVisit, setDeletingVisit] = useState<Visit | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [prescriptionVisit, setPrescriptionVisit] = useState<Visit | null>(
        null,
    );
    const [generatingVisitId, setGeneratingVisitId] = useState<number | null>(
        null,
    );
    const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

    const generateAndUploadPrescription = async (visit: Visit) => {
        try {
            setGeneratingVisitId(visit.id);
            setPrescriptionVisit(visit);

            await new Promise((resolve) => setTimeout(resolve, 150));

            if (!prescriptionRef.current) {
                toast.error(
                    t(
                        'visits.prescription_not_found',
                        'Prescription template not found',
                    ),
                );

                return null;
            }

            const toastId = toast.loading(
                tVisits(
                    'generating_prescription',
                   
                ),
            );

            const dataUrl = await toPng(prescriptionRef.current, {
                pixelRatio: 2,
                backgroundColor: '#ffffff',
                cacheBust: true,
            });

            const clinicParam = authClinic?.slug || authClinic?.id;

            const response = await fetch(
                `/clinic/${clinicParam}/patients/${patient.id}/visits/${visit.id}/prescription-image`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN':
                            document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') || '',
                    },
                    body: JSON.stringify({
                        image: dataUrl,
                    }),
                },
            );

            const result = await response.json();

            toast.dismiss(toastId);

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Failed to upload prescription',
                );
            }

            toast.success(
                tVisits(
                    'visits.prescription_generated',
                    'Prescription image generated and saved successfully!',
                ),
            );

            router.reload({ only: ['visits'] });

            return result.url as string;
        } catch (error) {
            toast.dismiss();
            const message =
                error instanceof Error ? error.message : undefined;
            toast.error(
                message ||
                    t(
                        'visits.prescription_generate_error',
                        'Failed to generate prescription image.',
                    ),
            );

            return null;
        } finally {
            setGeneratingVisitId(null);
        }
    };

    const handleShareWhatsApp = async (visit: Visit) => {
        const rawPhone = patient.phone || patient.secondary_phone;

        if (!rawPhone || !rawPhone.trim()) {
            toast.error(
                t(
                    'visits.no_phone_error',
                    'Patient phone number is not available for WhatsApp sharing.',
                ),
            );

            return;
        }

        let cleanPhone = rawPhone.replace(/[^0-9]/g, '');

        if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
            cleanPhone = `2${cleanPhone}`;
        }

        let imageUrl = visit.image_url;

        if (!imageUrl) {
            imageUrl = await generateAndUploadPrescription(visit);
        }

        const clinicName = authClinic?.name || 'Medical Clinic';
        const patientName =
            `${patient.first_name || ''} ${patient.last_name || ''}`.trim();
        const visitTypeStr =
            visit.type === 'examination'
                ? 'كشف / Examination'
                : 'إعادة / Follow-up';
        const visitDateStr = new Date(visit.visited_at).toLocaleString();

        const medsList = (visit.visit_medications || [])
            .map((m, i) => `${i + 1}. ${m.medication_name}`)
            .join('\n');

        const prescriptionImageSection = imageUrl
            ? `\n📄 *رابط صورة الروشتة / Prescription Image:*\n${imageUrl}\n`
            : '';

        const message = `🏥 *${clinicName}*
------------------------------
👤 *المريض / Patient:* ${patientName}
📋 *نوع الزيارة / Visit Type:* ${visitTypeStr}
📅 *التاريخ / Date:* ${visitDateStr}

💊 *الروشتة والأدوية الموصوفة / Prescribed Medications:*
${medsList || 'لا توجد أدوية موصوفة / No medications prescribed'}
${prescriptionImageSection}
✨ *مع تمنياتنا بالشفاء العاجل! / Get well soon!*`;

        const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    };

    const handleDelete = () => {
        if (!deletingVisit || !authClinic?.slug || !patient?.id) {
            return;
        }

        setIsDeleting(true);
        router.delete(
            `/clinic/${authClinic.slug}/patients/${patient.id}/visits/${deletingVisit.id}`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        t(
                            'visits.deleted_success',
                            'Visit record deleted successfully!',
                        ),
                    );
                    setDeletingVisit(null);
                },
                onError: () => {
                    toast.error('Failed to delete visit');
                },
                onFinish: () => setIsDeleting(false),
            },
        );
    };

    return (
        <>
            <div className="space-y-4">
                {filteredVisits.length === 0 ? (
                    <NoVisits handleOpenAdd={handleOpenAdd} />
                ) : (
                    filteredVisits.map((visit) => (
                        <VisitCard
                            key={visit.id}
                            visit={visit}
                            visit_fields={visit_fields}
                            generatingVisitId={generatingVisitId}
                            onEdit={onEditVisit}
                            onDelete={setDeletingVisit}
                            onShareWhatsApp={handleShareWhatsApp}
                            onGeneratePrescription={
                                generateAndUploadPrescription
                            }
                            onPreviewImage={setPreviewImageUrl}
                        />
                    ))
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={Boolean(deletingVisit)}
                onOpenChange={(open) => {
                    if (!open) {
                        setDeletingVisit(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="text-red-600 flex items-center gap-2">
                            <AlertCircle className="h-5 w-5" />
                            {tVisits('delete')}
                        </DialogTitle>
                        <DialogDescription>
                            {t(
                                'visits.delete_confirm',
                                'Are you sure you want to delete this visit record?',
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingVisit(null)}
                        >
                            {tc('cancel')}
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? tc('processing') : tc('delete')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Prescription Preview Modal */}
            <Dialog
                open={Boolean(previewImageUrl)}
                onOpenChange={(open) => {
                    if (!open) {
                        setPreviewImageUrl(null);
                    }
                }}
            >
                <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-4">
                    <DialogHeader className="flex flex-row items-center justify-between pb-2 border-b">
                        <DialogTitle className="text-base font-bold flex items-center gap-2">
                            <FileImage className="h-5 w-5 text-blue-600" />
                            {t(
                                'visits.prescription_preview',
                                'Prescription Image',
                            )}
                        </DialogTitle>
                        {previewImageUrl && (
                            <div className="flex items-center gap-2 me-6">
                                <a
                                    href={previewImageUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1.5 rounded-md"
                                >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                    {t('common.open', 'Open in new tab')}
                                </a>
                                <a
                                    href={previewImageUrl}
                                    download="prescription.webp"
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 px-2.5 py-1.5 rounded-md"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    {t('common.download', 'Download')}
                                </a>
                            </div>
                        )}
                    </DialogHeader>
                    <div className="flex-1 overflow-auto py-2 flex justify-center bg-slate-100 dark:bg-slate-900 rounded-lg">
                        {previewImageUrl && (
                            <img
                                src={previewImageUrl}
                                alt="Prescription"
                                className="max-w-full h-auto rounded-md shadow-md object-contain"
                            />
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Off-screen Prescription Template for html-to-image capture */}
            <div
                className="fixed left-[-9999px] top-0 pointer-events-none z-[-100]"
                aria-hidden="true"
            >
                <div ref={prescriptionRef} className="bg-white">
                    {prescriptionVisit && (
                        <VisitPrescription
                            clinic={authClinic}
                            patient={patient}
                            visit={prescriptionVisit}
                        />
                    )}
                </div>
            </div>
        </>
    );
}
