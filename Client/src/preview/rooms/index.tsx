import React from 'react';

import classNames from 'classnames';

import { CLASS_NAME } from 'arm/constants';

import { usePreviewContext } from 'arm/preview/context';

// An element for each room the page keeps, sized by the page's variable and never seen.
const Rooms: React.FunctionComponent = () => {
  const { below, beside } = usePreviewContext();

  return (
    <>
      <div
        ref={below.node}
        className={classNames(
          `${CLASS_NAME}__preview__inset-block-end`,
          'kicl-inset-block-end-0',
          'kicl-pointer-events-none',
          'kicl-position-absolute',
          'kicl-visibility-hidden'
        )}
      />
      <div
        ref={beside.node}
        className={classNames(
          `${CLASS_NAME}__preview__inset-inline-end`,
          'kicl-inset-inline-end-0',
          'kicl-pointer-events-none',
          'kicl-position-absolute',
          'kicl-visibility-hidden'
        )}
      />
    </>
  );
};

export { Rooms };
