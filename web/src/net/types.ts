// What the server sends: BvGcs._state() in bv_autonomy/components/gcs/bv_gcs.py.

export interface Position {
  lat: number;
  lon: number;
  alt: number;
}

export interface Drone extends Position {
  /** Degrees clockwise from north. */
  heading: number;
  /** Meters per second over the ground. */
  speed: number;
  /** Charge left, from 0 to 1. */
  battery: number;
  /** Whether the safety pilot is flying it, or has taken over from this mission. */
  pilot_in_control: boolean;
  /** When it last sent its position, by the same clock as `now`. */
  last_heard: number;
}

export interface PathProgress {
  phase: string;
  /** Every point, in the order they're flown. */
  route: Position[];
  /** How many of them have been reached. */
  completed: number;
  /** Meters per second it's meant to be flown at. */
  speed: number;
}

/** What the detector has seen lately of the targets that are still being looked for. */
export interface ConfirmWindow {
  /** How many frames it's been given so far. */
  checked: number;
  /** How many of the last frames have to see a new target before it's confirmed. */
  required: number;
  /** For each kind of target, which of the last frames saw one, oldest first. Only sightings at one place count. */
  seen: Record<string, boolean[]>;
}

/** A target the operator has been asked about, as it looks from every sighting of it so far. */
export interface Target {
  id: string;
  label: string;
  position: Position;
  confidence: number;
  /** How many frames it's been seen in. Its position and confidence are their average. */
  hits: number;
  /** The address of its picture, which changes whenever there's a better one. */
  picture: string;
}

/** Everything the page shows. What a mission reports is missing until it has reported it. */
export interface ServerState {
  mission_state?: string;
  path_progress?: PathProgress;
  laps?: { done: number; total: number };
  /** Null when the detector isn't looking for anything. */
  confirm_window?: ConfirmWindow | null;
  /** When the drone took off, by the same clock as `now`. */
  took_off?: number;
  /** Where the payload is being dropped. */
  drop_point?: Position;
  delivered?: boolean;
  /** Where the finished map was saved, on the computer that flies the mission. */
  map?: string;
  /** The server's clock, in seconds. */
  now: number;
  drone: Drone;
  home: Position;
  /** How much has come from the camera so far. A camera plugged into the computer has no bytes to count. */
  camera: { frames: number; bytes: number | null };
  /** The ones waiting for an answer. */
  targets: Target[];
  /** The ones the operator can take back rejecting. */
  rejected: Target[];
  /** How long the operator has left to answer, or null for as long as they like. */
  seconds_to_answer: number | null;
  /** The buttons the mission has been told about, until it makes them ready again. */
  pressed: string[];
}
