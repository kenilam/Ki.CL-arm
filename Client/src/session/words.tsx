// Hooks
import { useTranslation } from 'design/hooks';

const Words = ({ context }: { context: 'failed' | 'cookies' }) => {
  const { t } = useTranslation('arm');

  return t('session', { context });
};

export { Words };
