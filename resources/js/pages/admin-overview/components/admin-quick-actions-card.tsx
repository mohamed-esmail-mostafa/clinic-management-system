import { Link } from '@inertiajs/react';
import {
    Building2,
    Plus,
    Settings,
    Shield,
    Stethoscope,
    Users,
} from 'lucide-react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import useImport from '@/hooks/use-import';

export default function AdminQuickActionsCard() {
    const { tAdmin } = useImport();

    const actions = [
        {
            label: tAdmin('add_clinic'),
            href: '/create/clinic/page',
            icon: Plus,
            colorClass:
                'bg-orange-500/10 text-orange-600 dark:text-orange-400',
        },
        {
            label: tAdmin('manage_clinics'),
            href: '/admin/clinics',
            icon: Building2,
            colorClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
        },
        {
            label: tAdmin('manage_users'),
            href: '/users/page',
            icon: Users,
            colorClass:
                'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
        },
        {
            label: tAdmin('manage_specialties'),
            href: '/admin/specialties/page',
            icon: Stethoscope,
            colorClass: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
        },
        {
            label: tAdmin('manage_roles'),
            href: '/admin/roles/page',
            icon: Shield,
            colorClass:
                'bg-violet-500/10 text-violet-600 dark:text-violet-400',
        },
        {
            label: tAdmin('website_settings'),
            href: '/admin/website-settings',
            icon: Settings,
            colorClass: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
        },
    ];

    return (
        <Card className="border-gray-100 dark:border-gray-800 shadow-xs">
            <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold text-gray-900 dark:text-gray-100">
                    {tAdmin('quick_actions')}
                </CardTitle>
                <CardDescription className="text-xs">
                    {tAdmin('quick_actions_desc')}
                </CardDescription>
            </CardHeader>

            <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {actions.map((action) => {
                        const Icon = action.icon;
                        return (
                            <Link
                                key={action.href}
                                href={action.href}
                                className="group p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-primary/40 hover:bg-gray-50/70 dark:hover:bg-gray-800/40 transition-all flex flex-col items-center text-center gap-2.5"
                            >
                                <div
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${action.colorClass}`}
                                >
                                    <Icon size={18} />
                                </div>
                                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 group-hover:text-primary transition-colors">
                                    {action.label}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
