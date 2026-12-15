import React from 'react';

import { List } from 'design/components';

import { VERSIONS } from 'arm/versions/constants';

import { Link } from './link';

const Links: React.FunctionComponent = () => {
  return (
    <List gap='narrow' alignContent='stretch'>
      {VERSIONS.map((version) => {
        return <Link id={version} key={version} />;
      })}
    </List>
  );
};

export { Links };
