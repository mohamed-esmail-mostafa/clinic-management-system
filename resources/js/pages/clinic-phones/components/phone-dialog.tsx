import React from 'react'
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
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {Phone} from 'lucide-react';
import useImport from '@/hooks/use-import';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
export default function PhoneDialog({ isModalOpen, handleCloseModal, editingPhone, formik, PHONE_TYPES }: any) {
    const { t, tc } = useImport()
    return (
        <Dialog open={isModalOpen} onOpenChange={handleCloseModal}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold flex items-center gap-2">
                        <Phone className="h-5 w-5 text-primary" />
                        {editingPhone
                            ? t('clinic_phones.edit')
                            : t('clinic_phones.add_new')}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={formik.handleSubmit} className="space-y-4 pt-2">
                    {/* Phone Number */}
                    <div>
                        <Label htmlFor="phone">
                            {t('clinic_phones.phone', 'Phone Number')} *
                        </Label>
                        <Input
                            id="phone"
                            name="phone"
                            placeholder={t('clinic_phones.phone_placeholder', 'e.g. 01012345678')}
                            value={formik.values.phone}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}

                        />
                        {formik.touched.phone && formik.errors.phone && (
                            <p className="text-xs text-destructive mt-1">{formik.errors.phone}</p>
                        )}
                    </div>

                    {/* Country Code and Type */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <Label htmlFor="country_code">
                                {t('clinic_phones.country_code', 'Country Code')}
                            </Label>
                            <Input
                                id="country_code"
                                name="country_code"
                                placeholder={t('clinic_phones.country_code_placeholder', 'e.g. +20')}
                                value={formik.values.country_code}
                                onChange={formik.handleChange}

                            />
                        </div>

                        <div>
                            <Label htmlFor="type">
                                {t('clinic_phones.type', 'Phone Type')} *
                            </Label>
                            <Select
                                value={formik.values.type}
                                onValueChange={(val) => formik.setFieldValue('type', val)}
                            >
                                <SelectTrigger className="mt-1">
                                    <SelectValue placeholder={t('clinic_phones.type_placeholder', 'Select type')} />
                                </SelectTrigger>
                                <SelectContent>
                                    {PHONE_TYPES.map((pt: any) => (
                                        <SelectItem key={pt.value} value={pt.value}>
                                            {t(pt.labelKey, pt.defaultLabel)} 
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Label / Description */}
                    <div>
                        <Label htmlFor="label">
                            {t('clinic_phones.label', 'Label / Description')}
                        </Label>
                        <Input
                            id="label"
                            name="label"
                            placeholder={t('clinic_phones.label_placeholder', 'e.g. Main Reception')}
                            value={formik.values.label}
                            onChange={formik.handleChange}
                            className="mt-1"
                        />
                    </div>

                    {/* Sort Order */}
                    <div>
                        <Label htmlFor="sort_order">
                            {t('clinic_phones.sort_order', 'Sort Order')}
                        </Label>
                        <Input
                            id="sort_order"
                            name="sort_order"
                            type="number"
                            min={0}
                            value={formik.values.sort_order}
                            onChange={formik.handleChange}
                            className="mt-1 font-mono"
                        />
                    </div>

                    {/* WhatsApp Toggle */}
                    <div className="flex items-center justify-between pt-2 border-t">
                        <div>
                            <Label htmlFor="is_whatsapp" className="cursor-pointer font-medium text-sm">
                                {t('clinic_phones.is_whatsapp', 'WhatsApp Enabled')}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {t('clinic_phones.is_whatsapp_desc', 'This number is active on WhatsApp')}
                            </p>
                        </div>
                        <Switch
                            id="is_whatsapp"
                            checked={formik.values.is_whatsapp}
                            onCheckedChange={(val) => formik.setFieldValue('is_whatsapp', val)}
                        />
                    </div>

                    {/* Primary Phone Toggle */}
                    <div className="flex items-center justify-between pt-2 border-t">
                        <div>
                            <Label htmlFor="is_primary" className="cursor-pointer font-medium text-sm">
                                {t('clinic_phones.is_primary', 'Primary Number')}
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                {t('clinic_phones.is_primary_desc', 'Main clinic contact shown on prescriptions')}
                            </p>
                        </div>
                        <Switch
                            id="is_primary"
                            checked={formik.values.is_primary}
                            onCheckedChange={(val) => formik.setFieldValue('is_primary', val)}
                        />
                    </div>

                    {/* Active Toggle */}
                    <div className="flex items-center justify-between pt-2 border-t">
                        <div>
                            <Label htmlFor="is_active" className="cursor-pointer font-medium text-sm">
                                {t('clinic_phones.is_active', 'Active Status')}
                            </Label>
                        </div>
                        <Switch
                            id="is_active"
                            checked={formik.values.is_active}
                            onCheckedChange={(val) => formik.setFieldValue('is_active', val)}
                        />
                    </div>

                    <DialogFooter className="pt-4 border-t">
                        <Button type="button" variant="outline" onClick={handleCloseModal}>
                            {tc('cancel')}
                        </Button>
                        <Button type="submit" disabled={formik.isSubmitting}>
                            {formik.isSubmitting
                                ? tc('processing')
                                : editingPhone
                                    ? tc('save')
                                    : tc('save')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
