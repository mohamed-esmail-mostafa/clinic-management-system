import { useState } from 'react';
import { router } from '@inertiajs/react';
import { useFormik } from 'formik';
import {
    Eye,
    EyeOff,
    Lock,
    Mail,
    Phone,
    ShieldCheck,
    Trash2,
    User as UserIcon,
    UserPlus,
    Users,
} from 'lucide-react';
import { toast } from 'sonner';
import * as Yup from 'yup';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import useImport from '@/hooks/use-import';
import { User } from '@/types/auth';
import { AddClinicUserFormValues, Clinic } from '@/types/clinic';
import { Role } from '@/types/role';

interface ClinicUsersModalProps {
    clinic: Clinic | null;
    onClose: () => void;
    allUsers: User[];
    roles: Role[];
}

export default function ClinicUsersModal({
    clinic,
    onClose,
    allUsers,
    roles,
}: ClinicUsersModalProps) {
    const { t, tClinic, tc } = useImport();
    const [showPassword, setShowPassword] = useState(false);

    const validationSchema = Yup.object({
        mode: Yup.string().oneOf(['existing', 'new']).required(),
        role_id: Yup.mixed().required(tc('required')),
        user_id: Yup.mixed().when('mode', {
            is: 'existing',
            then: (schema) => schema.required(tc('required')),
            otherwise: (schema) => schema.optional(),
        }),
        name: Yup.string().when('mode', {
            is: 'new',
            then: (schema) => schema.required(tc('required')),
            otherwise: (schema) => schema.optional(),
        }),
        email: Yup.string().when('mode', {
            is: 'new',
            then: (schema) =>
                schema.email(tc('invalid_email')).required(tc('required')),
            otherwise: (schema) => schema.optional(),
        }),
        password: Yup.string().when('mode', {
            is: 'new',
            then: (schema) =>
                schema.min(8, tc('min_characters')).required(tc('required')),
            otherwise: (schema) => schema.optional(),
        }),
        phone: Yup.string().optional(),
    });

    const formik = useFormik<AddClinicUserFormValues>({
        initialValues: {
            mode: 'existing',
            user_id: '',
            role_id: roles[0]?.id ? String(roles[0].id) : '',
            name: '',
            email: '',
            password: '',
            phone: '',
        },
        enableReinitialize: true,
        validationSchema,
        onSubmit: (values, { setSubmitting, resetForm }) => {
            if (!clinic) return;

            router.post(`/admin/clinics/${clinic.id}/users`, values, {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(tClinic('user_added_success'));
                    resetForm();
                    onClose();
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    toast.error(
                        typeof firstError === 'string'
                            ? firstError
                            : tc('error'),
                    );
                },
                onFinish: () => setSubmitting(false),
            });
        },
    });

    const handleRemoveUser = (userId: number) => {
        if (!clinic) return;

        if (confirm(tClinic('confirm_remove_user'))) {
            router.delete(`/admin/clinics/${clinic.id}/users/${userId}`, {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(tClinic('user_removed_success'));
                    onClose();
                },
            });
        }
    };

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            formik.resetForm();
            onClose();
        }
    };

    return (
        <Dialog open={!!clinic} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-xl rounded-2xl bg-white dark:bg-gray-900 max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-lg font-bold flex items-center gap-2 text-gray-900 dark:text-gray-100">
                        <Users size={20} className="text-primary" />
                        <span>{tClinic('manage_users')}</span>
                        <span className="text-gray-400 font-normal">
                            ({clinic?.name})
                        </span>
                    </DialogTitle>
                    <DialogDescription className="text-xs text-gray-500">
                        {t(
                            'clinics.manage_users_desc',
                            'Add new or existing users to this clinic with specific roles.',
                        )}
                    </DialogDescription>
                </DialogHeader>

                {/* Assigned Users */}
                <div className="space-y-3 mt-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                        {tClinic('assigned_users')}
                    </h4>

                    {clinic?.clinic_users && clinic.clinic_users.length > 0 ? (
                        <div className="divide-y divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden">
                            {clinic.clinic_users.map((cu) => (
                                <div
                                    key={cu.id}
                                    className="p-3 flex items-center justify-between gap-3 bg-gray-50/50 dark:bg-gray-800/50 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs shrink-0">
                                            {cu.user?.name
                                                ?.charAt(0)
                                                .toUpperCase() || 'U'}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                                                {cu.user?.name ||
                                                    `User #${cu.user_id}`}
                                            </p>
                                            <p className="text-xs text-gray-500 truncate">
                                                {cu.user?.email || '—'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Badge
                                            variant="outline"
                                            className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 capitalize text-xs"
                                        >
                                            {cu.role?.name || 'Staff'}
                                        </Badge>

                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() =>
                                                handleRemoveUser(cu.user_id)
                                            }
                                            className="h-8 w-8 p-0 text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                                            title={tc('delete')}
                                        >
                                            <Trash2 size={14} />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-gray-400 italic p-3 bg-gray-50 dark:bg-gray-800/40 rounded-xl text-center">
                            {tClinic('no_assigned_users')}
                        </p>
                    )}
                </div>

                {/* Add User Form */}
                <form
                    onSubmit={formik.handleSubmit}
                    className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800"
                >
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                        <UserPlus size={14} className="text-primary" />
                        <span>{tClinic('add_user')}</span>
                    </h4>

                    <div className="grid grid-cols-2 gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                        <button
                            type="button"
                            onClick={() =>
                                formik.setFieldValue('mode', 'existing')
                            }
                            className={`py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                formik.values.mode === 'existing'
                                    ? 'bg-white dark:bg-gray-900 text-primary shadow-xs'
                                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
                            }`}
                        >
                            {tClinic('existing_user')}
                        </button>
                        <button
                            type="button"
                            onClick={() => formik.setFieldValue('mode', 'new')}
                            className={`py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                formik.values.mode === 'new'
                                    ? 'bg-white dark:bg-gray-900 text-primary shadow-xs'
                                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
                            }`}
                        >
                            {tClinic('new_user')}
                        </button>
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-medium flex items-center gap-1">
                            <ShieldCheck size={14} className="text-gray-400" />
                            <span>{tClinic('select_role')}</span>
                            <span className="text-rose-500">*</span>
                        </Label>
                        <Select
                            value={String(formik.values.role_id)}
                            onValueChange={(val) =>
                                formik.setFieldValue('role_id', val)
                            }
                        >
                            <SelectTrigger className="h-10 rounded-xl bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                                <SelectValue
                                    placeholder={tClinic('select_role')}
                                />
                            </SelectTrigger>
                            <SelectContent>
                                {roles.map((r) => (
                                    <SelectItem key={r.id} value={String(r.id)}>
                                        {r.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {formik.touched.role_id && formik.errors.role_id && (
                            <InputError
                                message={String(formik.errors.role_id)}
                            />
                        )}
                    </div>

                    {formik.values.mode === 'existing' && (
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium flex items-center gap-1">
                                <UserIcon size={14} className="text-gray-400" />
                                <span>{tClinic('select_user')}</span>
                                <span className="text-rose-500">*</span>
                            </Label>
                            <Select
                                value={String(formik.values.user_id)}
                                onValueChange={(val) =>
                                    formik.setFieldValue('user_id', val)
                                }
                            >
                                <SelectTrigger className="h-10 rounded-xl bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
                                    <SelectValue
                                        placeholder={tClinic('select_user')}
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {allUsers.map((u) => (
                                        <SelectItem
                                            key={u.id}
                                            value={String(u.id)}
                                        >
                                            {u.name} ({u.email})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {formik.touched.user_id &&
                                formik.errors.user_id && (
                                    <InputError
                                        message={String(formik.errors.user_id)}
                                    />
                                )}
                        </div>
                    )}

                    {formik.values.mode === 'new' && (
                        <div className="space-y-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium flex items-center gap-1">
                                    <UserIcon
                                        size={14}
                                        className="text-gray-400"
                                    />
                                    <span>{tClinic('user_name')}</span>
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    name="name"
                                    value={formik.values.name}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    placeholder="John Doe"
                                    className="h-10 rounded-xl"
                                />
                                {formik.touched.name && formik.errors.name && (
                                    <InputError message={formik.errors.name} />
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-medium flex items-center gap-1">
                                        <Mail
                                            size={14}
                                            className="text-gray-400"
                                        />
                                        <span>{tClinic('user_email')}</span>
                                        <span className="text-rose-500">*</span>
                                    </Label>
                                    <Input
                                        name="email"
                                        type="email"
                                        value={formik.values.email}
                                        onChange={formik.handleChange}
                                        onBlur={formik.handleBlur}
                                        placeholder="john@example.com"
                                        className="h-10 rounded-xl"
                                    />
                                    {formik.touched.email &&
                                        formik.errors.email && (
                                            <InputError
                                                message={formik.errors.email}
                                            />
                                        )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs font-medium flex items-center gap-1">
                                        <Lock
                                            size={14}
                                            className="text-gray-400"
                                        />
                                        <span>{tClinic('user_password')}</span>
                                        <span className="text-rose-500">*</span>
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            name="password"
                                            type={
                                                showPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            value={formik.values.password}
                                            onChange={formik.handleChange}
                                            onBlur={formik.handleBlur}
                                            placeholder="••••••••"
                                            className="h-10 rounded-xl pe-10"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(!showPassword)
                                            }
                                            className="absolute inset-y-0 end-0 flex items-center pe-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none"
                                            aria-label={
                                                showPassword
                                                    ? 'Hide password'
                                                    : 'Show password'
                                            }
                                        >
                                            {showPassword ? (
                                                <EyeOff size={16} />
                                            ) : (
                                                <Eye size={16} />
                                            )}
                                        </button>
                                    </div>
                                    {formik.touched.password &&
                                        formik.errors.password && (
                                            <InputError
                                                message={formik.errors.password}
                                            />
                                        )}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium flex items-center gap-1">
                                    <Phone
                                        size={14}
                                        className="text-gray-400"
                                    />
                                    <span>{tClinic('user_phone')}</span>
                                </Label>
                                <Input
                                    name="phone"
                                    value={formik.values.phone}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    placeholder="+123456789"
                                    className="h-10 rounded-xl"
                                />
                            </div>
                        </div>
                    )}

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                            className="rounded-xl h-10 px-4 cursor-pointer"
                        >
                            {tc('cancel')}
                        </Button>
                        <Button
                            type="submit"
                            disabled={formik.isSubmitting}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-10 px-5 font-medium cursor-pointer"
                        >
                            {formik.isSubmitting
                                ? tc('saving')
                                : tClinic('add_user')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
