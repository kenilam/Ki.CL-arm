import React from 'react';

import { PopoverHint, Text } from 'design/components';
import { Trans, useTranslation } from 'design/hooks';

import { useRemote } from 'arm/client/home/remote/use-remote';

// The button's name, then what's under way or how many floors are free, which describes the button; the name alone while remote mode is on, or before the count arrives. While it's off, a line below says what turning it on does.
const Hint: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { count, status, wish } = useRemote();
  const description = status ? t(status) : count;

  return (
    <PopoverHint>
      <Text>
        {description ? (
          <Trans
            components={{
              label: <span aria-hidden className='kicl-font-weight-bold' />,
            }}
            i18nKey='remote_hint'
            t={t}
            values={{ message: description }}
          />
        ) : (
          <span aria-hidden className='kicl-font-weight-bold'>
            {t('remote_label')}
          </span>
        )}
      </Text>
      {wish ? null : <Text>{t('remote_about')}</Text>}
    </PopoverHint>
  );
};

export { Hint };
