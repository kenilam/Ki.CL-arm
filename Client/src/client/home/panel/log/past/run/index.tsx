import React from 'react';

import * as Tb from 'react-icons/tb';

import classNames from 'classnames';

import { Card, Details, Layout, Text } from 'design/components';

import type { Run as Spec } from 'arm/client/home/context';

import { Lines } from 'arm/client/home/panel/log/lines';

import { useRun } from './use-run';

// A past run, folded into a disclosure as production's log folded its runs (D143); one with no line to show isn't listed.
const Run: React.FunctionComponent<Pick<Spec, 'id'>> = ({ id }) => {
  const run = useRun({ id });

  return run ? (
    <Card is='section' variant='secondary'>
      <Details
        summary={
          <Layout display='grid' gap='narrowest' justifyItems='start'>
            <span>
              <Layout alignItems='center' display='flex' gap='narrower'>
                <span>
                  <Text
                    className={classNames(
                      'kicl-font-family-mono',
                      'kicl-font-size-smallest'
                    )}
                    dateTime={run.at.toISOString()}
                    is='time'
                    variant='secondary'
                  >
                    <Tb.TbClock aria-hidden />
                    {run.date} {run.time}
                  </Text>
                  <Text
                    className={classNames(
                      'kicl-font-family-mono',
                      'kicl-font-size-smallest'
                    )}
                    is='span'
                    variant='secondary'
                  >
                    {run.version}
                  </Text>
                </span>
              </Layout>
              <Layout alignItems='center' display='flex' gap='narrower'>
                <span>
                  <Tb.TbCircleFilled
                    aria-hidden
                    className={`kicl-fill-${run.level}`}
                  />
                  <Text
                    className={classNames(
                      'kicl-min-inline-size-0',
                      'kicl-text-truncate'
                    )}
                    dense
                    is='span'
                  >
                    {run.name}
                  </Text>
                </span>
              </Layout>
            </span>
          </Layout>
        }
      >
        <Lines lines={run.lines} />
      </Details>
    </Card>
  ) : null;
};

export { Run };
