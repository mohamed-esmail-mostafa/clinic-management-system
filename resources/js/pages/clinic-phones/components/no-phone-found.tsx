import React from 'react'
import { Card, CardContent } from '@/components/ui/card';
import {
    Phone,
    Plus,
} from 'lucide-react';
import useImport from '@/hooks/use-import';
import { Button } from '@/components/ui/button';
export default function NoPhoneFound({ searchTerm, selectedType, setEditingPhone, setIsModalOpen }: any) {
    const { t ,tc} = useImport()
    return (
        <Card className="p-12 text-center shadow-xs">
            <CardContent className="p-0 flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-muted/60 flex items-center justify-center mb-3">
                    <Phone className="h-6 w-6 text-muted-foreground/60" />
                </div>
                <h3 className="text-base font-semibold text-foreground">
                    {t('clinic_phones.no_phones')}
                </h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                    {searchTerm || selectedType !== 'all'
                        ? tc('try_adjusting_search')
                        : t('clinic_phones.subtitle')}
                </p>
                {!searchTerm && selectedType === 'all' && (
                    <Button
                        onClick={() => {
                            setEditingPhone(null);
                            setIsModalOpen(true);
                        }}
                        className="mt-4 gap-1.5"
                        size="sm"
                    >
                        <Plus className="h-4 w-4" />
                        {t('clinic_phones.add_new')}
                    </Button>
                )}
            </CardContent>
        </Card>
    )
}
