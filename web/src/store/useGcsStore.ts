import { create } from 'zustand';
import type { ServerState, Target } from '../net/types';

/** The drone sends its position several times a second, so after this long without one its link is down. */
const DRONE_SILENCE_S = 3;

interface GcsStore {
  /** Whether the server has been heard from in the last few seconds. */
  connected: boolean;
  /** The last state the server sent, kept while disconnected, or null before the first one. */
  state: ServerState | null;
  /** When it came, by this computer's clock in milliseconds. */
  heardAt: number;
  /** The states of the last few seconds, for telling how fast things are changing. */
  recent: ServerState[];
  /** The id of the target the operator brought to the front, or null for the one that's waited longest. */
  front: string | null;
  /** Whether the browser is keeping the page silent, as it does until the operator first clicks on it. */
  silenced: boolean;
}

export const useGcsStore = create<GcsStore>(() => ({
  connected: false,
  state: null,
  heardAt: 0,
  recent: [],
  front: null,
  silenced: true,
}));

/** Whether the state shows what's happening now, instead of what was before one of the links went down. */
export const isLive = ({ connected, state }: GcsStore): boolean =>
  connected && state !== null && state.now - state.drone.last_heard < DRONE_SILENCE_S;

/** Puts the targets in the order they're stacked, from the front to the back. */
export function stacked(targets: Target[], front: string | null): Target[] {
  const first = Math.max(0, targets.findIndex((target) => target.id === front));
  return [...targets.slice(first), ...targets.slice(0, first)];
}
