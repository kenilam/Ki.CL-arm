import { learning } from './learning';
import { meter } from './meter';
import type { Session } from './types';

/** A thread's session before any floor: it posts what the floor does with `post`, starts each arm's station with `connect` (D197), and sends copies of the floor with `copies` (D205). */
const create = ({
  post,
  connect,
  copies = false,
}: Pick<Session, 'post' | 'connect'> &
  Partial<Pick<Session, 'copies'>>): Session => {
  return {
    post,
    connect,
    copies,
    heard: 0,
    hub: null,
    last: 0,
    owed: 0,
    ticking: false,
    moving: false,
    shown: '',
    laid: 0,
    edit: 0,
    answered: 0,
    loop: null,
    rode: new Map(),
    loose: '',
    walked: '',
    playing: true,
    blocks: null,
    drawn: null,
    list: 0,
    inbox: [],
    meter: meter({ since: 0 }),
    learning: learning(),
  };
};

export { create };
