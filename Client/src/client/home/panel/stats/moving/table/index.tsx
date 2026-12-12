import React, { type PropsWithChildren } from 'react';

import classNames from 'classnames';

import { Table as Base } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import './styles.scss';

// The floor's moving things of one kind, one a row. It scrolls sideways where its words are wider than the card.
const Table: React.FunctionComponent<PropsWithChildren> = ({ children }) => {
  return (
    <div
      className={classNames(
        'kicl-contain-inline-size',
        'kicl-overflow-x-auto',
        'kicl-scroll-fade-inline'
      )}
    >
      <Base className={`${CLASS_NAME}__moving`}>{children}</Base>
    </div>
  );
};

export { Table };
