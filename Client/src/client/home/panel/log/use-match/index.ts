import { type TFunction, useTranslation } from 'design/hooks';

import { type Line, useHomeContext } from 'arm/client/home/context';
import { hasStatus, say } from 'arm/client/home/say';

import { english } from './english';

const BADGE = /<badge\s*\/>/;
const TAGS = /<\/?[a-z]+>/g;

// The lines of a run from any arm followed, by its id, holding the typed text in the page's words or in English (D136, D137, D143).
const useMatch = () => {
  const home = useHomeContext();
  const { i18n, t } = useTranslation('arm');
  const languages = [
    { said: say({ language: i18n.language, t }), read: t },
    { said: say({ language: 'en-US', t: english.t }), read: english.t },
  ];
  const search = home.search.toLocaleLowerCase();
  const holds = (
    line: Line,
    { read, said }: { read: TFunction; said: ReturnType<typeof say> }
  ) => {
    const { arm, values } = said(line);
    const status = hasStatus(line.key)
      ? read('status', { ...values, context: line.key })
      : '';

    return `${arm ?? ''} ${read('log', { ...values, context: line.key }).replace(BADGE, status)}`
      .replace(TAGS, '')
      .toLocaleLowerCase()
      .includes(search);
  };

  return {
    filtered: Boolean(search || home.followed.length),
    match: (lines: Line[]) => {
      return lines.filter((line) => {
        return (
          (!home.followed.length ||
            (line.arm !== undefined && home.followed.includes(line.arm))) &&
          (!search ||
            languages.some((language) => {
              return holds(line, language);
            }))
        );
      });
    },
  };
};

export { useMatch };
