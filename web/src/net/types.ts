// What the server sends: BvGcs._state() in bv_autonomy/components/gcs/bv_gcs.py.

export interface Position {
  lat: number;
  lon: number;
  alt: number;
}

export interface PathProgress {
  phase: string;
  /** Number of points already reached. */
  completed: number;
  /** One-based point being approached, or null when complete. */
  target: number | null;
  total: number;
  /** Latitude and longitude of the ends of the segment being flown. */
  segment_start: [number, number] | null;
  segment_end: [number, number] | null;
}

/** Which of the last few frames each target was seen in. It's confirmed once enough of them saw it. */
export interface ConfirmWindow {
  /** How many of the frames have to see a target to confirm it. */
  required: number;
  /** How many frames count. */
  window: number;
  /** How many there have been so far, up to `window`. */
  frames: number;
  classes: ConfirmClass[];
}

export interface ConfirmClass {
  name: string;
  /** Oldest frame first. */
  hits: boolean[];
  confirmed: boolean;
}

/** A target the operator is being asked about. Its picture is at /crop/<id>.jpg. */
export interface Question {
  id: string;
  label: string;
  position: Position;
  confidence: number;
  /** How many frames it's been seen in. Its position is their average. */
  hits: number;
  /** Seconds the operator has to answer, or 0 for as long as they like. */
  timeout: number;
  seconds_left: number | null;
}

/** Everything the page shows. What a mission reports is missing until it has reported it. */
export interface ServerState {
  mission_state?: string;
  path_progress?: PathProgress;
  confirm_window?: ConfirmWindow;
  drone: Position;
  question: Question | null;
  /** The buttons the mission has been told about, until it makes them ready again. */
  pressed: string[];
}
