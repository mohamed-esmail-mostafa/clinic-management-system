import {
    Activity,
    Building2,
    Calendar,
    HeartHandshake,
    Layers,
    Stethoscope,
    Users,
} from 'lucide-react';
import useImport from '@/hooks/use-import';
import StatKpiCard from './stat-kpi-card';

export interface AdminStats {
    total_clinics: number;
    active_clinics: number;
    inactive_clinics: number;
    total_users: number;
    users_this_month: number;
    total_patients: number;
    total_bookings: number;
    todays_bookings: number;
    total_visits: number;
    total_specialties: number;
    total_clinic_types: number;
}

interface AdminStatsGridProps {
    stats: AdminStats;
}

export default function AdminStatsGrid({ stats }: AdminStatsGridProps) {
    const { tAdmin } = useImport();

    return (
        <div className="space-y-4">
            {/* Primary KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatKpiCard
                    label={tAdmin('total_clinics')}
                    value={stats.total_clinics}
                    icon={<Building2 size={22} />}
                    iconBgClass="bg-orange-500/10 text-orange-600 dark:text-orange-400"
                    href="/admin/clinics"
                    subtext={
                        <span className="flex items-center gap-2">
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                                {stats.active_clinics} {tAdmin('active_clinics')}
                            </span>
                            <span className="text-gray-300 dark:text-gray-700">
                                •
                            </span>
                            <span>
                                {stats.inactive_clinics}{' '}
                                {tAdmin('inactive_clinics')}
                            </span>
                        </span>
                    }
                />

                <StatKpiCard
                    label={tAdmin('total_users')}
                    value={stats.total_users}
                    icon={<Users size={22} />}
                    iconBgClass="bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    href="/users/page"
                    subtext={
                        <span className="text-blue-600 dark:text-blue-400 font-semibold">
                            +{stats.users_this_month}{' '}
                            {tAdmin('users_this_month')}
                        </span>
                    }
                />

                <StatKpiCard
                    label={tAdmin('total_patients')}
                    value={stats.total_patients}
                    icon={<HeartHandshake size={22} />}
                    iconBgClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    subtext={
                        <span>
                            {stats.total_visits.toLocaleString()}{' '}
                            {tAdmin('total_visits')}
                        </span>
                    }
                />

                <StatKpiCard
                    label={tAdmin('total_bookings')}
                    value={stats.total_bookings}
                    icon={<Calendar size={22} />}
                    iconBgClass="bg-violet-500/10 text-violet-600 dark:text-violet-400"
                    subtext={
                        <span className="text-violet-600 dark:text-violet-400 font-semibold">
                            {stats.todays_bookings} {tAdmin('todays_bookings')}
                        </span>
                    }
                />
            </div>

            {/* Secondary Reference Metrics Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatKpiCard
                    label={tAdmin('total_visits')}
                    value={stats.total_visits}
                    icon={<Activity size={20} />}
                    iconBgClass="bg-teal-500/10 text-teal-600 dark:text-teal-400"
                />
                <StatKpiCard
                    label={tAdmin('specialties')}
                    value={stats.total_specialties}
                    icon={<Stethoscope size={20} />}
                    iconBgClass="bg-rose-500/10 text-rose-600 dark:text-rose-400"
                    href="/admin/specialties/page"
                />
                <StatKpiCard
                    label={tAdmin('clinic_types')}
                    value={stats.total_clinic_types}
                    icon={<Layers size={20} />}
                    iconBgClass="bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    href="/admin/clinic-types"
                />
            </div>
        </div>
    );
}
