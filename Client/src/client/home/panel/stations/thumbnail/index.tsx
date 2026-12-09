import React from 'react';

import classNames from 'classnames';

import type { Subject } from 'arm/client/home/context';

import { Picture } from 'arm/client/home/panel/stations/picture';

// A card's picture, as wide as an obstacle card's, so the names line up across both tabs.
const Thumbnail: React.FunctionComponent<{ subject: Subject }> = ({
  subject,
}) => {
  return (
    <span className={classNames('kicl-display-block', 'kicl-inline-size-xxs')}>
      <Picture subject={subject} />
    </span>
  );
};

export { Thumbnail };
