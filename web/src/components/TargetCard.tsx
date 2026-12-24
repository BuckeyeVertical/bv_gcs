import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { clock, percent } from '../lib/format';
import type { Target } from '../net/types';
import { HoldButton } from './HoldButton';
import { TargetPicture } from './TargetPicture';

/** How long a card that's just come to the front can't be rejected, so a double click can't reject two. */
const SETTLE_MS = 700;

interface Props {
  target: Target;
  /** How many are waiting, with this one. */
  waiting: number;
  inFront: boolean;
  connected: boolean;
  /** How long until the mission takes no answer as a yes, or null if it waits for one. */
  secondsLeft: number | null;
  onDecide: (approved: boolean) => void;
  onBringForward: () => void;
  style: React.CSSProperties;
}

export function TargetCard({
  target, waiting, inFront, connected, secondsLeft, onDecide, onBringForward, style,
}: Props) {
  const settled = useSettled(inFront);

  return (
    <article
      style={style}
      className={clsx(
        'col-start-1 row-start-1 origin-top overflow-hidden rounded border border-line',
        'shadow-[0_-6px_16px_rgb(0_0_0/0.45)] transition-[transform,opacity,background-color] duration-200 ease-out',
        inFront ? 'bg-raised' : 'bg-panel hover:bg-raised',
      )}
    >
      <button
        disabled={inFront}
        onClick={onBringForward}
        className="flex h-10 w-full items-center gap-2.5 px-3 text-left"
      >
        <span className="text-[15px] font-semibold first-letter:uppercase">{target.label}</span>
        <span className="text-ink-soft">{percent(target.confidence)} sure</span>
        <span className="text-ink-soft">seen {target.hits}×</span>
        {inFront && waiting > 1 && <span className="ml-auto text-ink-soft">{waiting} waiting</span>}
      </button>
      <TargetPicture target={target} />
      {secondsLeft !== null && (
        <p className="px-3 pt-2 text-ink-soft">
          Delivers by itself in <span className="font-semibold text-attention">{clock(secondsLeft)}</span>
        </p>
      )}
      <div className="grid grid-cols-2 gap-2 p-3">
        <button
          disabled={!connected || !settled}
          onClick={() => onDecide(false)}
          className="rounded-sm bg-white/10 px-4 text-left text-[15px] font-semibold hover:bg-white/15
                     disabled:opacity-40"
        >
          Reject
        </button>
        <HoldButton
          label="Deliver here"
          disabled={!connected || !inFront}
          onHeld={() => onDecide(true)}
          className="bg-white text-black"
          fill="bg-black/25"
        />
      </div>
    </article>
  );
}

/** Whether a card has been in front long enough for the operator to have seen that it's a new one. */
function useSettled(inFront: boolean): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!inFront) return;
    const timer = setTimeout(() => setSettled(true), SETTLE_MS);
    return () => {
      clearTimeout(timer);
      setSettled(false);
    };
  }, [inFront]);
  return settled;
}
