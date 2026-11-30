import { Pill, Plus, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import useImport from '@/hooks/use-import';

interface MedicationEmptyStateProps {
    hasActiveFilters: boolean;
    onClearFilters: () => void;
    onAddNew: () => void;
}

export default function MedicationEmptyState({
    hasActiveFilters,
    onClearFilters,
    onAddNew,
}: MedicationEmptyStateProps) {
    const { t } = useImport();

    return (
        <Card className="border-gray-200 dark:border-gray-800 border-dashed shadow-xs">
            <CardContent className="py-14 px-6 flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                    <Pill className="h-7 w-7" />
                </div>

                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    {t('medications.no_medications', 'No medications found.')}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 max-w-sm">
                    {hasActiveFilters
                        ? t(
                              'medications.no_matching_filters',
                              'Try adjusting your search or filter criteria to find what you are looking for.',
                          )
                        : t(
                              'medications.empty_hint',
                              'Start building your clinic pharmacy catalog by adding your first medication.',
                          )}
                </p>

                <div className="mt-5">
                    {hasActiveFilters ? (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClearFilters}
                            className="gap-2"
                        >
                            <RotateCcw className="h-4 w-4" />
                            <span>{t('common.reset', 'Reset Filters')}</span>
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            onClick={onAddNew}
                            className="gap-2"
                        >
                            <Plus className="h-4 w-4" />
                            <span>
                                {t(
                                    'medications.add_new',
                                    'Add New Medication',
                                )}
                            </span>
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
