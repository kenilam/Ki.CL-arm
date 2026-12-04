import React from 'react';

import { List, Status } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';
import type { Shipped } from 'arm/client/home/context/setup-context/presets';

import { Preset } from './preset';
import { Remove } from './preset/remove';

// The presets that come with the page, named in the words, then the visitor's own under their names with a remove button, each a card; a note when what was stored came from an older page.
const Presets: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { presets, saved, draft } = useFloorContext();

  return (
    <>
      {draft.stale || saved.stale ? (
        <Status level='warning' message={t('presets_stale')} />
      ) : null}
      <List gap='narrow'>
        {presets.map((preset) => {
          return (
            <Preset
              key={preset.id}
              name={t('preset', { context: preset.id as Shipped })}
              preset={preset}
            />
          );
        })}
        {saved.presets.map((preset) => {
          return (
            <Preset key={preset.id} name={preset.name} preset={preset}>
              <Remove id={preset.id} name={preset.name} />
            </Preset>
          );
        })}
      </List>
    </>
  );
};

export { Presets };
