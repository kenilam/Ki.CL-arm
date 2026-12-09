import React from 'react';

import * as Tb from 'react-icons/tb';

import classNames from 'classnames';

import { Badge, Layout, ListItem, Text } from 'design/components';
import { Trans, useTranslation } from 'design/hooks';

import type { Line as Spec } from 'arm/client/home/context';
import { Pallet, Picture, say, Status } from 'arm/client/home/say';

const Line: React.FunctionComponent<{ line: Spec }> = ({ line }) => {
  const { i18n, t } = useTranslation('arm');
  const { at, key, level, names, values } = line;
  const said = say({ language: i18n.language, t })(line);

  return (
    <ListItem className='kicl-padding-block-narrow' gap='narrow'>
      <Layout alignItems='center' display='flex' gap='narrower'>
        <header
          className={classNames(
            'kicl-font-family-mono',
            'kicl-font-size-smallest'
          )}
        >
          <Tb.TbCircleFilled aria-hidden className={`kicl-fill-${level}`} />
          {names.arm ? (
            <>
              <Picture subject={names.arm.picture} />
              {said.arm}
            </>
          ) : null}
          <Layout alignItems='center' display='flex' gap='narrower'>
            <Text dateTime={new Date(at).toISOString()} is='time'>
              <Tb.TbClock aria-hidden />
              {new Date(at).toLocaleTimeString(i18n.language, {
                hour12: false,
              })}
            </Text>
          </Layout>
        </header>
      </Layout>
      <Layout alignItems='center' display='flex' gap='narrower' wrap>
        <section>
          <Trans
            components={{
              badge: (
                <Badge level={level} size='small' variant='secondary'>
                  <Status line={line} />
                </Badge>
              ),
              obstacles: <Badge size='small' variant='secondary' />,
              pallet: <Pallet pallet={names.pallet} />,
              receival: <Pallet pallet={names.receival} />,
            }}
            context={key}
            count={values?.count}
            i18nKey='log'
            t={t}
            values={said.values}
          />
        </section>
      </Layout>
    </ListItem>
  );
};

export { Line };
