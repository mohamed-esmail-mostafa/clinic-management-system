import { Search, Shield, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import useImport from '@/hooks/use-import';
import { Role } from '@/types/role';

interface UserFiltersBarProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    roleId: string;
    onRoleChange: (value: string) => void;
    roles: Role[];
}

export default function UserFiltersBar({
    searchTerm,
    onSearchChange,
    roleId,
    onRoleChange,
    roles,
}: UserFiltersBarProps) {
    const { tUsers, isRtl } = useImport();

    return (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-96">
                <Search
                    size={16}
                    className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${
                        isRtl ? 'right-3' : 'left-3'
                    }`}
                />
                <Input
                    placeholder={tUsers('search_placeholder')}
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className={`${
                        isRtl ? 'pr-9 pl-9' : 'pl-9 pr-9'
                    } h-10 rounded-xl bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 focus:ring-primary`}
                />
                {searchTerm && (
                    <button
                        type="button"
                        onClick={() => onSearchChange('')}
                        className={`absolute top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-pointer ${
                            isRtl ? 'left-3' : 'right-3'
                        }`}
                        aria-label="Clear search"
                    >
                        <X size={15} />
                    </button>
                )}
            </div>

            {/* Role Filter */}
            <div className="w-full sm:w-56">
                <Select
                    value={roleId || 'all'}
                    onValueChange={(val) =>
                        onRoleChange(val === 'all' ? '' : val)
                    }
                >
                    <SelectTrigger className="w-full h-10 rounded-xl bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                        <div className="flex items-center gap-2 truncate">
                            <Shield
                                size={14}
                                className="text-gray-400 shrink-0"
                            />
                            <SelectValue placeholder={tUsers('all_roles')} />
                        </div>
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-900">
                        <SelectItem value="all">
                            {tUsers('all_roles')}
                        </SelectItem>
                        {roles.map((role) => (
                            <SelectItem key={role.id} value={String(role.id)}>
                                {role.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
