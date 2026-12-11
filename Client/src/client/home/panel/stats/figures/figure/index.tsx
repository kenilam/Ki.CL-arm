import React from 'react';

import { Text } from 'design/components';

import { CLASS_NAME } from 'arm/constants';

import './styles.scss';

const Figure: React.FunctionComponent<{
  figure: { name: string; value: string };
}> = ({ figure }) => {
  return (
    <div className={`${CLASS_NAME}__figure`}>
      <dt>
        <Text is='span' lookLike='small' variant='secondary'>
          {figure.name}
        </Text>
      </dt>
      <dd className='kicl-font-family-mono'>{figure.value}</dd>
    </div>
  );
};

export { Figure };
