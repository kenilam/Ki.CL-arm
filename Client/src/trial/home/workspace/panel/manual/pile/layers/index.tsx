import React, { useId } from 'react';

import { ListItem, Select } from 'design/components';

import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

import { Option } from './option';

import { LAYERS } from './constants';

const Layers: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { draft, setDraft } = useWorkspaceContext();
  const id = useId();

  return (
    <ListItem
      alignItems='center'
      autoFlow='column'
      frames='1fr--max-content'
      gap='narrow'
    >
      <label htmlFor={id}>{t('label', { context: 'layers' })}</label>
      <Select
        id={id}
        onValueChange={(value) => {
          return setDraft({
            ...draft,
            pile: { ...draft.pile, layers: Number(value) },
          });
        }}
        value={String(draft.pile.layers)}
      >
        {LAYERS.map((layers) => {
          return <Option key={layers} layers={layers} />;
        })}
      </Select>
    </ListItem>
  );
};

export { Layers };
