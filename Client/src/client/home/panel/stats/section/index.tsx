import React, { type PropsWithChildren, useId } from 'react';

import { Card, CardDescription, CardTitle } from 'design/components';
import { useTranslation } from 'design/hooks';

import { Measure } from 'arm/client/home/measure';

// One of the readout's sections, a card each: its name, a sentence on what it measures, then its figures and graphs (D186). The measures go by their short names in their colours, as the pill has them.
const Section: React.FunctionComponent<
  PropsWithChildren<{ kind: 'fps' | 'sim' | 'mem' | 'arms' | 'misc' }>
> = ({ children, kind }) => {
  const { t } = useTranslation('arm');
  const id = useId();

  return (
    <Card
      aria-labelledby={id}
      header={
        <>
          <CardTitle id={id} is='h3'>
            {
              {
                fps: <Measure kind='fps' />,
                sim: <Measure kind='sim' />,
                mem: <Measure kind='mem' />,
                arms: t('stats_title_arms'),
                misc: t('stats_title_misc'),
              }[kind]
            }
          </CardTitle>
          <CardDescription>
            {t('stats_about', { context: kind })}
          </CardDescription>
        </>
      }
      is='section'
    >
      {children}
    </Card>
  );
};

export { Section };
