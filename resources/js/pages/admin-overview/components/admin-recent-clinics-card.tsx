import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Building2, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import useImport from '@/hooks/use-import';
import { Clinic } from '@/types/clinic';

interface AdminRecentClinicsCardProps {
    clinics: Clinic[];
}

export default function AdminRecentClinicsCard({
    clinics,
}: AdminRecentClinicsCardProps) {
    const { isRtl, tAdmin } = useImport();

    return (
        <Card className="border-gray-100 dark:border-gray-800 shadow-xs h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
                <div>
                    <CardTitle className="text-base font-bold flex items-center gap-2 text-gray-900 dark:text-gray-100">
                        <span className="p-1.5 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400">
                            <Building2 size={16} />
                        </span>
                        <span>{tAdmin('recent_clinics')}</span>
                    </CardTitle>
                    <CardDescription className="text-xs mt-1">
                        {tAdmin('recent_clinics_desc')}
                    </CardDescription>
                </div>

                <Link
                    href="/admin/clinics"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline shrink-0"
                >
                    <span>{tAdmin('view_all')}</span>
                    {isRtl ? <ArrowLeft size={13} /> : <ArrowRight size={13} />}
                </Link>
            </CardHeader>

            <CardContent>
                {clinics.length > 0 ? (
                    <div className="divide-y divide-gray-100 dark:divide-gray-800">
                        {clinics.map((clinic) => {
                            const location = [
                                clinic.city
                                    ? isRtl
                                        ? clinic.city.name_ar
                                        : clinic.city.name_en
                                    : null,
                                clinic.country
                                    ? isRtl
                                        ? clinic.country.name_ar
                                        : clinic.country.name_en
                                    : null,
                            ]
                                .filter(Boolean)
                                .join(', ');

                            const typeLabel = clinic.clinic_type
                                ? isRtl
                                    ? clinic.clinic_type.title_ar
                                    : clinic.clinic_type.title_en
                                : null;

                            return (
                                <div
                                    key={clinic.id}
                                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        {clinic.image ? (
                                            <img
                                                src={clinic.image}
                                                alt={clinic.name}
                                                className="h-10 w-10 rounded-xl object-cover border border-gray-100 dark:border-gray-800 shrink-0"
                                            />
                                        ) : (
                                            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                                <Building2 size={18} />
                                            </div>
                                        )}

                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                                                {clinic.name}
                                            </p>
                                            <div className="flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400 truncate">
                                                {typeLabel && (
                                                    <span>{typeLabel}</span>
                                                )}
                                                {typeLabel && location && (
                                                    <span>•</span>
                                                )}
                                                {location && (
                                                    <span className="inline-flex items-center gap-1 truncate">
                                                        <MapPin size={11} />
                                                        <span className="truncate">
                                                            {location}
                                                        </span>
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <Badge
                                        className={`shrink-0 ${
                                            clinic.is_active
                                                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50'
                                                : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700'
                                        }`}
                                    >
                                        {clinic.is_active
                                            ? tAdmin('active')
                                            : tAdmin('inactive')}
                                    </Badge>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="text-xs text-gray-400 py-8 text-center">
                        {tAdmin('no_clinics')}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
