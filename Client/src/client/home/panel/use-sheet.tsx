import { SheetFooter } from 'design/components';
import { useTranslation } from 'design/hooks';
import { useParams } from 'design/router';

import { CLASS_NAME } from 'arm/constants';

import { useHomeContext } from 'arm/client/home/context';
import { PANEL } from 'arm/client/home/constants';

import { Header } from './header';
import { Log } from './log';
import { Obstacles } from './obstacles';
import { Presets } from './presets';
import { Search } from './search';
import { Stations } from './stations';
import { Unsaved } from './unsaved';

const CONTENTS = {
  preset: <Presets />,
  stations: <Stations />,
  obstacles: <Obstacles />,
  log: <Log />,
};

const useSheet = () => {
  const { t } = useTranslation('arm');
  const { id } = useParams();
  const { logging, panelRef, tab } = useHomeContext();
  const footer = logging ? 'log' : id ? null : 'draft';

  return {
    'aria-label': t('setup'),
    children: CONTENTS[logging ? 'log' : tab],
    className: `${CLASS_NAME}__panel`,
    footer: footer ? (
      <SheetFooter justifyContent='stretch'>
        {
          {
            draft: <Unsaved />,
            // Another preset drops the search (D138), so it starts its field again.
            log: <Search key={id} />,
          }[footer]
        }
      </SheetFooter>
    ) : null,
    header: <Header />,
    id: PANEL,
    ref: panelRef,
  };
};

export { useSheet };
