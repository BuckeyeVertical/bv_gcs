import clsx from 'clsx';
import { clock, feet, percent } from '../lib/format';
import { isLive, useGcsStore } from '../store/useGcsStore';

const LOW_BATTERY = 0.3;

export function TopBar() {
  const state = useGcsStore((s) => s.state);
  const live = useGcsStore(isLive);
  const silenced = useGcsStore((s) => s.silenced);

  return (
    <header className="flex items-center justify-between gap-8 border-b border-line bg-panel px-5 narrow:gap-3 narrow:px-3">
      <img src="/logo.png" alt="Buckeye Vertical at The Ohio State University" className="h-10 narrow:w-[60px] narrow:object-cover narrow:object-left" />
      {silenced && <p className="ml-auto text-[13px] text-ink-soft">Click anywhere to turn on sound</p>}
      {state && (
        <dl className={clsx('flex gap-7 narrow:gap-4', !live && 'opacity-40')}>
          {state.took_off && <Reading label="Since takeoff" value={clock(state.now - state.took_off)} longest="00:00" />}
          <Reading label="Altitude" value={`${feet(state.drone.alt)} ft`} longest="000 ft" />
          <Reading label="Speed" value={`${state.drone.speed.toFixed(0)} m/s`} longest="00 m/s" />
          <Reading label="Battery" value={percent(state.drone.battery)} longest="000%"
            low={state.drone.battery < LOW_BATTERY} />
        </dl>
      )}
    </header>
  );
}

interface ReadingProps {
  label: string;
  value: string;
  /** Its longest value, which it always leaves room for, so the others stay put as it changes. */
  longest: string;
  low?: boolean;
}

function Reading({ label, value, longest, low = false }: ReadingProps) {
  return (
    <div className="flex items-baseline gap-2.5 narrow:flex-col narrow:gap-0">
      <dt className="whitespace-nowrap text-[13px] text-ink-soft">{label}</dt>
      <dd className={clsx('grid whitespace-nowrap text-xl font-semibold narrow:text-base', low && 'text-attention')}>
        <span className="col-start-1 row-start-1">{value}</span>
        <span aria-hidden className="invisible col-start-1 row-start-1">{longest}</span>
      </dd>
    </div>
  );
}
