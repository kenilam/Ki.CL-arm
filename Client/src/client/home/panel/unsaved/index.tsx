import React from 'react';

import * as Tb from 'react-icons/tb';

import { Button, Input, Layout } from 'design/components';
import { useTranslation } from 'design/hooks';

import { useFloorContext } from 'arm/client/home/context';

// Once the floor has changed: saves it as the visitor's own preset under the name typed, or resets it to the preset it came from.
const Unsaved: React.FunctionComponent = () => {
  const { t } = useTranslation('arm');
  const { obstacles, reset, save } = useFloorContext();

  return (
    <Layout
      alignItems='center'
      autoFlow='column'
      frames='auto--max-content--max-content'
      gap='narrow'
    >
      <form
        aria-label={t('draft_label')}
        className='kicl-inline-size-full'
        onSubmit={(event) => {
          event.preventDefault();
          save({
            name: String(new FormData(event.currentTarget).get('name')),
            obstacles,
          });
        }}
      >
        <Input
          aria-label={t('draft_name')}
          name='name'
          placeholder={t('draft_name')}
          required
        />
        <Button aria-label={t('draft_save')} size='small' type='submit'>
          <Tb.TbDeviceFloppy aria-hidden />
        </Button>
        <Button
          aria-label={t('draft_reset')}
          onClick={reset}
          size='small'
          variant='tertiary'
        >
          <Tb.TbArrowBackUp aria-hidden />
        </Button>
      </form>
    </Layout>
  );
};

export { Unsaved };
