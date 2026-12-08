import React from 'react';

import { Popover, PopoverHint, PopoverTrigger } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useKindContext } from 'arm/client/home/panel/stations/add/kinds/kind/context';

// A tile with nowhere to land says why in a hint, the way a button with no text is named by one. Its label carries the reason for a screen reader.
const Reason: React.FunctionComponent<{ children: React.ReactElement }> = ({
  children,
}) => {
  const { t } = useTranslation('arm');
  const { reason } = useKindContext();

  if (!reason) {
    return children;
  }

  return (
    <Popover inline>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverHint aria-hidden>
        {t('kind_none', { context: reason })}
      </PopoverHint>
    </Popover>
  );
};

export { Reason };
