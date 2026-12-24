import type { PathProgress, Position } from '../net/types';

const EARTH_R_M = 6_378_137;
/** Stops a drawing with next to nothing in it from zooming all the way in. */
const MOST_PX_PER_M = 1.5;

type Place = Pick<Position, 'lat' | 'lon'>;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** How far `to` is to the east and to the north of `from` in meters, treating the ground as flat. */
function offset(from: Place, to: Place): [number, number] {
  return [
    EARTH_R_M * radians(to.lon - from.lon) * Math.cos(radians(from.lat)),
    EARTH_R_M * radians(to.lat - from.lat),
  ];
}

export function distance(from: Place, to: Place): number {
  return Math.hypot(...offset(from, to));
}

/** How far the drone still has to fly to finish a route. */
export function metersLeft(drone: Place, { route, completed }: PathProgress): number {
  const ahead = [drone, ...route.slice(completed)];
  return ahead.slice(1).reduce((sum, point, i) => sum + distance(ahead[i], point), 0);
}

export interface View {
  toPixels: (place: Place) => [number, number];
  pixelsPerMeter: number;
}

/** Fits places into a drawing of this size, with north at the top. */
export function fit(places: Place[], width: number, height: number, margin: number): View {
  const offsets = places.map((place) => offset(places[0], place));
  const [west, east] = [Math.min(...offsets.map(([e]) => e)), Math.max(...offsets.map(([e]) => e))];
  const [south, north] = [Math.min(...offsets.map(([, n]) => n)), Math.max(...offsets.map(([, n]) => n))];
  const pixelsPerMeter = Math.min(
    (width - 2 * margin) / (east - west),
    (height - 2 * margin) / (north - south),
    MOST_PX_PER_M,
  );
  return {
    pixelsPerMeter,
    toPixels: (place) => {
      const [e, n] = offset(places[0], place);
      return [
        width / 2 + (e - (west + east) / 2) * pixelsPerMeter,
        height / 2 - (n - (south + north) / 2) * pixelsPerMeter,
      ];
    },
  };
}
