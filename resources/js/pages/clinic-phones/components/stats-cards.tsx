import React from 'react'
import { Card, CardContent } from '@/components/ui/card';
import useImport from '@/hooks/use-import';
import { Phone, Star, MessageCircle, CheckCircle2 } from 'lucide-react'
export default function StatsCards({ stats }: any) {
    const { t } = useImport()
    return (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="shadow-xs">
                <CardContent className="p-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-medium text-muted-foreground">
                            {t('clinic_phones.total', 'Total Numbers')}
                        </p>
                        <p className="text-2xl font-bold mt-1">
                            {stats.total}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <Phone className="h-5 w-5" />
                    </div>
                </CardContent>
            </Card>

            <Card className="shadow-xs">
                <CardContent className="p-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-medium text-muted-foreground">
                            {t('clinic_phones.primary_count', 'Primary Line')}
                        </p>
                        <p className="text-lg font-bold text-primary mt-1 font-mono truncate max-w-[150px]">
                            {stats.primary}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <Star className="h-5 w-5 fill-primary" />
                    </div>
                </CardContent>
            </Card>

            <Card className="shadow-xs">
                <CardContent className="p-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-medium text-muted-foreground">
                            {t('clinic_phones.whatsapp_count', 'WhatsApp Lines')}
                        </p>
                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                            {stats.whatsapp}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600">
                        <MessageCircle className="h-5 w-5" />
                    </div>
                </CardContent>
            </Card>

            <Card className="shadow-xs">
                <CardContent className="p-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-medium text-muted-foreground">
                            {t('clinic_phones.active_count', 'Active Lines')}
                        </p>
                        <p className="text-2xl font-bold text-primary mt-1">
                            {stats.active}
                        </p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <CheckCircle2 className="h-5 w-5" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
