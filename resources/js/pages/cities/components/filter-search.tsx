import React from 'react'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

import { Input } from '@/components/ui/input';

import {

    Search,

} from 'lucide-react';
import useImport from '@/hooks/use-import';
export default function FilterSearch({ searchTerm, setSearchTerm, governorateFilter, setGovernorateFilter, governorates }: any) {
    const { t, isRtl } = useImport()
    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
                <Search
                    size={16}
                    className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${isRtl ? 'right-3' : 'left-3'
                        }`}
                />
                <Input
                    placeholder={t('cities.search_placeholder', 'Search cities...')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`${isRtl ? 'pr-9 pl-4' : 'pl-9 pr-4'} `}
                />
            </div>

            <div className="w-full sm:w-60">
                <Select value={governorateFilter} onValueChange={setGovernorateFilter}>
                    <SelectTrigger >
                        <SelectValue placeholder={t('cities.select_governorate')} />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-900">
                        <SelectItem value="all">
                            {t('cities.select_governorate')}
                        </SelectItem>
                        {governorates.map((gov: any) => (
                            <SelectItem key={gov.id} value={String(gov.id)}>
                                {isRtl ? gov.name_ar : gov.name_en}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    )
}
