import type { ServerState } from '../net/types';

const SPACING_S = 1;
const KEPT = 4;

/** Adds a state to the recent ones, unless there's already one from the last second, and drops the oldest. */
export function withLatest(recent: ServerState[], state: ServerState): ServerState[] {
  const last = recent.at(-1);
  return last && state.now - last.now < SPACING_S ? recent : [...recent, state].slice(-KEPT);
}

/** Returns how fast a count in the recent states has grown a second, or null if it isn't being counted now. */
export function perSecond(recent: ServerState[], count: (state: ServerState) => number | null | undefined) {
  const first = recent.find((state) => count(state) != null);
  const last = recent.at(-1);
  if (!first || !last || first === last || count(last) == null) return null;
  return (count(last)! - count(first)!) / (last.now - first.now);
}
