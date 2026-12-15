import React from 'react';

import { Text } from 'design/components';

import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import { Clear } from './clear';
import { Run } from './run';
import { Steps } from './steps';

const Log: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { log } = useWorkspaceContext();
  const [latest, ...earlier] = [
    ...new Set(
      log.map(({ run }) => {
        return run;
      })
    ),
  ];

  return (
    <>
      {latest === undefined ? (
        <Text className='kicl-color-grey' is='p'>
          {t('status', { context: 'empty' })}
        </Text>
      ) : (
        <>
          <Steps run={latest} />

          {earlier.map((run) => {
            return <Run id={run} key={run} />;
          })}
        </>
      )}

      <Clear />
    </>
  );
};

export { Log };
