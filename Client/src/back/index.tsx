import React from 'react';

import classNames from 'classnames';

import { useMatches } from 'design/router';

import { CLASS_NAME } from 'arm/constants';

import './styles.scss';

// The host puts the back link on the route it places the page under, as React Router's breadcrumbs do, so the unit
// knows neither its parent's address nor its words.
type Handle = { back?: (props: { className: string }) => React.ReactNode };

const Back: React.FunctionComponent = () => {
  const back = useMatches()
    .map(({ handle }) => {
      return (handle as Handle | undefined)?.back;
    })
    .findLast(Boolean);

  if (!back) {
    return null;
  }

  return back({
    className: classNames(
      `${CLASS_NAME}__back`,
      'kicl-position-absolute',
      'kicl-inset-block-start',
      'kicl-inset-inline-start'
    ),
  });
};

export { Back };
