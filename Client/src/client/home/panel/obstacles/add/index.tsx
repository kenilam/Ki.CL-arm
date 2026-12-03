import React, { useState } from 'react';

import classNames from 'classnames';

import * as Tb from 'react-icons/tb';

import { Card, Details, List, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { AddProvider } from './context';
import { Shapes } from './shapes';

import './styles.scss';

// A card to add an obstacle, closed until it's wanted: its shapes show only while it's open.
const Add: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const [open, setOpen] = useState(false);

  return (
    <Card
      className={classNames(`${CLASS_NAME}__obstacle`, `${CLASS_NAME}__add`)}
      is='li'
    >
      <Details
        onToggle={(event) => {
          setOpen(event.currentTarget.open);
        }}
        summary={
          <List
            alignItems='center'
            autoFlow='column'
            frames='max-content--auto'
            gap='narrow'
          >
            <ListItem>
              {/* As wide as an obstacle's preview, so the titles line up; the padding makes the icon itself smaller. */}
              <Tb.TbPlus
                aria-hidden
                className='kicl-padding-narrower'
                size='2em'
              />
            </ListItem>
            <ListItem>{t('obstacle_add')}</ListItem>
          </List>
        }
      >
        {open ? (
          <AddProvider>
            <Shapes />
          </AddProvider>
        ) : null}
      </Details>
    </Card>
  );
};

export { Add };
