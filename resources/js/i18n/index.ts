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
import enVisits from './locales/en/visits.json'
import enErrors from './locales/en/errors.json'

// Arabic translations
import arCommon from './locales/ar/common.json'
import arClinics from './locales/ar/clinics.json'
import arUsers from './locales/ar/users.json'
import arAdminOverview from './locales/ar/admin-overview.json'
import arVisits from './locales/ar/visits.json'
import arErrors from './locales/ar/errors.json'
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
        adminOverview: enAdminOverview,
        visits:enVisits,
        errors:enErrors
      },
      ar: {
        translation: ar,
        common: arCommon,
        clinics: arClinics,
        users: arUsers,
        adminOverview: arAdminOverview,
        visits:arVisits,
        errors:arErrors
      },
    },
    fallbackLng: 'ar',
    defaultNS: 'translation',
    ns: [
      'translation',
      'common',
      'clinics',
      'users',
      'adminOverview',
      'visits',
      'errors'
    ],
    interpolation: {
      escapeValue: false,
    },
  })

export default i18n
