import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { fit } from '../lib/geo';
import type { Position, ServerState } from '../net/types';
import { isLive, stacked, useGcsStore } from '../store/useGcsStore';

const MARGIN_PX = 28;
const GRID_METERS = [10, 20, 50, 100, 200, 500, 1000, 2000];
const MIN_GRID_PX = 44;

/** The route being flown, with the drone and the targets on it, north up. It has whatever room the targets leave. */
export function RouteMap() {
  const live = useGcsStore(isLive);
  const state = useGcsStore((s) => s.state);
  const panel = useRef<HTMLDivElement>(null);
  const [width, height] = useSize(panel);

  return (
    <div ref={panel} className={clsx('min-h-0 flex-1 overflow-hidden', !live && 'opacity-40')}>
      {state && Math.min(width, height) > 2 * MARGIN_PX && <Drawing state={state} width={width} height={height} />}
    </div>
  );
}

function Drawing({ state, width, height }: { state: ServerState; width: number; height: number }) {
  const { mission_state, path_progress: path, drone, home, targets, drop_point, delivered } = state;
  const [inFront] = stacked(targets, useGcsStore((s) => s.front));
  const route = path?.route ?? [];
  const goingHome = mission_state === 'return' || mission_state === 'landed';
  const heading = goingHome ? home : mission_state === 'deliver' ? drop_point : undefined;

  const { toPixels, pixelsPerMeter } = fit(
    [...route, home, drone, ...targets.map((t) => t.position), ...(drop_point ? [drop_point] : [])].filter(
      (place) => place !== home || goingHome || route.length === 0),
    width, height, MARGIN_PX);
  const grid = GRID_METERS.find((meters) => meters * pixelsPerMeter >= MIN_GRID_PX) ?? GRID_METERS.at(-1)!;
  const [gridX, gridY] = toPixels(home);
  const cell = grid * pixelsPerMeter;
  const line = (places: Position[]) => places.map((place) => toPixels(place).join(',')).join(' ');

  return (
    <svg width={width} height={height} role="img" aria-label="Map of the route" className="block">
      <defs>
        <pattern id="grid" x={gridX} y={gridY} width={cell} height={cell} patternUnits="userSpaceOnUse">
          <path d={`M ${cell} 0 H 0 V ${cell}`} fill="none" className="stroke-line/60" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill="url(#grid)" />

      <polyline points={line(route)} className="fill-none stroke-ink-faint" strokeWidth={1.5} />
      {path && !heading && (
        <polyline points={line(flown(path.route, path.completed, drone))} className="fill-none stroke-ink"
          strokeWidth={2} />
      )}
      {heading && <polyline points={line([drone, heading])} className="stroke-ink" strokeWidth={1.5} strokeDasharray="4 4" />}

      <Marker at={toPixels(home)}>
        <circle r={8} className="fill-ground stroke-ink-soft" />
        <text y={3.5} textAnchor="middle" className="fill-ink-soft text-[10px] font-semibold">H</text>
      </Marker>
      {targets.map((target) => (
        <Marker key={target.id} at={toPixels(target.position)}>
          <rect x={-5} y={-5} width={10} height={10} strokeWidth={2}
            className={clsx('stroke-attention', target === inFront ? 'fill-attention' : 'fill-ground')} />
        </Marker>
      ))}
      {drop_point && (
        <Marker at={toPixels(drop_point)}>
          <rect x={-5} y={-5} width={10} height={10} strokeWidth={2}
            className={delivered ? 'fill-ink stroke-ink' : 'fill-attention stroke-attention'} />
        </Marker>
      )}
      <Marker at={toPixels(drone)}>
        <path d="M0,-11 L8,9 L0,5 L-8,9 Z" transform={`rotate(${drone.heading})`} className="fill-white stroke-ground" />
      </Marker>

      <g transform={`translate(14, ${height - 14})`}>
        <path d={`M0,-5 V0 H${cell} V-5`} className="fill-none stroke-ink-soft" />
        <text x={cell + 8} y={1} className="fill-ink-soft text-xs">{grid} m</text>
      </g>
    </svg>
  );
}

function Marker({ at: [x, y], children }: { at: [number, number]; children: React.ReactNode }) {
  return <g transform={`translate(${x}, ${y})`}>{children}</g>;
}

/** The part of the route the drone has flown, up to where it is. On laps, that's only the lap it's on. */
function flown(route: Position[], completed: number, drone: Position): Position[] {
  const [start] = route;
  const reached = route.slice(0, completed);
  const lapStart = reached.findLastIndex(({ lat, lon }) => lat === start.lat && lon === start.lon);
  return lapStart < 0 ? [] : [...reached.slice(lapStart), drone];
}

function useSize(element: React.RefObject<HTMLElement>): [number, number] {
  const [size, setSize] = useState<[number, number]>([0, 0]);
  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => setSize([contentRect.width, contentRect.height]));
    observer.observe(element.current!);
    return () => observer.disconnect();
  }, [element]);
  return size;
}
