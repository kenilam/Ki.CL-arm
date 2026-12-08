import React from 'react';

import * as Tb from 'react-icons/tb';

import classNames from 'classnames';

import { Badge, ListItem, Text } from 'design/components';
import { Trans, useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import type { Line as Spec } from 'arm/client/home/context';
import { Pallet, Picture, say, Status } from 'arm/client/home/say';

import './styles.scss';

// As production's log drew a step: its time, a dot for how it went, its arm, then a short status (D135). The arm, obstacles and states are badges, and a state takes the line's level; the arm and each pallet have their pictures (D144).
const Line: React.FunctionComponent<{ line: Spec }> = ({ line }) => {
  const { i18n, t } = useTranslation('arm');
  const { at, key, level, names, values } = line;
  const said = say({ language: i18n.language, t })(line);

  return (
    <ListItem
      alignItems='baseline'
      autoFlow='column'
      frames='max-content--1fr'
      gap='narrow'
    >
      <Text
        className={classNames('kicl-color-grey', 'kicl-font-family-mono')}
        dateTime={new Date(at).toISOString()}
        is='time'
      >
        {new Date(at).toLocaleTimeString(i18n.language, { hour12: false })}
      </Text>
      <Text className={`${CLASS_NAME}__log-line`} is='span'>
        <Tb.TbCircleFilled aria-hidden className={`kicl-color-${level}`} />{' '}
        <Badge size='small' variant='secondary'>
          <Picture subject={names.arm.picture} /> {said.arm}
        </Badge>{' '}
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
      </Text>
    </ListItem>
  );
};

export { Line };
