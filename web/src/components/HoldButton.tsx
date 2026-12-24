import { useState } from 'react';
import clsx from 'clsx';

const HOLD_MS = 1000;
const EMPTY_MS = 120;

interface Props {
  label: string;
  disabled: boolean;
  onHeld: () => void;
  className: string;
  /** The color that fills the button while it's held. */
  fill: string;
}

/** A button for sending the drone somewhere. It has to be held until it fills up, so a stray click does nothing. */
export function HoldButton({ label, disabled, onHeld, className, fill }: Props) {
  const [held, setHeld] = useState(false);
  if (disabled && held) setHeld(false);

  const letGo = () => setHeld(false);

  function filled() {
    if (!held) return;
    letGo();
    onHeld();
  }

  return (
    <button
      disabled={disabled}
      onPointerDown={(event) => setHeld(event.button === 0)}
      onPointerUp={letGo}
      onPointerLeave={letGo}
      onPointerCancel={letGo}
      onKeyDown={(event) => !event.repeat && setHeld(event.key === ' ' || event.key === 'Enter')}
      onKeyUp={letGo}
      onBlur={letGo}
      onContextMenu={(event) => event.preventDefault()}
      className={clsx('relative h-[52px] touch-none select-none overflow-hidden rounded-sm px-4 text-left', className,
        disabled && 'opacity-40')}
    >
      <span
        onTransitionEnd={filled}
        style={{ transitionDuration: `${held ? HOLD_MS : EMPTY_MS}ms` }}
        className={clsx('absolute inset-0 origin-left transition-transform ease-linear', fill,
          held ? 'scale-x-100' : 'scale-x-0')}
      />
      <span className="relative block text-[15px] font-semibold leading-5">{label}</span>
      {!disabled && <span className="relative block text-xs leading-4 opacity-70">Hold for 1 second</span>}
    </button>
  );
}
