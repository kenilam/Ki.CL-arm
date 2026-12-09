import { useTranslation } from 'design/hooks';

import { useHomeContext } from 'arm/client/home/context';

// Named by its place among the belts (D111); a turned or resized belt takes its old one's place, so it keeps its name.
const useValue = ({ id }: { id: string }) => {
  const { t } = useTranslation('arm');
  const { structure } = useHomeContext();
  const number =
    structure.lines.findIndex((one) => {
      return one.id === id;
    }) + 1;

  return {
    id,
    name: t('belt_name', { number }),
    leaving: structure.leaving.lines.has(id),
    length: structure.lines[number - 1].cells.length,
  };
};

export { useValue };
