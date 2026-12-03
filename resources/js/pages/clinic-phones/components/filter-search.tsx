import React from 'react'
import { Card, CardContent } from '@/components/ui/card';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import useImport from '@/hooks/use-import';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
export default function FilterSearch({ searchTerm, setSearchTerm, selectedType, setSelectedType, PHONE_TYPES }: any) {
    const { t, tc } = useImport()
    return (
        <Card className="shadow-xs">
            <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
                    {/* Search */}
                    <div className="relative w-full sm:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder={t('clinic_phones.search_placeholder', 'Search phone numbers, labels...')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9"
                        />
                    </div>

                    {/* Type Filter */}
                    <div className="w-full sm:w-48">
                        <Select value={selectedType} onValueChange={setSelectedType}>
                            <SelectTrigger>
                                <SelectValue placeholder={t('clinic_phones.type_placeholder')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    {tc('all_types')}
                                </SelectItem>
                                {PHONE_TYPES.map((pt: any) => (
                                    <SelectItem key={pt.value} value={pt.value}>
                                        {t(pt.labelKey, pt.defaultLabel)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
