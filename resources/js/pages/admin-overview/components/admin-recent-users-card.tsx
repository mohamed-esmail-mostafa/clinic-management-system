import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, ShieldCheck, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import useImport from '@/hooks/use-import';
import { User } from '@/types/auth';

interface AdminRecentUsersCardProps {
    users: User[];
}

export default function AdminRecentUsersCard({
    users,
}: AdminRecentUsersCardProps) {
    const { isRtl, tAdmin } = useImport();

    return (
        <Card className="border-gray-100 dark:border-gray-800 shadow-xs h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
                <div>
                    <CardTitle className="text-base font-bold flex items-center gap-2 text-gray-900 dark:text-gray-100">
                        <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                            <Users size={16} />
                        </span>
                        <span>{tAdmin('recent_users')}</span>
                    </CardTitle>
                    <CardDescription className="text-xs mt-1">
                        {tAdmin('recent_users_desc')}
                    </CardDescription>
                </div>

                <Link
                    href="/users/page"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline shrink-0"
                >
                    <span>{tAdmin('view_all')}</span>
                    {isRtl ? <ArrowLeft size={13} /> : <ArrowRight size={13} />}
                </Link>
            </CardHeader>

            <CardContent>
                {users.length > 0 ? (
                    <div className="divide-y divide-gray-100 dark:divide-gray-800">
                        {users.map((user) => {
                            const initials = user.name
                                .split(' ')
                                .filter(Boolean)
                                .slice(0, 2)
                                .map((p) => p.charAt(0).toUpperCase())
                                .join('');

                            return (
                                <div
                                    key={user.id}
                                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        {user.avatar ? (
                                            <img
                                                src={user.avatar}
                                                alt={user.name}
                                                className="h-10 w-10 rounded-full object-cover border border-gray-100 dark:border-gray-800 shrink-0"
                                            />
                                        ) : (
                                            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                                                {initials || 'U'}
                                            </div>
                                        )}

                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                                                {user.name}
                                            </p>
                                            <p
                                                className="text-[11px] text-gray-500 dark:text-gray-400 truncate"
                                                dir="ltr"
                                            >
                                                {user.email}
                                            </p>
                                        </div>
                                    </div>

                                    <Badge
                                        variant="outline"
                                        className={`shrink-0 ${
                                            user.role
                                                ? 'bg-blue-500/10 text-blue-700 border-blue-200 dark:text-blue-300 dark:border-blue-900/50'
                                                : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
                                        }`}
                                    >
                                        {user.role ? (
                                            <span className="inline-flex items-center gap-1">
                                                <ShieldCheck size={11} />
                                                <span>{user.role.name}</span>
                                            </span>
                                        ) : (
                                            tAdmin('no_role')
                                        )}
                                    </Badge>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-xs text-gray-400 py-8 text-center">
                        {tAdmin('no_users')}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
