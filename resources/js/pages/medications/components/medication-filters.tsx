import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import useImport from '@/hooks/use-import';
import { DOSAGE_FORMS } from '../constants/medication-options';

interface MedicationFiltersProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    formFilter: string;
    onFormFilterChange: (value: string) => void;
    statusFilter: string;
    onStatusFilterChange: (value: string) => void;
    hasActiveFilters: boolean;
    onClearFilters: () => void;
}

export default function MedicationFilters({
    searchTerm,
    onSearchChange,
    formFilter,
    onFormFilterChange,
    statusFilter,
    onStatusFilterChange,
    hasActiveFilters,
    onClearFilters,
}: MedicationFiltersProps) {
    const { t, isRtl } = useImport();

    return (
        <Card className="border-gray-200 dark:border-gray-800 shadow-xs">
            <CardContent className="p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                <div className="relative flex-1">
                    <Search
                        className={`absolute top-1/2 -translate-y-1/2 ${isRtl ? 'right-3' : 'left-3'} h-4 w-4 text-gray-400 pointer-events-none`}
                    />
                    <Input
                        placeholder={t(
                            'medications.search_placeholder',
                            'Search by medication name or generic name...',
                        )}
                        value={searchTerm}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className={isRtl ? 'pr-9 pl-8' : 'pl-9 pr-8'}
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => onSearchChange('')}
                            className={`absolute top-1/2 -translate-y-1/2 ${isRtl ? 'left-2.5' : 'right-2.5'} text-gray-400 hover:text-gray-600 dark:hover:text-gray-200`}
                            aria-label="Clear search"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:flex items-center gap-3">
                    <Select value={formFilter} onValueChange={onFormFilterChange}>
                        <SelectTrigger className="w-full md:w-[170px]">
                            <SelectValue
                                placeholder={t(
                                    'medications.form',
                                    'Dosage Form',
                                )}
                            />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('medications.all_forms', 'All Forms')}
                            </SelectItem>
                            {DOSAGE_FORMS.map((form) => (
                                <SelectItem key={form} value={form}>
                                    {form}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={statusFilter}
                        onValueChange={onStatusFilterChange}
                    >
                        <SelectTrigger className="w-full md:w-[150px]">
                            <SelectValue
                                placeholder={t(
                                    'medications.is_active',
                                    'Status',
                                )}
                            />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('medications.all_statuses', 'All Statuses')}
                            </SelectItem>
                            <SelectItem value="active">
                                {t('medications.active', 'Active')}
                            </SelectItem>
                            <SelectItem value="inactive">
                                {t('medications.inactive', 'Inactive')}
                            </SelectItem>
                        </SelectContent>
                    </Select>

                    {hasActiveFilters && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={onClearFilters}
                            className="text-gray-500 hover:text-gray-900 dark:hover:text-white gap-1.5 shrink-0"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>{t('common.reset', 'Reset')}</span>
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
