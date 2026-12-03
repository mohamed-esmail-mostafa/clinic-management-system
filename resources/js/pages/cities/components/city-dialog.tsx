import React from 'react'
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import useImport from '@/hooks/use-import';
import InputError from '@/components/input-error';

export default function CityDialog({ isAddModalOpen, handleCloseModal, editingCity, formik, governorates }: any) {
    const { t, isRtl, tc } = useImport()
    return (
        <Dialog open={isAddModalOpen} onOpenChange={handleCloseModal}>
            <DialogContent className="sm:max-w-md rounded-2xl bg-white dark:bg-gray-900">
                <DialogHeader>
                    <DialogTitle className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        {editingCity
                            ? t('cities.edit')
                            : t('cities.add_new')}
                    </DialogTitle>

                </DialogHeader>

                <form onSubmit={formik.handleSubmit} className="space-y-4 py-2">
                    {/* Governorate Dropdown */}
                    <div className="space-y-1.5">
                        <Label htmlFor="governorate_id" className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            {t('cities.governorate')} <span className="text-rose-500">*</span>
                        </Label>
                        <Select
                            value={String(formik.values.governorate_id)}
                            onValueChange={(val) => formik.setFieldValue('governorate_id', val)}
                        >
                            <SelectTrigger className="rounded-xl border-gray-200 dark:border-gray-800 focus:ring-primary">
                                <SelectValue placeholder={t('cities.select_governorate', 'Select Governorate')} />
                            </SelectTrigger>
                            <SelectContent className="bg-white dark:bg-gray-900">
                                {governorates.map((g: any) => (
                                    <SelectItem key={g.id} value={String(g.id)}>
                                        {isRtl ? g.name_ar : g.name_en}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {formik.touched.governorate_id && formik.errors.governorate_id && (
                            <InputError message={String(formik.errors.governorate_id)} />
                        )}
                    </div>

                    {/* Arabic Name */}
                    <div className="space-y-1.5">
                        <Label htmlFor="name_ar" className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            {t('cities.name_ar')} <span className="text-rose-500">*</span>
                        </Label>
                        <Input
                            id="name_ar"
                            name="name_ar"
                            placeholder="مثال: مدينة نصر"
                            dir="rtl"
                            value={formik.values.name_ar}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}

                        />
                        {formik.touched.name_ar && formik.errors.name_ar && (
                            <InputError message={formik.errors.name_ar} />
                        )}
                    </div>

                    {/* English Name */}
                    <div className="space-y-1.5">
                        <Label htmlFor="name_en" className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            {t('cities.name_en')} <span className="text-rose-500">*</span>
                        </Label>
                        <Input
                            id="name_en"
                            name="name_en"
                            placeholder="e.g. Nasr City"
                            dir="ltr"
                            value={formik.values.name_en}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}

                        />
                        {formik.touched.name_en && formik.errors.name_en && (
                            <InputError message={formik.errors.name_en} />
                        )}
                    </div>

                    {/* Active Switch */}
                    <div className="flex items-center justify-between pt-2">
                        <div className="space-y-0.5">
                            <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                {t('cities.is_active', 'Active Status')}
                            </Label>
                            {/* <p className="text-[11px] text-gray-400">
                                        Active cities will be available for selection.
                                    </p> */}
                        </div>
                        <Switch
                            checked={formik.values.is_active}
                            onCheckedChange={(checked) => formik.setFieldValue('is_active', checked)}
                        />
                    </div>

                    <DialogFooter className="pt-4 gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCloseModal}

                        >
                            {tc('cancel')}
                        </Button>
                        <Button
                            type="submit"
                            disabled={formik.isSubmitting}

                        >
                            {formik.isSubmitting
                                ? tc('processing')
                                : tc('save')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
