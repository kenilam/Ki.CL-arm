import React, { useState } from 'react';

import classNames from 'classnames';

import { Animation, Badge } from 'design/components';

import { Status } from 'arm/client/home/say';

import { useStageContext } from 'arm/client/home/stage/context';

import { Icon } from './icon';
import { useTrouble } from './use-trouble';

// Hidden until the scene places it over what it's about, and only for the eye: clicks go through to the floor, and the log is what a screen reader reads (D142). Leaving, it keeps its words while it fades (D180).
const Notice: React.FunctionComponent<{ id: string }> = ({ id }) => {
  const { notices } = useStageContext();
  const trouble = useTrouble(id);
  const [last, setLast] = useState(trouble);

  if (trouble && trouble.line.id !== last?.line.id) {
    setLast(trouble);
  }

  const shown = trouble ?? last;

  return shown ? (
    <Animation duration='fastest' in={!!trouble}>
      <Badge
        aria-hidden
        className={classNames(
          'kicl-inset-block-start-0',
          'kicl-inset-inline-start-0',
          'kicl-max-inline-size-columns-3',
          'kicl-pointer-events-none',
          'kicl-position-absolute'
        )}
        ref={(node: HTMLElement | null) => {
          if (node) {
            notices.current.set(id, node);
            return;
          }

          notices.current.delete(id);
        }}
        size='small'
        style={{ visibility: 'hidden' }}
      >
        <Icon level={shown.level} />
        <span>
          <Status line={shown.line} />
        </span>
      </Badge>
    </Animation>
  ) : null;
};

export { Notice };
