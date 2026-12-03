import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next';
import { useAppearance } from './use-appearance';

export default function useImport() {
    const { t: tc, i18n } = useTranslation("common");
    const { t: tClinic } = useTranslation('clinics')
    const { t: tUsers } = useTranslation('users')
    const { t: tAdmin } = useTranslation('adminOverview')
    const { t: tVisits } = useTranslation('visits')
    const { t: tErrors } = useTranslation('errors')
    const { t: tBooking } = useTranslation('booking')
    const { t: tDefault } = useTranslation('translation')
    const isRtl = i18n.language === 'ar';




    /* 
     toggle Language
    */
    const currentLanguage = i18n.resolvedLanguage || i18n.language
    const isAr = currentLanguage === 'ar'

    useEffect(() => {
        const updateDocumentLanguage = (lang: string) => {
            document.documentElement.lang = lang
            document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
        }

        // Update on first load
        updateDocumentLanguage(currentLanguage)

        // Update whenever i18n language changes
        i18n.on('languageChanged', updateDocumentLanguage)

        return () => {
            i18n.off('languageChanged', updateDocumentLanguage)
        }
    }, [i18n, currentLanguage])

    const toggleLanguage = () => {
        const nextLang = isAr ? 'en' : 'ar'
        i18n.changeLanguage(nextLang)
    }

    /**
     * Theme toggle
     */

    const { appearance, resolvedAppearance, updateAppearance } = useAppearance()


    const isDark = resolvedAppearance === 'dark'
    const toggleTheme = () => {
        updateAppearance(isDark ? 'light' : 'dark')
    }
    return {
        t: tDefault, 
        tc,
        tClinic,
        tUsers,
        tAdmin,
        tVisits,
        tErrors,
        tBooking,
        i18n, 
        isRtl, 
        toggleLanguage, 
        toggleTheme, 
        appearance
    }
}
