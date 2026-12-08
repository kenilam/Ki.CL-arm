import React from 'react';

import classNames from 'classnames';

import { Button } from 'design/components';

import { useKindContext } from 'arm/client/home/panel/stations/add/kinds/kind/context';
import { useNarrowContext } from 'arm/client/home/panel/stations/add/kinds/kind/tile/narrow/context';
import { Preview } from 'arm/client/home/panel/stations/add/kinds/kind/tile/preview';
import { Reason } from 'arm/client/home/panel/stations/add/kinds/kind/tile/reason';

const Tap: React.FunctionComponent = () => {
  const { label, reason } = useKindContext();
  const { ask } = useNarrowContext();

  return (
    <Reason>
      <Button
        aria-disabled={reason !== null}
        aria-labelledby={label}
        className={classNames(
          'kicl-inline-size-full',
          'kicl-padding-narrowest'
        )}
        onClick={() => {
          if (reason) {
            return;
          }

          ask();
        }}
        unstyled
      >
        <Preview />
      </Button>
    </Reason>
  );
};

export { Tap };
