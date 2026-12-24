import { useState } from 'react';
import clsx from 'clsx';
import type { Target } from '../net/types';

const RETRY_MS = 1000;
const ZOOM = 2.5;

/**
 * The picture of the target, which is what the operator judges it by. Pointing at it zooms in on that spot.
 *
 * The target is always in the middle of it, so a card that's wider than the picture only cuts off ground.
 */
export function TargetPicture({ target }: { target: Target }) {
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [spot, setSpot] = useState<string | null>(null);

  function tryAgain() {
    setLoaded(false);
    setTimeout(() => setAttempt(attempt + 1), RETRY_MS);
  }

  function zoomIn(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    setSpot(`${((event.clientX - box.left) / box.width) * 100}% ${((event.clientY - box.top) / box.height) * 100}%`);
  }

  return (
    <div
      onPointerMove={zoomIn}
      onPointerLeave={() => setSpot(null)}
      className="relative flex aspect-[3/2] max-h-[calc(var(--stage-height)*0.4)] w-full cursor-zoom-in items-center
                 justify-center overflow-hidden bg-black narrow:max-h-[18vh]"
    >
      {!loaded && <p className="absolute text-ink-soft">Loading the picture</p>}
      <img
        src={`${target.picture}&attempt=${attempt}`}
        alt={`The ${target.label} that was found`}
        onLoad={() => setLoaded(true)}
        onError={tryAgain}
        style={{ transformOrigin: spot ?? 'center', transform: spot ? `scale(${ZOOM})` : 'none' }}
        className={clsx('h-full w-full object-cover transition-transform', spot ? 'delay-150' : '',
          !loaded && 'invisible')}
      />
    </div>
  );
}
