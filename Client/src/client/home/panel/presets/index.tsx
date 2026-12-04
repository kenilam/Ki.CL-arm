import React from 'react';

import { List, Status } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';

import { Preset } from './preset';

// The presets that come with the page and the visitor's own, each a card; a note when what was stored came from an older page.
const Presets: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { presets, stale } = useFloorContext();

  return (
    <>
      {stale ? <Status level='warning' message={t('presets_stale')} /> : null}
      <List gap='narrow'>
        {presets.map(({ id }) => {
          return <Preset id={id} key={id} />;
        })}
      </List>
    </>
  );
};

export { Presets };
