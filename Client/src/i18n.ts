import i18next, { type i18n } from 'i18next';
import { initReactI18next } from 'react-i18next';

import words from 'arm/locales/en-US/arm.json';

i18next.on('languageChanged', (language) => {
  document.documentElement.lang = language;
  document.documentElement.dir = i18next.dir(language);
});

const ready = import('i18n').then(
  async ({ backend, loadTranslations, rememberedLanguage }) => {
    let lng = 'en-US';

    try {
      const { contentLanguage } = await loadTranslations(
        rememberedLanguage() || navigator.language,
        ['arm']
      );

      lng = contentLanguage.split(',')[0]?.trim() || lng;
    } catch (error) {
      console.error(error);
    }

    return i18next
      .use(backend)
      .use(initReactI18next)
      .init({
        defaultNS: 'arm',
        fallbackLng: false,
        interpolation: { escapeValue: false },
        load: 'currentOnly',
        lng,
        ns: ['arm'],
      });
  }
);

// The log's search matches a line's English words in any language (D136), and only English ships with the page.
const english: i18n = i18next.createInstance();

english.init({
  defaultNS: 'arm',
  initAsync: false,
  interpolation: { escapeValue: false },
  lng: 'en-US',
  ns: ['arm'],
  resources: { 'en-US': { arm: words } },
});

export { english, ready };
