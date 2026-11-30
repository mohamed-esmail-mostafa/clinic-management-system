import { CheckCircle2, Layers, Pill, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import useImport from '@/hooks/use-import';
import type { MedicationStats } from '../hooks/use-medications';

interface MedicationStatsGridProps {
    stats: MedicationStats;
}

export default function MedicationStatsGrid({
    stats,
}: MedicationStatsGridProps) {
    const { t } = useImport();

    const items = [
        {
            key: 'total',
            label: t('medications.total', 'Total Medications'),
            value: stats.total,
            valueClass: 'text-gray-900 dark:text-white',
            iconBgClass: 'bg-primary/10 text-primary',
            icon: Pill,
        },
        {
            key: 'active',
            label: t('medications.active_count', 'Active Medications'),
            value: stats.active,
            valueClass: 'text-emerald-600 dark:text-emerald-400',
            iconBgClass:
                'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400',
            icon: CheckCircle2,
        },
        {
            key: 'inactive',
            label: t('medications.inactive_count', 'Inactive Medications'),
            value: stats.inactive,
            valueClass: 'text-gray-600 dark:text-gray-400',
            iconBgClass:
                'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400',
            icon: XCircle,
        },
        {
            key: 'forms',
            label: t('medications.forms_count', 'Dosage Forms'),
            value: stats.forms,
            valueClass: 'text-purple-600 dark:text-purple-400',
            iconBgClass:
                'bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400',
            icon: Layers,
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {items.map((item) => {
                const Icon = item.icon;

                return (
                    <Card
                        key={item.key}
                        className="border-gray-200 dark:border-gray-800 shadow-xs hover:shadow-sm transition-shadow"
                    >
                        <CardContent className="p-4 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate">
                                    {item.label}
                                </p>
                                <p
                                    className={`text-2xl font-bold mt-1 ${item.valueClass}`}
                                >
                                    {item.value.toLocaleString()}
                                </p>
                            </div>
                            <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconBgClass}`}
                            >
                                <Icon className="h-5 w-5" />
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
