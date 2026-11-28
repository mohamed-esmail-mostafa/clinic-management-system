import {
    Calendar,
    CheckCircle2,
    Copy,
    Mail,
    Phone,
    ShieldAlert,
    ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import useImport from '@/hooks/use-import';
import { User } from '@/types/auth';

interface UserCardProps {
    user: User;
}

export default function UserCard({ user }: UserCardProps) {
    const { tUsers, tc, isRtl } = useImport();

    const initials = user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');

    const formattedDate = new Intl.DateTimeFormat(isRtl ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(new Date(user.created_at));

    const handleCopyEmail = () => {
        navigator.clipboard.writeText(user.email);
        toast.success(tc('copied'));
    };

    const roleBadgeClass = !user.role
        ? 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'
        : user.role.type === 'system'
          ? 'bg-violet-500/10 text-violet-700 border-violet-200 dark:text-violet-300 dark:border-violet-900/50'
          : 'bg-blue-500/10 text-blue-700 border-blue-200 dark:text-blue-300 dark:border-blue-900/50';

    return (
        <Card className="group border-gray-100 dark:border-gray-800 shadow-xs hover:shadow-md hover:border-primary/30 transition-all duration-200 flex flex-col justify-between overflow-hidden bg-white dark:bg-gray-900">
            <CardContent className="p-5 flex-1 flex flex-col gap-4">
                {/* Header: Avatar + Name + Role Badge */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        {user.avatar ? (
                            <img
                                src={user.avatar}
                                alt={user.name}
                                className="h-12 w-12 rounded-full object-cover border border-gray-100 dark:border-gray-800 shrink-0"
                            />
                        ) : (
                            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center shrink-0 border border-primary/15">
                                {initials || 'U'}
                            </div>
                        )}

                        <div className="min-w-0">
                            <h3 className="font-bold text-gray-900 dark:text-gray-100 text-base truncate">
                                {user.name}
                            </h3>
                            <span className="text-[11px] font-medium text-gray-400">
                                #{user.id}
                            </span>
                        </div>
                    </div>

                    <Badge variant="outline" className={`shrink-0 ${roleBadgeClass}`}>
                        {user.role ? (
                            <span className="flex items-center gap-1">
                                <ShieldCheck size={12} />
                                <span>{user.role.name}</span>
                            </span>
                        ) : (
                            <span className="flex items-center gap-1">
                                <ShieldAlert size={12} />
                                <span>{tUsers('no_role')}</span>
                            </span>
                        )}
                    </Badge>
                </div>

                {/* Contact Info */}
                <div className="space-y-2.5 pt-3 border-t border-gray-100 dark:border-gray-800/80 text-xs text-gray-600 dark:text-gray-400">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                            <Mail size={14} className="text-primary shrink-0" />
                            <span className="truncate" dir="ltr">
                                {user.email}
                            </span>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={handleCopyEmail}
                            className="h-7 w-7 p-0 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg shrink-0 cursor-pointer"
                            title={tc('copy_email')}
                        >
                            <Copy size={13} />
                        </Button>
                    </div>

                    <div className="flex items-center gap-2">
                        <Phone size={14} className="text-gray-400 shrink-0" />
                        <span className="truncate" dir="ltr">
                            {user.phone || '—'}
                        </span>
                    </div>
                </div>
            </CardContent>

            {/* Footer Metadata */}
            <div className="px-5 py-3 bg-gray-50/60 dark:bg-gray-800/40 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-1.5">
                    <Calendar size={13} className="text-gray-400 shrink-0" />
                    <span>
                        {tUsers('joined')}: {formattedDate}
                    </span>
                </div>

                <span
                    className={`inline-flex items-center gap-1 font-medium ${
                        user.email_verified_at
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-gray-400'
                    }`}
                >
                    <CheckCircle2 size={12} />
                    <span>
                        {user.email_verified_at
                            ? tUsers('verified')
                            : tUsers('unverified')}
                    </span>
                </span>
            </div>
        </Card>
    );
}
