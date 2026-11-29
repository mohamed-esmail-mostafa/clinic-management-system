import { Head, Link } from '@inertiajs/react';
import { CalendarCheck, LayoutDashboard, Plus, Shield } from 'lucide-react';
import PageHeader from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import useImport from '@/hooks/use-import';
import AdminLayout from '@/layouts/admin-layout';
import type { User } from '@/types/auth';
import type { Clinic } from '@/types/clinic';
import AdminDistributionCard from './components/admin-distribution-card';
import type { DistributionItem } from './components/admin-distribution-card';
import AdminQuickActionsCard from './components/admin-quick-actions-card';
import AdminRecentClinicsCard from './components/admin-recent-clinics-card';
import AdminRecentUsersCard from './components/admin-recent-users-card';
import AdminStatsGrid from './components/admin-stats-grid';
import type { AdminStats } from './components/admin-stats-grid';

interface RoleDistributionItem {
    id: number;
    name: string;
    slug: string;
    type: 'system' | 'clinic';
    users_count: number;
}

interface BookingStatuses {
    confirmed: number;
    pending: number;
    completed: number;
    cancelled: number;
}

interface AdminOverviewProps {
    stats: AdminStats;
    role_distribution: RoleDistributionItem[];
    booking_statuses: BookingStatuses;
    recent_clinics: Clinic[];
    recent_users: User[];
}

const ROLE_BAR_CLASSES = [
    'bg-blue-500',
    'bg-violet-500',
    'bg-emerald-500',
    'bg-orange-500',
    'bg-rose-500',
    'bg-teal-500',
];

export default function AdminOverviewPage({
    stats,
    role_distribution = [],
    booking_statuses,
    recent_clinics = [],
    recent_users = [],
}: AdminOverviewProps) {
    const { tAdmin } = useImport();

    const roleDistributionItems: DistributionItem[] = role_distribution.map(
        (role, index) => ({
            key: role.id,
            label: role.name,
            count: role.users_count,
            badgeText: role.type,
            barClass: ROLE_BAR_CLASSES[index % ROLE_BAR_CLASSES.length],
        }),
    );

    const bookingStatusItems: DistributionItem[] = [
        {
            key: 'confirmed',
            label: tAdmin('confirmed'),
            count: booking_statuses?.confirmed ?? 0,
            barClass: 'bg-emerald-500',
        },
        {
            key: 'pending',
            label: tAdmin('pending'),
            count: booking_statuses?.pending ?? 0,
            barClass: 'bg-amber-500',
        },
        {
            key: 'completed',
            label: tAdmin('completed'),
            count: booking_statuses?.completed ?? 0,
            barClass: 'bg-blue-500',
        },
        {
            key: 'cancelled',
            label: tAdmin('cancelled'),
            count: booking_statuses?.cancelled ?? 0,
            barClass: 'bg-rose-500',
        },
    ];

    return (
        <AdminLayout title={tAdmin('title')}>
            <Head title={tAdmin('title')} />

            <div className="space-y-6">
                <PageHeader
                    icon={
                        <LayoutDashboard
                            size={22}
                            className="text-primary shrink-0"
                        />
                    }
                    title={tAdmin('title')}
                    subtitle={tAdmin('subtitle')}
                >
                    <Button asChild className="w-full sm:w-auto">
                        <Link href="/create/clinic/page">
                            <Plus size={16} />
                            <span>{tAdmin('add_clinic')}</span>
                        </Link>
                    </Button>
                </PageHeader>

                <AdminStatsGrid stats={stats} />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <AdminDistributionCard
                        title={tAdmin('users_by_role')}
                        description={tAdmin('users_by_role_desc')}
                        icon={<Shield size={16} />}
                        items={roleDistributionItems}
                    />

                    <AdminDistributionCard
                        title={tAdmin('bookings_by_status')}
                        description={tAdmin('bookings_by_status_desc')}
                        icon={<CalendarCheck size={16} />}
                        items={bookingStatusItems}
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <AdminRecentClinicsCard clinics={recent_clinics} />
                    <AdminRecentUsersCard users={recent_users} />
                </div>

                <AdminQuickActionsCard />
            </div>
        </AdminLayout>
    );
}
