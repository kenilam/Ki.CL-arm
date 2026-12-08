import React from 'react';

import { Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useKindContext } from 'arm/client/home/panel/stations/add/kinds/kind/context';

const Label: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { kind, label, reason } = useKindContext();

  return (
    <Text className='kicl-text-align-center' id={label}>
      {t('kind', { context: kind })}
      {reason ? (
        <span className='kicl-hidden'>
          {t('kind_none', { context: reason })}
        </span>
      ) : null}
    </Text>
  );
};

export { Label };
