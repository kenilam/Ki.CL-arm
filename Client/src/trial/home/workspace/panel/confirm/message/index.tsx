import React from 'react';

// Components
import { Text } from 'design/components';

// Hooks
import { useTranslation } from 'design/hooks';

import { MESSAGE_ID } from 'arm/trial/home/workspace/panel/confirm/constants';

const Message: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });

  return (
    <Text id={MESSAGE_ID} is='p'>
      {t('start_over', { context: 'message' })}
    </Text>
  );
};

export { Message };
