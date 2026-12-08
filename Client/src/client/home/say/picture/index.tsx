import React from 'react';

import type { Subject } from 'arm/client/home/context';
import { PICTURE } from 'arm/client/home/say/constants';
import { usePicture } from 'arm/client/home/use-picture';

import 'arm/client/home/say/styles.scss';

// The studio draws it in a frame or two (D114); until then an empty box of its size stands in, so the line doesn't move.
const Picture: React.FunctionComponent<{ subject: Subject }> = ({
  subject,
}) => {
  const src = usePicture(subject);

  return src ? (
    <img alt='' className={PICTURE} src={src} />
  ) : (
    <span className={PICTURE} />
  );
};

export { Picture };
