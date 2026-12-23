import { useEffect, useRef, useState } from 'react';
import { press } from '../net/client';
import { useGcsStore } from '../store/useGcsStore';

const KNOB_PX = 40;
const COMPLETE_AT = 0.94;
/** How long the knob stays at the end waiting for the server to say it's pressed, before springing back. */
const CONFIRM_MS = 2000;

export function ReturnHomeSlider() {
  const connected = useGcsStore((s) => s.connected);
  const returning = useGcsStore((s) => s.state !== null
    && (s.state.mission_state === 'return' || s.state.pressed.includes('return_home')));
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragged, setDragged] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!sent) return;
    const timer = setTimeout(() => setSent(false), CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [sent]);

  const disabled = !connected || returning || sent;
  const progress = returning || sent ? 1 : dragged;

  function positionOf(event: React.PointerEvent) {
    const rect = trackRef.current!.getBoundingClientRect();
    return Math.max(0, Math.min(1, (event.clientX - rect.left - KNOB_PX / 2) / (rect.width - KNOB_PX)));
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const rect = trackRef.current!.getBoundingClientRect();
    // A tap near the far end must not send the drone home: the drag has to begin on the knob.
    if (disabled || event.clientX > rect.left + KNOB_PX + 10) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (dragging) setDragged(positionOf(event));
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (dragging && positionOf(event) >= COMPLETE_AT) {
      press('return_home');
      setSent(true);
    }
    letGo();
  }

  function letGo() {
    setDragging(false);
    setDragged(0);
  }

  return (
    <section className="space-y-3 border border-accent-red/40 bg-bg-panel p-4">
      <header className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-red">
        Return to home
      </header>
      <div
        ref={trackRef}
        role="slider"
        aria-label="Slide all the way to send the drone home"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        className={
          'relative h-11 overflow-hidden border border-accent-red/60 bg-bg-base ' +
          (disabled ? 'cursor-not-allowed opacity-60' : 'cursor-grab touch-none select-none')
        }
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={letGo}
      >
        <div
          className="absolute inset-y-0 left-0 bg-accent-red/25"
          style={{ width: `calc(${progress * 100}% + ${KNOB_PX * (1 - progress)}px)` }}
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-11 font-mono text-[10px] font-bold uppercase tracking-wider text-ink-primary">
          {!connected ? 'Link unavailable' : returning ? 'Returning home' : sent ? 'Sending…' : 'Slide home →'}
        </div>
        <div
          className="pointer-events-none absolute inset-y-0 flex w-10 items-center justify-center bg-accent-red text-lg font-bold text-white"
          style={{ left: `calc(${progress * 100}% - ${progress * KNOB_PX}px)` }}
        >
          {returning ? '✓' : '›'}
        </div>
      </div>
    </section>
  );
}
