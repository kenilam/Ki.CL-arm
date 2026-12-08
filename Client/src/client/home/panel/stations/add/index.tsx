import React, { useState } from 'react';

import * as Tb from 'react-icons/tb';

import { Card, Details, List, ListItem } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

import { Kinds } from './kinds';

const Add: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const [open, setOpen] = useState(false);

  return (
    <Card className={`${CLASS_NAME}__add`} is='li'>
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
              {/* As wide as a station's picture, so the titles line up; the padding makes the icon itself smaller. */}
              <Tb.TbPlus
                aria-hidden
                className='kicl-padding-narrower'
                size='2em'
              />
            </ListItem>
            <ListItem>{t('kind_add')}</ListItem>
          </List>
        }
      >
        {open ? <Kinds /> : null}
      </Details>
    </Card>
  );
};

export { Add };
