import { useEffect, useRef } from 'react';

import { useSearchParams } from 'design/router';

import type { consoles } from 'arm/hub';

// The log's search lives in the address (D136): the text typed in `search`, and each arm followed by its id in `arm`. A new floor drops the arms and keeps the text (D138), but the floor a page loads with keeps both, since they came with the address.
const useSearch = (hub: consoles.Console) => {
  const [params, setParams] = useSearchParams();
  const loaded = useRef(false);
  const change = (edit: (next: URLSearchParams) => void) => {
    setParams(
      (now) => {
        const next = new URLSearchParams(now);

        edit(next);

        return next;
      },
      { replace: true }
    );
  };
  const unfollow = (arm?: string) => {
    change((next) => {
      next.delete('arm', arm);
    });
  };

  useEffect(() => {
    return hub.listen(({ type }) => {
      if (type !== 'built') {
        return;
      }

      if (loaded.current) {
        unfollow();
      }

      loaded.current = true;
    });
  });

  return {
    followed: params.getAll('arm'),
    search: params.get('search') ?? '',
    follow: (arm: string) => {
      change((next) => {
        return next.getAll('arm').includes(arm)
          ? null
          : next.append('arm', arm);
      });
    },
    setSearch: (text: string) => {
      change((next) => {
        return text ? next.set('search', text) : next.delete('search');
      });
    },
    unfollow,
  };
};

export { useSearch };
