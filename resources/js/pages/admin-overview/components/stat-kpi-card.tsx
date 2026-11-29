import { ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface StatKpiCardProps {
    label: string;
    value: number | string;
    icon: ReactNode;
    iconBgClass?: string;
    subtext?: ReactNode;
    href?: string;
}

export default function StatKpiCard({
    label,
    value,
    icon,
    iconBgClass = 'bg-primary/10 text-primary',
    subtext,
    href,
}: StatKpiCardProps) {
    const content = (
        <Card className="border-gray-100 dark:border-gray-800 shadow-xs hover:shadow-md hover:border-primary/30 transition-all duration-200 h-full">
            <CardContent className="p-5 flex flex-col justify-between gap-4 h-full">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 truncate">
                            {label}
                        </p>
                        <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100 mt-1.5 tracking-tight">
                            {typeof value === 'number'
                                ? value.toLocaleString()
                                : value}
                        </h3>
                    </div>
                    <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBgClass}`}
                    >
                        {icon}
                    </div>
                </div>

                {(subtext || href) && (
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-gray-800/70 text-xs text-gray-500 dark:text-gray-400">
                        <div className="min-w-0 truncate">{subtext}</div>
                        {href && (
                            <ArrowUpRight
                                size={14}
                                className="text-gray-400 group-hover:text-primary shrink-0 transition-colors"
                            />
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );

    if (href) {
        return (
            <Link href={href} className="group block h-full">
                {content}
            </Link>
        );
    }

    return content;
}
