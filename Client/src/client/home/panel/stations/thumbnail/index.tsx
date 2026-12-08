import React from 'react';

import type { Subject } from 'arm/client/home/context';
import { CLASS_NAME } from 'arm/constants';

import { Picture } from 'arm/client/home/panel/stations/picture';

import './styles.scss';

// A card's picture, as wide as an obstacle card's, so the names line up across both tabs.
const Thumbnail: React.FunctionComponent<{ subject: Subject }> = ({
  subject,
}) => {
  return (
    <span className={`${CLASS_NAME}__thumbnail`}>
      <Picture subject={subject} />
    </span>
  );
};

export { Thumbnail };
