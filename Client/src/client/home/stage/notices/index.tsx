import React from 'react';

import { useStageContext } from 'arm/client/home/stage/context';

import { Notice } from './notice';

// Each arm's badge, and each walker's, which only says when it's walled in (D188).
const Notices: React.FunctionComponent = () => {
  const { obstacles, stations } = useStageContext();

  return [
    ...stations.map(({ arm }) => {
      return arm;
    }),
    ...obstacles
      .filter(({ shape }) => {
        return shape === 'walker';
      })
      .map(({ id }) => {
        return id;
      }),
  ].map((id) => {
    return <Notice id={id} key={id} />;
  });
};

export { Notices };
