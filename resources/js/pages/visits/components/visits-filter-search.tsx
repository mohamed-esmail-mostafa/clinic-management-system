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

interface VisitsFilterSearchProps {
    searchTerm: string;
    setSearchTerm: (value: string) => void;
    typeFilter: string;
    setTypeFilter: (value: string) => void;
}

export default function VisitsFilterSearch({
    searchTerm,
    setSearchTerm,
    typeFilter,
    setTypeFilter,
}: VisitsFilterSearchProps) {
    const { isRtl, t, tVisits } = useImport();
    const hasFilters = searchTerm.trim() !== '' || typeFilter !== 'all';

    return (
        <Card className="border-gray-200 dark:border-gray-800 shadow-xs">
            <CardContent className="p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                <div className="relative flex-1">
                    <Search
                        className={`absolute top-1/2 -translate-y-1/2 ${isRtl ? 'right-3' : 'left-3'} h-4 w-4 text-gray-400 pointer-events-none`}
                    />
                    <Input
                        placeholder={tVisits('search_placeholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={isRtl ? 'pr-9 pl-8' : 'pl-9 pr-8'}
                    />
                    {searchTerm && (
                        <button
                            type="button"
                            onClick={() => setSearchTerm('')}
                            className={`absolute top-1/2 -translate-y-1/2 ${isRtl ? 'left-2.5' : 'right-2.5'} text-gray-400 hover:text-gray-600 dark:hover:text-gray-200`}
                            aria-label="Clear search"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="w-full md:w-48">
                            <SelectValue placeholder={tVisits('type')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {tVisits('all_types')}
                            </SelectItem>
                            <SelectItem value="examination">
                                {tVisits('examination')}
                            </SelectItem>
                            <SelectItem value="follow_up">
                                {tVisits('follow_up')}
                            </SelectItem>
                        </SelectContent>
                    </Select>

                    {hasFilters && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSearchTerm('');
                                setTypeFilter('all');
                            }}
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
