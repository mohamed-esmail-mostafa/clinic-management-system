import { ReactNode } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import useImport from '@/hooks/use-import';

export interface DistributionItem {
    key: string | number;
    label: string;
    count: number;
    barClass?: string;
    badgeText?: string;
}

interface AdminDistributionCardProps {
    title: string;
    description: string;
    icon: ReactNode;
    items: DistributionItem[];
}

export default function AdminDistributionCard({
    title,
    description,
    icon,
    items,
}: AdminDistributionCardProps) {
    const { tAdmin } = useImport();
    const total = items.reduce((sum, item) => sum + item.count, 0);

    return (
        <Card className="border-gray-100 dark:border-gray-800 shadow-xs h-full">
            <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold flex items-center gap-2 text-gray-900 dark:text-gray-100">
                    <span className="p-1.5 rounded-lg bg-primary/10 text-primary">
                        {icon}
                    </span>
                    <span>{title}</span>
                </CardTitle>
                <CardDescription className="text-xs">
                    {description}
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                {items.length > 0 ? (
                    items.map((item) => {
                        const percentage =
                            total > 0
                                ? Math.round((item.count / total) * 100)
                                : 0;

                        return (
                            <div key={item.key} className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="font-semibold text-gray-800 dark:text-gray-200 truncate">
                                            {item.label}
                                        </span>
                                        {item.badgeText && (
                                            <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-[10px] font-medium text-gray-500 dark:text-gray-400">
                                                {item.badgeText}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="font-bold text-gray-900 dark:text-gray-100">
                                            {item.count.toLocaleString()}
                                        </span>
                                        <span className="text-gray-400 w-9 text-end">
                                            {percentage}%
                                        </span>
                                    </div>
                                </div>

                                <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-500 ${
                                            item.barClass ?? 'bg-primary'
                                        }`}
                                        style={{ width: `${percentage}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <p className="text-xs text-gray-400 py-6 text-center">
                        {tAdmin('no_data')}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
