import {
    Activity,
    Clock,
    Eye,
    FileImage,
    Loader2,
    MoreHorizontal,
    Pencil,
    Pill,
    Share2,
    Stethoscope,
    Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import useImport from '@/hooks/use-import';
import type { Visit, VisitField, VisitFieldValue } from '@/types';

interface VisitCardProps {
    visit: Visit;
    visit_fields?: VisitField[];
    generatingVisitId: number | null;
    onEdit: (visit: Visit) => void;
    onDelete: (visit: Visit) => void;
    onShareWhatsApp: (visit: Visit) => void;
    onGeneratePrescription: (visit: Visit) => void;
    onPreviewImage: (url: string) => void;
}

function renderVisitFieldValue(
    field: VisitField,
    rawValue: string | null | undefined,
) {
    if (!rawValue || rawValue.trim() === '') {
        return <span className="text-gray-400">-</span>;
    }

    if (field.type === 'checkbox') {
        try {
            const parsed = JSON.parse(rawValue);

            if (Array.isArray(parsed) && parsed.length > 0) {
                return (
                    <div className="flex flex-wrap gap-1">
                        {parsed.map((val: string, idx: number) => {
                            const opt = field.options?.find(
                                (o) => o.value === val,
                            );

                            return (
                                <Badge
                                    key={idx}
                                    variant="secondary"
                                    className="text-xs py-0 px-2 bg-blue-50 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200"
                                >
                                    {opt?.label || val}
                                </Badge>
                            );
                        })}
                    </div>
                );
            }
        } catch {
            return <span>{rawValue}</span>;
        }
    }

    if (field.type === 'select' || field.type === 'radio') {
        const opt = field.options?.find((o) => o.value === rawValue);

        return <span>{opt?.label || rawValue}</span>;
    }

    return (
        <span
            className={
                field.type === 'textarea'
                    ? 'whitespace-pre-wrap font-normal text-gray-700 dark:text-gray-300'
                    : ''
            }
        >
            {rawValue}
            {field.unit && (
                <span className="text-xs text-gray-500 dark:text-gray-400 font-normal ms-1">
                    ({field.unit})
                </span>
            )}
        </span>
    );
}

export default function VisitCard({
    visit,
    visit_fields = [],
    generatingVisitId,
    onEdit,
    onDelete,
    onShareWhatsApp,
    onGeneratePrescription,
    onPreviewImage,
}: VisitCardProps) {
    const { t, tVisits, tc } = useImport();
    const isExamination = visit.type === 'examination';
    const meds = visit.visit_medications || [];

    const fieldValuesList: VisitFieldValue[] =
        visit.field_values ||
        (visit as Visit & { fieldValues?: VisitFieldValue[] }).fieldValues ||
        [];

    const recordedFieldValues = fieldValuesList
        .map((fv) => {
            const field =
                fv.field ||
                visit_fields.find((f) => f.id === fv.visit_field_id);

            return {
                field,
                value: fv.value,
            };
        })
        .filter(
            (item): item is { field: VisitField; value: string } =>
                Boolean(item.field) &&
                item.value !== null &&
                item.value !== undefined &&
                item.value !== '' &&
                item.value !== '[]',
        );

    const isGenerating = generatingVisitId === visit.id;

    return (
        <Card className="group border-gray-200 dark:border-gray-800 shadow-xs hover:shadow-md hover:border-primary/40 dark:hover:border-primary/40 transition-all duration-200 overflow-hidden">
            <CardContent className="p-5 space-y-5">
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                        <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                                isExamination
                                    ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200/70 dark:border-blue-900/50'
                                    : 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-200/70 dark:border-purple-900/50'
                            }`}
                        >
                            <Stethoscope className="h-5 w-5" />
                        </div>

                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge
                                    className={
                                        isExamination
                                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 hover:bg-blue-100'
                                            : 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 hover:bg-purple-100'
                                    }
                                >
                                    {isExamination
                                        ? tVisits('examination')
                                        : tVisits('follow_up')}
                                </Badge>

                                {visit.image_url && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            onPreviewImage(visit.image_url!)
                                        }
                                        className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 px-2 py-0.5 rounded-full transition-colors cursor-pointer"
                                    >
                                        <FileImage className="h-3 w-3" />
                                        <span>
                                            {tVisits('view_prescription')}
                                        </span>
                                    </button>
                                )}
                            </div>

                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                                <span dir="ltr">
                                    {new Date(
                                        visit.visited_at,
                                    ).toLocaleString()}
                                </span>
                            </p>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onShareWhatsApp(visit)}
                            className="hidden sm:inline-flex h-8 gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                        >
                            <Share2 className="h-3.5 w-3.5" />
                            <span>{tVisits('whatsapp')}</span>
                        </Button>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 border border-gray-200 dark:border-gray-800 cursor-pointer"
                                >
                                    <MoreHorizontal className="h-4 w-4" />
                                    <span className="sr-only">
                                        {tc('actions')}
                                    </span>
                                </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuItem
                                    onClick={() => onShareWhatsApp(visit)}
                                    className="text-emerald-600 focus:text-emerald-600 cursor-pointer"
                                >
                                    <Share2 className="h-4 w-4 me-2" />
                                    {tVisits('whatsapp')}
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                    onClick={() => onEdit(visit)}
                                    className="text-amber-600 focus:text-amber-600 cursor-pointer"
                                >
                                    <Pencil className="h-4 w-4 me-2" />
                                    {tc('edit')}
                                </DropdownMenuItem>

                                {visit.image_url && (
                                    <DropdownMenuItem
                                        onClick={() =>
                                            onPreviewImage(visit.image_url!)
                                        }
                                        className="text-emerald-600 focus:text-emerald-600 cursor-pointer"
                                    >
                                        <Eye className="h-4 w-4 me-2" />
                                        {tVisits('view_prescription')}
                                    </DropdownMenuItem>
                                )}

                                <DropdownMenuItem
                                    onClick={() =>
                                        onGeneratePrescription(visit)
                                    }
                                    disabled={isGenerating}
                                    className="text-blue-600 focus:text-blue-600 cursor-pointer"
                                >
                                    {isGenerating ? (
                                        <>
                                            <Loader2 className="h-4 w-4 me-2 animate-spin" />
                                            {tVisits('generating')}
                                        </>
                                    ) : (
                                        <>
                                            <FileImage className="h-4 w-4 me-2" />
                                            {visit.image_url
                                                ? tVisits(
                                                      'regenerate_prescription',
                                                  )
                                                : tVisits(
                                                      'generate_prescription',
                                                  )}
                                        </>
                                    )}
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem
                                    onClick={() => onDelete(visit)}
                                    className="text-red-600 focus:bg-red-50 focus:text-red-600 dark:focus:bg-red-950/40 cursor-pointer"
                                >
                                    <Trash2 className="h-4 w-4 me-2" />
                                    {tc('delete')}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {/* Clinical Details / Dynamic Fields */}
                {recordedFieldValues.length > 0 && (
                    <div>
                        <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                            <Activity className="h-3.5 w-3.5 text-blue-500" />
                            <span>
                                {tVisits('clinical_details')} (
                                {recordedFieldValues.length})
                            </span>
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                            {recordedFieldValues.map(({ field, value }) => {
                                const isLong = field.type === 'textarea';

                                return (
                                    <div
                                        key={field.id}
                                        className={`bg-gray-50/80 dark:bg-gray-800/60 rounded-xl p-2.5 border border-gray-100 dark:border-gray-800 text-xs ${
                                            isLong
                                                ? 'col-span-2 sm:col-span-3 md:col-span-4'
                                                : ''
                                        }`}
                                    >
                                        <span className="text-gray-500 dark:text-gray-400 font-medium block truncate mb-1">
                                            {field.label}
                                        </span>
                                        <div className="font-semibold text-gray-800 dark:text-gray-200">
                                            {renderVisitFieldValue(
                                                field,
                                                value,
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Prescribed Medications */}
                <div>
                    <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                        <Pill className="h-3.5 w-3.5 text-primary" />
                        <span>
                            {tVisits('prescribed_medications')} ({meds.length})
                        </span>
                    </h4>
                    {meds.length === 0 ? (
                        <p className="text-xs text-gray-400 italic">
                            {t(
                                'visits.no_medications_added',
                                'No medications prescribed for this visit.',
                            )}
                        </p>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {meds.map((vm, idx) => (
                                <Badge
                                    key={vm.id || idx}
                                    variant="secondary"
                                    className="bg-primary/10 text-primary border border-primary/20 text-xs py-1 px-2.5 font-medium flex items-center gap-1.5"
                                >
                                    <Pill className="h-3 w-3 shrink-0" />
                                    <span>{vm.medication_name}</span>
                                </Badge>
                            ))}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
