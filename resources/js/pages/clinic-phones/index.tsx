import React, { useState, useMemo } from 'react';
import ClinicLayout from '@/layouts/clinic-layout';
import useImport from '@/hooks/use-import';
import useAuthClinics from '@/hooks/use-auth-clinics';
import { ClinicPhone, ClinicPhoneFormValues } from '@/types/clinic-phone';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';

// UI Components
import PageHeader from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';

import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

// Icons
import {
    Phone,
    Plus,
    Pencil,
    Trash2,
    Star,
    Smartphone,
    PhoneCall,
    Flame,
    MessageCircle,
} from 'lucide-react';
import StatsCards from './components/stats-cards';
import FilterSearch from './components/filter-search';
import NoPhoneFound from './components/no-phone-found';
import PhoneDialog from './components/phone-dialog';
import DeleteDialog from '@/components/ui/delete-dialog';
import useClinicPhones from './hooks/use-clinic-phones';

interface Props {
    phones?: ClinicPhone[];
}



export default function ClinicPhones({ phones = [] }: Props) {
    const { t, tc } = useImport();
    const {
        setEditingPhone,
        setIsModalOpen,
        stats,
        searchTerm,
        setSearchTerm,
        selectedType,
        setSelectedType,
        PHONE_TYPES,
        filteredPhones,
        isModalOpen,
        handleCloseModal,
        editingPhone,
        formik,
        deletingPhone,
        setIsDeleting,
        handleDelete,
        getTypeIcon,
        handleTogglePrimary,
        handleToggleStatus,
        handleOpenEdit,
        setDeletingPhone
    } =useClinicPhones({phones})
    return (
        <ClinicLayout>
            <div className="space-y-6">
                {/* Header */}
                <PageHeader
                    icon={<Phone className="h-7 w-7 text-primary" />}
                    title={t('clinic_phones.title', 'Clinic Phone Numbers')}
                    subtitle={t('clinic_phones.subtitle')}
                >
                    <Button
                        onClick={() => {
                            setEditingPhone(null);
                            setIsModalOpen(true);
                        }}
                        className="gap-2 shrink-0"
                    >
                        <Plus className="h-4 w-4" />
                        {t('clinic_phones.add_new')}
                    </Button>
                </PageHeader>

                {/* Stats Cards */}
                <StatsCards stats={stats} />

                {/* Filters and Search */}
                <FilterSearch
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    selectedType={selectedType}
                    setSelectedType={setSelectedType}
                    PHONE_TYPES={PHONE_TYPES}
                />

                {/* Phones Grid */}
                {filteredPhones.length === 0 ? (
                    <NoPhoneFound />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {filteredPhones.map((item:ClinicPhone, idx:number) => (
                            <Card
                                key={item.id}
                                className={`p-0 gap-0 shadow-xs border transition-all duration-200 hover:shadow-md ${item.is_primary ? 'border-primary/50 bg-primary/[0.02]' : ''
                                    } ${!item.is_active ? 'opacity-70 bg-muted/30' : ''}`}
                            >
                                {/* Card Header */}
                                <div className="p-4 pb-3 flex items-start justify-between gap-3 border-b">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div
                                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.is_primary
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-primary/10 text-primary'
                                                }`}
                                        >
                                            {getTypeIcon(item.type)}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <Badge variant="outline" className="capitalize text-xs font-medium">
                                                    {t(`clinic_phones.types.${item.type}`, item.type)}
                                                </Badge>
                                                {item.is_primary && (
                                                    <Badge className="bg-primary text-primary-foreground text-[10px] px-1.5 py-0 h-4">
                                                        {t('clinic_phones.primary_badge', 'Primary')}
                                                    </Badge>
                                                )}
                                            </div>
                                            {item.label && (
                                                <p className="text-xs text-muted-foreground mt-0.5 truncate font-medium">
                                                    {item.label}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Primary Star & Active Switch */}
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleTogglePrimary(item)}
                                            title={t('clinic_phones.set_as_primary', 'Set as Primary')}
                                            className="h-8 w-8 text-primary"
                                        >
                                            <Star
                                                className={`h-4 w-4 ${item.is_primary
                                                    ? 'fill-primary text-primary'
                                                    : 'text-muted-foreground'
                                                    }`}
                                            />
                                        </Button>
                                        <Switch
                                            checked={item.is_active}
                                            onCheckedChange={() => handleToggleStatus(item)}
                                            title={
                                                item.is_active
                                                    ? t('active')
                                                    : t('inactive')
                                            }
                                        />
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-4 space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <a
                                            href={`tel:${item.phone}`}
                                            className="text-lg font-bold font-mono tracking-wide text-foreground hover:text-primary transition-colors flex items-center gap-2"
                                            dir="ltr"
                                        >
                                            {item.country_code && (
                                                <span className="text-sm font-semibold text-muted-foreground">
                                                    {item.country_code}
                                                </span>
                                            )}
                                            <span>{item.phone}</span>
                                        </a>
                                        <span className="text-[11px] font-mono text-muted-foreground">
                                            #{item.sort_order > 0 ? item.sort_order : idx + 1}
                                        </span>
                                    </div>

                                    {/* Badges */}
                                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                                        {item.is_whatsapp && (
                                            <a
                                                href={`https://wa.me/${(item.country_code || '').replace('+', '')}${item.phone.replace(/^0+/, '')}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center"
                                            >
                                                <Badge
                                                    variant="secondary"
                                                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 text-xs gap-1 cursor-pointer"
                                                >
                                                    <MessageCircle className="h-3 w-3" />
                                                    <span>{t('clinic_phones.whatsapp_badge', 'WhatsApp')}</span>
                                                </Badge>
                                            </a>
                                        )}

                                        <Badge
                                            variant={item.is_active ? 'default' : 'secondary'}
                                            className={`text-[11px] font-normal ${item.is_active
                                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
                                                : 'text-muted-foreground'
                                                }`}
                                        >
                                            {item.is_active
                                                ? tc('active')
                                                : tc('inactive')}
                                        </Badge>
                                    </div>
                                </div>

                                {/* Card Actions */}
                                <div className="px-4 py-2.5 bg-muted/20 border-t flex items-center justify-end gap-1">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleOpenEdit(item)}
                                        className="h-8 text-xs gap-1"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                        <span>{tc('edit')}</span>
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setDeletingPhone(item)}
                                        className="h-8 text-xs text-destructive hover:text-destructive gap-1"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        <span>{tc('delete')}</span>
                                    </Button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Create / Edit Dialog using Formik and Yup */}
            <PhoneDialog
                isModalOpen={isModalOpen}
                handleCloseModal={handleCloseModal}
                editingPhone={editingPhone}
                formik={formik}
                PHONE_TYPES={PHONE_TYPES}
            />

            {/* Delete Confirmation Dialog */}


            <DeleteDialog
                showDeleteDialog={Boolean(deletingPhone)}
                setshowDeleteDialog={setIsDeleting}
                handleDelete={handleDelete}

            />
        </ClinicLayout>
    );
}
