import React from 'react';

import classNames from 'classnames';

import { Button } from 'design/components';

import { useHomeContext } from 'arm/client/home/context';
import { DROP_TYPES } from 'arm/client/home/kinds';

import { useKindContext } from 'arm/client/home/panel/stations/add/kinds/kind/context';
import { Preview } from 'arm/client/home/panel/stations/add/kinds/kind/tile/preview';
import { Reason } from 'arm/client/home/panel/stations/add/kinds/kind/tile/reason';

// Dropped on the floor where it lands, or clicked into the spot nearest the middle of the view (D117). One with nowhere to land stays focusable, so its hint can say why.
const Default: React.FunctionComponent = () => {
  const { addKind, centreRef } = useHomeContext();
  const { kind, label, reason } = useKindContext();

  return (
    <Reason>
      <Button
        aria-disabled={reason !== null}
        aria-labelledby={label}
        className={classNames(
          'kicl-inline-size-full',
          'kicl-padding-narrowest'
        )}
        draggable={reason === null}
        onClick={(event) => {
          event.preventDefault();

          if (reason) {
            return;
          }

          void addKind({ at: centreRef.current, kind, reveal: false });
        }}
        onDragStart={(event) => {
          event.dataTransfer.setData(DROP_TYPES[kind], kind);
          event.dataTransfer.effectAllowed = 'copy';
        }}
        unstyled
      >
        <Preview />
      </Button>
    </Reason>
  );
};

export { Default };
