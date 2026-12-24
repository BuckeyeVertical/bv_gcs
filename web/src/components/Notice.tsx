import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { clock } from '../lib/format';
import { isLive, useGcsStore } from '../store/useGcsStore';

const ALARM = 'bg-scarlet text-white';
const WAITING = 'bg-attention text-black';

/** The one thing the operator has to know right now, across the top of the video. Most of the time there isn't one. */
export function Notice() {
  const { connected, state, heardAt } = useGcsStore();
  const live = useGcsStore(isLive);
  if (state === null) return null;

  const { mission_state: mission, map, drone, now } = state;
  if (mission === 'aborted') {
    return drone.pilot_in_control
      ? <Strip>The safety pilot has the drone. The mission has stopped.</Strip>
      : <Strip>The mission has stopped. If the drone was in the air, it's holding where it was.</Strip>;
  }
  if (mission === 'landed') {
    return connected ? null : <Strip>The mission is over. {map ? `The map is at ${map}` : "The map wasn't finished."}</Strip>;
  }
  if (!connected) {
    return (
      <Strip className={ALARM}>
        Nothing from the mission for <Since time={heardAt} />. What you see is from before that.
      </Strip>
    );
  }
  if (!live) {
    return (
      <Strip className={ALARM}>
        Nothing from the drone for {clock(now - drone.last_heard)}. Its readings are from before that.
      </Strip>
    );
  }
  if (mission === 'wait') {
    return (
      <Strip className={WAITING}>
        The scan is done. The drone is holding until you deliver to a target or return home.
      </Strip>
    );
  }
  return null;
}

function Strip({ className = 'bg-raised', children }: { className?: string; children: React.ReactNode }) {
  return (
    <p role="alert" className={clsx('absolute inset-x-0 top-0 break-words px-5 py-2.5 text-base font-semibold', className)}>
      {children}
    </p>
  );
}

/** How long it's been since a time, counting up. */
function Since({ time }: { time: number }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return clock((now - time) / 1000);
}
