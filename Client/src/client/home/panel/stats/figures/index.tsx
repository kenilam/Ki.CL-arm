import React from 'react';

import { Layout } from 'design/components';

import { Figure } from './figure';

// A section's figures, each named, three a row.
const Figures: React.FunctionComponent<{
  figures: { name: string; value: string }[];
}> = ({ figures }) => {
  return (
    <Layout fill={4} gap='narrow'>
      <dl>
        {figures.map((figure) => {
          return <Figure figure={figure} key={figure.name} />;
        })}
      </dl>
    </Layout>
  );
};

export { Figures };
