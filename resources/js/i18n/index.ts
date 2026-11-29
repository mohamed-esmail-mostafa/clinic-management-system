import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

import en from './locales/en.json'
import ar from './locales/ar.json'
// English translations
import enCommon from './locales/en/common.json'
import enClinics from './locales/en/clinics.json'
import enUsers from './locales/en/users.json'
import enAdminOverview from './locales/en/admin-overview.json'

// Arabic translations
import arCommon from './locales/ar/common.json'
import arClinics from './locales/ar/clinics.json'
import arUsers from './locales/ar/users.json'
import arAdminOverview from './locales/ar/admin-overview.json'

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: en,
        common: enCommon,
        clinics: enClinics,
        users: enUsers,
        adminOverview: enAdminOverview
      },
      ar: {
        translation: ar,
        common: arCommon,
        clinics: arClinics,
        users: arUsers,
        adminOverview: arAdminOverview
      },
    },
    fallbackLng: 'ar',
    defaultNS: 'translation',
    ns: [
      'translation',
      'common',
      'clinics',
      'users',
      'adminOverview'

      // 'auth',
      // 'navigation',
      // 'products',
      // 'cart',
      // 'checkout',
      // 'validation',
    ],
    interpolation: {
      escapeValue: false,
    },
  })

export default i18n
