import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import useImport from '@/hooks/use-import'
import { Search } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function AllBookingSearchFilter({ searchTerm, setSearchTerm, dateFilter, setDateFilter, statusFilter, setStatusFilter, typeFilter, setTypeFilter }: any) {
    const { t, isRtl,tBooking } = useImport()
    return (
        <Card className="border-gray-200 dark:border-gray-800 shadow-xs">
            <CardContent className="p-4 flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className={`absolute top-1/2 -translate-y-1/2 ${isRtl ? 'right-3' : 'left-3'} h-4 w-4 text-gray-400`} />
                    <Input
                        placeholder={tBooking('search_placeholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={isRtl ? 'pr-9' : 'pl-9'}
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:w-auto">
                    <Input
                        type="date"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        className="w-full sm:w-42.5"
                    />

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full sm:w-37.5">
                            <SelectValue placeholder={tBooking('status')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">{tBooking('all_statuses')}</SelectItem>
                            <SelectItem value="pending">{tBooking('status_pending')}</SelectItem>
                            <SelectItem value="confirmed">{tBooking('status_confirmed')}</SelectItem>
                            <SelectItem value="completed">{tBooking('status_completed')}</SelectItem>
                            <SelectItem value="cancelled">{tBooking('status_cancelled')}</SelectItem>
                            <SelectItem value="no_show">{tBooking('status_no_show')}</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="w-full sm:w-37.5">
                            <SelectValue placeholder={tBooking('bookings.type', 'Type')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">{tBooking('all_types')}</SelectItem>
                            <SelectItem value="new">{tBooking('type_new')}</SelectItem>
                            <SelectItem value="follow_up">{tBooking('type_follow_up')}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>
    )
}
