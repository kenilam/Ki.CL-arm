import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

const useName = (id: string) => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { presets } = useWorkspaceContext();
  const preset = presets.find((each) => {
    return each.id === id;
  });

  if (!preset) {
    return '';
  }

  return preset.context
    ? t('preset', { context: preset.context })
    : preset.name;
};

export { useName };
