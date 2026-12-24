import { useState } from 'react';
import { percent } from '../lib/format';
import { answer } from '../net/client';
import type { Target } from '../net/types';
import { useGcsStore } from '../store/useGcsStore';
import { TargetPicture } from './TargetPicture';

const NONE: Target[] = [];

/** A button that opens the targets the operator has rejected, latest first, so they can take one back. */
export function Rejected() {
  const connected = useGcsStore((s) => s.connected);
  const rejected = useGcsStore((s) => s.state?.rejected ?? NONE);
  const [open, setOpen] = useState(false);

  /** Puts a target back with the ones waiting for an answer, in front of them. */
  function takeBack(target: Target) {
    answer(target.id, null);
    useGcsStore.setState({ front: target.id });
    setOpen(false);
  }

  if (rejected.length === 0) return null;
  return (
    <section
      aria-label="Rejected targets"
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
      className="pointer-events-none absolute inset-x-3 bottom-3 top-14 flex flex-col items-end justify-end gap-2"
    >
      {open && (
        <ul className="pointer-events-auto flex min-h-0 flex-wrap gap-2 overflow-y-auto rounded bg-black/75 p-2">
          {rejected.toReversed().map((target) => (
            <li key={target.id} className="w-60 shrink-0 overflow-hidden rounded-sm bg-raised">
              <TargetPicture target={target} />
              <div className="flex items-center gap-2.5 p-2 pl-3">
                <span className="font-semibold first-letter:uppercase">{target.label}</span>
                <span className="text-ink-soft">{percent(target.confidence)} sure</span>
                <button
                  disabled={!connected}
                  onClick={() => takeBack(target)}
                  className="ml-auto h-9 rounded-sm bg-white/10 px-4 font-semibold hover:bg-white/20 disabled:opacity-40"
                >
                  Undo
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <button
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="pointer-events-auto h-8 shrink-0 rounded-sm bg-black/60 px-3 text-[13px] font-semibold hover:bg-black"
      >
        {open ? 'Close' : `${rejected.length} rejected`}
      </button>
    </section>
  );
}
