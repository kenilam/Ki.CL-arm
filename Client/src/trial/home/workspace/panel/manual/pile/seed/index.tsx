import React from 'react';

import { Button, ListItem, Text } from 'design/components';

import * as Tb from 'react-icons/tb';

import { useTranslation } from 'design/hooks';

import { useWorkspaceContext } from 'arm/trial/home/workspace/context';

const Seed: React.FunctionComponent = () => {
  const { t } = useTranslation('arm', { keyPrefix: 'trial' });
  const { draft, setDraft } = useWorkspaceContext();

  return (
    <ListItem
      alignItems='center'
      autoFlow='column'
      frames='1fr--max-content'
      gap='narrow'
    >
      <Text is='span'>
        {t('label', { context: 'seed' })}{' '}
        <span className='kicl-font-family-mono'>{draft.pile.seed}</span>
      </Text>
      <Button
        before={<Tb.TbArrowsShuffle aria-hidden />}
        onClick={() => {
          return setDraft({
            ...draft,
            pile: { ...draft.pile, seed: Math.floor(Math.random() * 1000) },
          });
        }}
        size='small'
        variant='ghost'
      >
        {t('action', { context: 'random' })}
      </Button>
    </ListItem>
  );
};

export { Seed };
