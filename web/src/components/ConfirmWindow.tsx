import clsx from 'clsx';
import { isLive, useGcsStore } from '../store/useGcsStore';

/**
 * How close the detector is to confirming a new target: a square for each of the last frames, filled if it saw one.
 * It's there while the detector is looking, right where the target's card will appear.
 */
export function ConfirmWindow() {
  const live = useGcsStore(isLive);
  const confirming = useGcsStore((s) => s.state?.confirm_window);

  if (!confirming) return null;
  return (
    <ul
      className={clsx(
        'grid auto-rows-[28px] grid-cols-[auto_auto_1fr] items-center gap-x-3 px-3 py-1.5',
        'border-t border-line narrow:border-t-0', !live && 'opacity-40',
      )}
    >
      {Object.entries(confirming.seen).map(([label, seen]) => (
        <li key={label} className="contents">
          <span className="font-semibold">New {label}</span>
          <span className="flex gap-1">
            {seen.map((hit, i) => <span key={i} className={clsx('h-2.5 w-2.5', hit ? 'bg-ink' : 'bg-line')} />)}
          </span>
          <span className="text-right text-ink-soft">{seen.filter(Boolean).length} of {confirming.required} to confirm</span>
        </li>
      ))}
    </ul>
  );
}
