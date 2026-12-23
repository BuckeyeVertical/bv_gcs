import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { playVideo } from '../net/video';
import { useGcsStore } from '../store/useGcsStore';

/**
 * The live picture, for checking that the camera works, points the right way and is exposed well.
 *
 * It doesn't mark detections. They're found some time after the frame they came from, while the drone keeps
 * moving, so a box here would be in the wrong place. The operator judges them by their crop instead.
 */
export function VideoPanel() {
  const on = useGcsStore((s) => s.videoOn);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!on) return;
    const stopping = new AbortController();
    void playVideo(canvas.current!, stopping.signal, setLive);
    return () => {
      stopping.abort();
      setLive(false);
    };
  }, [on]);

  return (
    <div className="relative flex h-full w-full items-center justify-center
                    border border-bg-border bg-black/40">
      <canvas ref={canvas} className={clsx('h-full w-full object-contain', !live && 'opacity-30')} />
      {/* Big and on its own dark backing, so it can be read from across the tent over any picture. */}
      {!live && (
        <div className="absolute rounded bg-black/75 px-5 py-3 font-mono text-2xl
                        font-bold uppercase tracking-[0.15em] text-white
                        shadow-lg ring-1 ring-white/25">
          {on ? 'No picture' : 'Stream off'}
        </div>
      )}
    </div>
  );
}
