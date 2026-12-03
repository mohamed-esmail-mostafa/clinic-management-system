import React from 'react'
import { Card, CardContent } from '@/components/ui/card';
import useImport from '@/hooks/use-import';
import { Building2, CheckCircle2, XCircle } from 'lucide-react';
export default function StatsOverview({ cities, activeCount, inactiveCount }: any) {
    const { t } = useImport()
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <Card className="border-gray-100 dark:border-gray-800 shadow-xs">
                <CardContent className="p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            {t('cities.total')}
                        </p>
                        <h3 className="text-2xl font-extrabold text-gray-900 dark:text-gray-100 mt-1">
                            {cities.length}
                        </h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <Building2 size={24} />
                    </div>
                </CardContent>
            </Card>

            <Card className="border-gray-100 dark:border-gray-800 shadow-xs">
                <CardContent className="p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            {t('cities.active_count')}
                        </p>
                        <h3 className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                            {activeCount}
                        </h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center">
                        <CheckCircle2 size={24} />
                    </div>
                </CardContent>
            </Card>

            <Card className="border-gray-100 dark:border-gray-800 shadow-xs">
                <CardContent className="p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            {t('cities.inactive_count', 'Inactive Cities')}
                        </p>
                        <h3 className="text-2xl font-extrabold text-rose-500 dark:text-rose-400 mt-1">
                            {inactiveCount}
                        </h3>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center">
                        <XCircle size={24} />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
