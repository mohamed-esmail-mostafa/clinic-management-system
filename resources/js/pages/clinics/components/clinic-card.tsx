import {
    Building2,
    MapPin,
    Pencil,
    Phone,
    Stethoscope,
    Trash2,
    UserPlus,
    Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import useImport from '@/hooks/use-import';
import { Clinic } from '@/types/clinic';

interface ClinicCardProps {
    clinic: Clinic;
    onToggleStatus: (clinic: Clinic) => void;
    onManageUsers: (clinic: Clinic) => void;
    onEdit: (clinic: Clinic) => void;
    onDelete: (clinic: Clinic) => void;
}

export default function ClinicCard({
    clinic,
    onToggleStatus,
    onManageUsers,
    onEdit,
    onDelete,
}: ClinicCardProps) {
    const { isRtl, tClinic } = useImport();

    const locationParts = [
        clinic.city ? (isRtl ? clinic.city.name_ar : clinic.city.name_en) : null,
        clinic.governorate
            ? isRtl
                ? clinic.governorate.name_ar
                : clinic.governorate.name_en
            : null,
        clinic.country
            ? isRtl
                ? clinic.country.name_ar
                : clinic.country.name_en
            : null,
    ].filter(Boolean);

    const specialties = clinic.specialties ?? [];
    const visibleSpecialties = specialties.slice(0, 3);
    const remainingSpecialties = specialties.length - visibleSpecialties.length;

    const clinicTypeLabel = clinic.clinic_type
        ? isRtl
            ? clinic.clinic_type.title_ar
            : clinic.clinic_type.title_en
        : null;

    return (
        <Card className="group border-gray-100 dark:border-gray-800 shadow-xs hover:shadow-md hover:border-primary/30 transition-all duration-200 flex flex-col justify-between overflow-hidden bg-white dark:bg-gray-900">
            <CardContent className="p-5 flex-1 flex flex-col gap-4">
                {/* Header: Avatar/Image + Name + Status */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                        {clinic.image ? (
                            <img
                                src={clinic.image}
                                alt={clinic.name}
                                className="h-12 w-12 rounded-xl object-cover border border-gray-100 dark:border-gray-800 shrink-0"
                            />
                        ) : (
                            <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                <Building2 size={22} />
                            </div>
                        )}

                        <div className="min-w-0">
                            <h3 className="font-bold text-gray-900 dark:text-gray-100 text-base truncate">
                                {clinic.name}
                            </h3>
                            {clinicTypeLabel && (
                                <span className="inline-block text-[11px] font-medium text-gray-500 dark:text-gray-400 mt-0.5">
                                    {clinicTypeLabel}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <Switch
                            checked={clinic.is_active}
                            onCheckedChange={() => onToggleStatus(clinic)}
                            aria-label={tClinic('status_label')}
                        />
                        <Badge
                            className={
                                clinic.is_active
                                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50'
                                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700'
                            }
                        >
                            {clinic.is_active
                                ? tClinic('active')
                                : tClinic('inactive')}
                        </Badge>
                    </div>
                </div>

                {/* Description */}
                {clinic.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {clinic.description}
                    </p>
                )}

                {/* Details: Location & Phone */}
                <div className="space-y-2 pt-3 border-t border-gray-100 dark:border-gray-800/80 text-xs text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-2">
                        <MapPin
                            size={14}
                            className="text-primary shrink-0"
                        />
                        <span className="truncate">
                            {locationParts.length > 0
                                ? locationParts.join(', ')
                                : clinic.address || '—'}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <Phone
                            size={14}
                            className="text-gray-400 shrink-0"
                        />
                        <span className="truncate" dir="ltr">
                            {clinic.phone || '—'}
                        </span>
                    </div>
                </div>

                {/* Specialties */}
                {visibleSpecialties.length > 0 && (
                    <div className="flex items-center flex-wrap gap-1.5 pt-1">
                        <Stethoscope
                            size={13}
                            className="text-gray-400 shrink-0 me-0.5"
                        />
                        {visibleSpecialties.map((s) => (
                            <span
                                key={s.id}
                                className="px-2 py-0.5 rounded-md bg-orange-50/70 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 text-[11px] font-medium"
                            >
                                {isRtl ? s.name_ar : s.name_en}
                            </span>
                        ))}
                        {remainingSpecialties > 0 && (
                            <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[11px] font-medium">
                                +{remainingSpecialties}
                            </span>
                        )}
                    </div>
                )}
            </CardContent>

            {/* Footer Actions */}
            <div className="px-5 py-3 bg-gray-50/60 dark:bg-gray-800/40 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <Badge
                        variant="outline"
                        className="bg-primary/10 text-primary border-primary/20 font-semibold gap-1 shrink-0"
                    >
                        <Users size={12} />
                        <span>{clinic.clinic_users?.length || 0}</span>
                    </Badge>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onManageUsers(clinic)}
                        className="h-7 px-2.5 text-xs font-medium gap-1 rounded-lg border-gray-200 hover:bg-primary/10 hover:text-primary dark:border-gray-700 transition-colors cursor-pointer"
                    >
                        <UserPlus size={13} />
                        <span>{tClinic('add_user')}</span>
                    </Button>
                </div>

                <div className="flex items-center gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEdit(clinic)}
                        className="h-8 w-8 p-0 text-gray-600 hover:text-primary hover:bg-primary/10 rounded-lg cursor-pointer"
                        title={tClinic('edit')}
                    >
                        <Pencil size={15} />
                    </Button>

                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDelete(clinic)}
                        className="h-8 w-8 p-0 text-gray-600 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg cursor-pointer"
                        title={tClinic('delete')}
                    >
                        <Trash2 size={15} />
                    </Button>
                </div>
            </div>
        </Card>
    );
}
