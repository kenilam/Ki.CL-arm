import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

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

export { ready };
