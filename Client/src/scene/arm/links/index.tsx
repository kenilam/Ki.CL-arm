import React from 'react';

import * as arm from 'arm/model/arm';

import { Link } from './link';

const Links: React.FunctionComponent = () => {
  return arm.MODEL.links.map(({ name }) => {
    return <Link key={name} name={name} />;
  });
};

export { Links };
