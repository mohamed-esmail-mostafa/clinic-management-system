import { FlaskConical, Layers, Pencil, Pill, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import useImport from '@/hooks/use-import';
import type { Medication } from '@/types/medication';

interface MedicationCardProps {
    medication: Medication;
    onEdit: (medication: Medication) => void;
    onDelete: (medication: Medication) => void;
    onToggleStatus: (medication: Medication) => void;
}

export default function MedicationCard({
    medication,
    onEdit,
    onDelete,
    onToggleStatus,
}: MedicationCardProps) {
    const { t } = useImport();

    const dosageStrength = medication.strength
        ? `${medication.strength}${medication.unit ? ` ${medication.unit}` : ''}`
        : null;

    return (
        <Card className="group border-gray-200 dark:border-gray-800 shadow-xs hover:shadow-md hover:border-primary/40 dark:hover:border-primary/40 transition-all duration-200 flex flex-col justify-between overflow-hidden">
            <CardContent className="p-5 flex flex-col justify-between gap-4 h-full">
                {/* Top Header: Icon, Name, Generic Name & Quick Actions */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                        <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                                medication.is_active
                                    ? 'bg-primary/10 text-primary border-primary/20'
                                    : 'bg-gray-100 dark:bg-gray-800 text-gray-400 border-gray-200 dark:border-gray-700'
                            }`}
                        >
                            <Pill className="h-5 w-5" />
                        </div>

                        <div className="min-w-0">
                            <h3
                                className="font-bold text-gray-900 dark:text-white text-base leading-snug truncate"
                                title={medication.name}
                            >
                                {medication.name}
                            </h3>
                            <p
                                className="text-xs text-gray-500 dark:text-gray-400 italic truncate mt-0.5"
                                title={medication.generic_name || undefined}
                            >
                                {medication.generic_name ||
                                    t(
                                        'medications.no_generic',
                                        'No generic name',
                                    )}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => onEdit(medication)}
                            className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                            title={t('medications.edit', 'Edit Medication')}
                            aria-label={t(
                                'medications.edit',
                                'Edit Medication',
                            )}
                        >
                            <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => onDelete(medication)}
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40"
                            title={t(
                                'medications.delete',
                                'Delete Medication',
                            )}
                            aria-label={t(
                                'medications.delete',
                                'Delete Medication',
                            )}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Middle Metadata: Form & Strength */}
                <div className="flex flex-wrap items-center gap-2">
                    {medication.form ? (
                        <Badge
                            variant="outline"
                            className="text-xs capitalize font-medium bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 gap-1.5 py-1 px-2.5"
                        >
                            <Layers className="h-3 w-3 text-gray-400" />
                            <span>{medication.form}</span>
                        </Badge>
                    ) : (
                        <Badge
                            variant="outline"
                            className="text-xs font-normal text-gray-400 border-dashed py-1 px-2.5"
                        >
                            {t('medications.no_form', 'Unspecified form')}
                        </Badge>
                    )}

                    {dosageStrength && (
                        <Badge
                            variant="outline"
                            className="bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200 dark:border-purple-900/50 font-mono text-xs gap-1.5 py-1 px-2.5"
                        >
                            <FlaskConical className="h-3 w-3" />
                            <span dir="ltr">{dosageStrength}</span>
                        </Badge>
                    )}
                </div>

                {/* Footer: Status Switch & Badge */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-gray-100 dark:border-gray-800/80">
                    <div className="flex items-center gap-2.5">
                        <Switch
                            checked={medication.is_active}
                            onCheckedChange={() => onToggleStatus(medication)}
                            aria-label={t(
                                'medications.is_active',
                                'Active Status',
                            )}
                        />
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            {t('medications.is_active', 'Status')}
                        </span>
                    </div>

                    <Badge
                        className={
                            medication.is_active
                                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50 hover:bg-emerald-500/15'
                                : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-100'
                        }
                    >
                        {medication.is_active
                            ? t('medications.active', 'Active')
                            : t('medications.inactive', 'Inactive')}
                    </Badge>
                </div>
            </CardContent>
        </Card>
    );
}
