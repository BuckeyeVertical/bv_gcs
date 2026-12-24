import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { playVideo } from '../net/video';
import { useGcsStore } from '../store/useGcsStore';
import { Notice } from './Notice';
import { Rejected } from './Rejected';
import { Speeds } from './Speeds';

/**
 * The live picture.
 *
 * It doesn't mark detections. They're found some time after the frame they came from, while the drone keeps
 * moving, so a box here would be in the wrong place. The operator judges them by their own pictures instead.
 */
export function VideoPanel() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const mission = useGcsStore((s) => s.state?.mission_state);
  const cameraOff = mission === 'return' || mission === 'landed';

  useEffect(() => {
    const stopping = new AbortController();
    void playVideo(canvas.current!, stopping.signal, setLive);
    return () => stopping.abort();
  }, []);

  return (
    <section className="relative min-h-0 bg-black narrow:h-[min(36vh,56.25vw)]">
      <canvas ref={canvas} className={clsx('h-full w-full object-contain', !live && 'invisible')} />
      {!live && <Standby cameraOff={cameraOff} />}
      <Notice />
      {!cameraOff && <Speeds />}
      <Rejected />
    </section>
  );
}

/** What's in the video's place while there isn't any, saying why. */
function Standby({ cameraOff }: { cameraOff: boolean }) {
  const { connected, state } = useGcsStore();

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#080606]">
      <img src="/getsitelogo.jpg" alt="" className="h-[46%] max-h-80" />
      <p className="mt-2 text-base text-ink-soft">
        {state === null ? 'Connecting to the mission'
          : cameraOff ? 'The camera is off'
          : connected ? 'No picture from the camera'
          : 'No video'}
      </p>
    </div>
  );
}
