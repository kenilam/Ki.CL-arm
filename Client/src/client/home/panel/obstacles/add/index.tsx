import React, { useState } from 'react';

import classNames from 'classnames';

import { Card, Details } from 'design/components';
import { useTranslation } from 'design/hooks';

import { CLASS_NAME } from 'arm/constants';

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
        summary={t('obstacle_add')}
      >
        {open ? <Shapes /> : null}
      </Details>
    </Card>
  );
};

export { Add };
