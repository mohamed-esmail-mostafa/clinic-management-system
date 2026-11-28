import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { Users } from 'lucide-react';
import PageHeader from '@/components/shared/page-header';
import Pagination from '@/components/shared/pagination';
import useImport from '@/hooks/use-import';
import AdminLayout from '@/layouts/admin-layout';
import { PaginatedUsers, UserStats } from '@/types/auth';
import { Role } from '@/types/role';
import UserCard from './components/user-card';
import UserFiltersBar from './components/user-filters-bar';
import UserStatsGrid from './components/user-stats-grid';

interface UsersPageProps {
    users: PaginatedUsers;
    stats?: UserStats;
    roles?: Role[];
    filters?: {
        search?: string;
        role_id?: string;
    };
}

export default function UsersPage({
    users,
    stats = {
        total: users.total,
        with_role: users.data.filter((u) => Boolean(u.role)).length,
        without_role: users.data.filter((u) => !u.role).length,
    },
    roles = [],
    filters = {},
}: UsersPageProps) {
    const { tUsers } = useImport();

    const [searchTerm, setSearchTerm] = useState(filters.search ?? '');
    const [roleId, setRoleId] = useState(filters.role_id ?? '');
    const isInitialMount = useRef(true);

    const fetchUsers = (nextSearch: string, nextRoleId: string) => {
        const params: Record<string, string> = {};
        if (nextSearch.trim()) {
            params.search = nextSearch.trim();
        }
        if (nextRoleId) {
            params.role_id = nextRoleId;
        }

        router.get('/users/page', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        const timer = setTimeout(() => {
            fetchUsers(searchTerm, roleId);
        }, 350);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    const handleRoleChange = (nextRoleId: string) => {
        setRoleId(nextRoleId);
        fetchUsers(searchTerm, nextRoleId);
    };

    return (
        <AdminLayout title={tUsers('title')}>
            <div className="space-y-6">
                <PageHeader
                    icon={<Users size={22} />}
                    title={tUsers('title')}
                    subtitle={tUsers('subtitle')}
                />

                <UserStatsGrid stats={stats} />

                <UserFiltersBar
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    roleId={roleId}
                    onRoleChange={handleRoleChange}
                    roles={roles}
                />

                {users.data.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {users.data.map((user) => (
                            <UserCard key={user.id} user={user} />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-12 text-center text-gray-400 shadow-xs">
                        <Users
                            size={40}
                            className="mx-auto text-gray-300 dark:text-gray-700 mb-3"
                        />
                        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            {tUsers('no_users')}
                        </p>
                    </div>
                )}

                <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden shadow-xs">
                    <Pagination
                        links={users.links}
                        from={users.from ?? undefined}
                        to={users.to ?? undefined}
                        total={users.total}
                    />
                </div>
            </div>
        </AdminLayout>
    );
}
