import clsx from 'clsx';
import { clock } from '../lib/format';
import { distance, metersLeft } from '../lib/geo';
import type { ServerState } from '../net/types';
import { isLive, useGcsStore } from '../store/useGcsStore';

const PHASES = [
  { name: 'Take off', states: ['takeoff'] },
  { name: 'Laps', states: ['lap'] },
  { name: 'Scan', states: ['scan', 'wait', 'localize'] },
  { name: 'Deliver', states: ['deliver'] },
  { name: 'Home', states: ['return', 'landed'] },
];

/** The mission from start to finish, with where it's got to and how much of that is left. */
export function Phases() {
  const { connected, state } = useGcsStore();
  const live = useGcsStore(isLive);
  const now = PHASES.findIndex(({ states }) => states.includes(state?.mission_state ?? ''));

  return (
    <ol className={clsx('grid flex-1 grid-cols-5 gap-1 narrow:basis-full', !live && 'opacity-40')}>
      {PHASES.map(({ name }, i) => {
        const done = name === 'Deliver' ? state?.delivered : i < now;
        const detail = i === now ? progress(state!, connected) : name === 'Deliver' && done ? 'Done' : '';
        return (
          <li key={name} className={clsx('border-t-[3px] pt-2',
            i === now ? 'border-white' : done ? 'border-ink-faint text-ink-soft' : 'border-line text-ink-faint')}>
            <span className={clsx('block text-[15px] leading-5', i === now && 'font-semibold')}>{name}</span>
            <span className="block text-[13px] leading-4 text-ink-soft">{detail}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** How much is left of what the mission is doing. */
function progress(state: ServerState, connected: boolean): string {
  const { mission_state, path_progress: path, laps, drone, home, drop_point, map } = state;
  const timeLeft = path?.phase === mission_state ? `${clock(metersLeft(drone, path!) / path!.speed)} left` : '';
  switch (mission_state) {
    case 'lap':
      return laps ? `${Math.min(laps.done + 1, laps.total)} of ${laps.total}, ${timeLeft}` : timeLeft;
    case 'scan':
      return timeLeft;
    case 'wait':
      return 'Waiting for you';
    case 'localize':
      return 'Looking again';
    case 'deliver':
      return drop_point ? `${distance(drone, drop_point).toFixed(0)} m to go` : '';
    case 'return':
      return `${distance(drone, home).toFixed(0)} m to go`;
    case 'landed':
      return connected && !map ? 'Landed, building the map' : 'Landed';
    default:
      return '';
  }
}
