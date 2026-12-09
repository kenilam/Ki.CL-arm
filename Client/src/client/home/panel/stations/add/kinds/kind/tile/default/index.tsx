import React from 'react';

import classNames from 'classnames';

import {
  Button,
  Popover,
  PopoverHint,
  PopoverTrigger,
} from 'design/components';
import { useTranslation } from 'design/hooks';

import { useKindContext } from 'arm/client/home/panel/stations/add/kinds/kind/context';
import { Preview } from 'arm/client/home/panel/stations/add/kinds/kind/tile/preview';

import { useDefault } from './use-default';

// Dropped on the floor where it lands, or clicked into the spot nearest the middle of the view (D117), which its hint says. One with nowhere to land stays focusable, so its hint can say why instead.
const Default: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { kind, label, reason } = useKindContext();
  const handlers = useDefault();

  return (
    <Popover inline>
      <PopoverTrigger asChild>
        <Button
          aria-disabled={reason !== null}
          aria-labelledby={label}
          className={classNames(
            'kicl-inline-size-full',
            'kicl-padding-narrowest'
          )}
          draggable={reason === null}
          {...handlers}
          unstyled
        >
          <Preview />
        </Button>
      </PopoverTrigger>
      <PopoverHint aria-hidden>
        {reason
          ? t('kind_none', { context: reason })
          : t('kind_drag', { context: kind })}
      </PopoverHint>
    </Popover>
  );
};

export { Default };
