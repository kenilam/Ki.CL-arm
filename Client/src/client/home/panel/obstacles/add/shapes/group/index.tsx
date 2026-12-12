import React, { useId } from 'react';

import * as Tb from 'react-icons/tb';

import { Heading, Layout, ListItem, Text } from 'design/components';
import { useTranslation } from 'design/hooks';

import { GROUPS } from 'arm/client/home/panel/obstacles/add/shapes/groups';

import { Tiles } from './tiles';

const ICONS = {
  static: <Tb.TbCube aria-hidden />,
  dynamic: <Tb.TbWalk aria-hidden className='kicl-rtl-mirror' />,
};

const Group: React.FunctionComponent<{ name: keyof typeof GROUPS }> = ({
  name,
}) => {
  const { t } = useTranslation('arm');
  const heading = useId();

  return (
    <ListItem>
      <Layout gap='narrow'>
        <section aria-labelledby={heading}>
          <Layout
            alignItems='center'
            autoFlow='column'
            frames='max-content--auto'
            gap='narrower'
          >
            <header>
              {ICONS[name]}
              <Heading id={heading} is='h2' lookLike='h5'>
                {t('obstacle_group', { context: name })}
              </Heading>
            </header>
          </Layout>
          <Text variant='secondary'>
            {t('obstacle_group_about', { context: name })}
          </Text>
          <Tiles name={name} />
        </section>
      </Layout>
    </ListItem>
  );
};

export { Group };
