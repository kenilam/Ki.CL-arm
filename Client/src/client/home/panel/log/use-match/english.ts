import i18next, { type i18n } from 'i18next';

import words from 'arm/locales/en-US/arm.json';

// The log's search matches a line's English words in any language (D136), and only English ships with the unit. An
// instance of its own, so the host's, which the unit shares, is never set up again from here.
const english: i18n = i18next.createInstance();

english.init({
  defaultNS: 'arm',
  initAsync: false,
  interpolation: { escapeValue: false },
  lng: 'en-US',
  ns: ['arm'],
  resources: { 'en-US': { arm: words } },
});

export { english };
