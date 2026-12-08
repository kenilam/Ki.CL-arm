import React from 'react';

import classNames from 'classnames';

import type { Subject } from 'arm/client/home/context';
import { usePicture } from 'arm/client/home/use-picture';

// The floor's studio draws it in a frame or two (D114); until then the square stays empty, so nothing beside it moves.
const Picture: React.FunctionComponent<{ subject: Subject }> = ({
  subject,
}) => {
  const src = usePicture(subject);
  const className = classNames(
    'kicl-aspect-ratio-square',
    'kicl-display-block',
    'kicl-inline-size-full'
  );

  return src ? (
    <img alt='' className={className} src={src} />
  ) : (
    <span className={className} />
  );
};

export { Picture };
