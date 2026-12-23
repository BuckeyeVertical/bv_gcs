import { create } from 'zustand';
import type { ServerState } from '../net/types';

interface GcsStore {
  /** Whether the server has been heard from in the last few seconds. */
  connected: boolean;
  /** The last state the server sent, kept while disconnected, or null before the first one. */
  state: ServerState | null;
  /** Whether the operator wants the video, which takes up the radio while it's on. */
  videoOn: boolean;
}

export const useGcsStore = create<GcsStore>(() => ({
  connected: false,
  state: null,
  videoOn: false,
}));
