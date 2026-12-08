import React from 'react';

import classNames from 'classnames';

import { Badge } from 'design/components';

import { Status } from 'arm/client/home/say';

import { useStageContext } from 'arm/client/home/stage/context';

import { useTrouble } from './use-trouble';

// Hidden until its cell in the scene places it, and only for the eye: clicks go through to the arm, and the log is what a screen reader reads (D142).
const Notice: React.FunctionComponent<{ arm: string }> = ({ arm }) => {
  const { notices } = useStageContext();
  const trouble = useTrouble(arm);

  return trouble ? (
    <Badge
      aria-hidden
      className={classNames(
        'kicl-inset-block-start-0',
        'kicl-inset-inline-start-0',
        'kicl-pointer-events-none',
        'kicl-position-absolute',
        'kicl-text-nowrap'
      )}
      level={trouble.level}
      ref={(node: HTMLElement | null) => {
        if (node) {
          notices.current.set(arm, node);
        }

        return () => {
          notices.current.delete(arm);
        };
      }}
      size='small'
      style={{ visibility: 'hidden' }}
      variant='secondary'
    >
      <Status line={trouble.line} />
    </Badge>
  ) : null;
};

export { Notice };
