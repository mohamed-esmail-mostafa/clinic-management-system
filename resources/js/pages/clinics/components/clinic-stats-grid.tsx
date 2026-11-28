import { Building2, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import useImport from '@/hooks/use-import';
import { ClinicStats } from '@/types/clinic';

interface ClinicStatsGridProps {
    stats: ClinicStats;
}

export default function ClinicStatsGrid({ stats }: ClinicStatsGridProps) {
    const { tClinic } = useImport();

    const items = [
        {
            label: tClinic('total'),
            value: stats.total,
            icon: Building2,
            iconClass: 'bg-primary/10 text-primary',
        },
        {
            label: tClinic('active_count'),
            value: stats.active,
            icon: CheckCircle2,
            iconClass:
                'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
        },
        {
            label: tClinic('inactive_count'),
            value: stats.inactive,
            icon: XCircle,
            iconClass: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {items.map((item) => {
                const Icon = item.icon;
                return (
                    <Card
                        key={item.label}
                        className="border-gray-100 dark:border-gray-800 shadow-xs"
                    >
                        <CardContent className="p-5 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    {item.label}
                                </p>
                                <h3 className="text-2xl font-extrabold text-gray-900 dark:text-gray-100 mt-1">
                                    {item.value}
                                </h3>
                            </div>
                            <div
                                className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.iconClass}`}
                            >
                                <Icon size={24} />
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
