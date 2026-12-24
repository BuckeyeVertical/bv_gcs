import { rate } from '../lib/format';
import { perSecond } from '../lib/rate';
import { useGcsStore } from '../store/useGcsStore';

/** How fast the video is reaching the mission, and how many of its frames the detector is getting through. */
export function Speeds() {
  const recent = useGcsStore((s) => s.recent);
  const video = perSecond(recent, (state) => state.camera.frames);
  const bytes = perSecond(recent, (state) => state.camera.bytes);
  const detector = perSecond(recent, (state) => state.confirm_window?.checked);

  if (video === null) return null;
  return (
    <p className="absolute bottom-3 left-3 flex h-8 items-center gap-4 rounded-sm bg-black/60 px-3 text-[13px]">
      <span>Video {rate(video)} fps{bytes !== null && `, ${rate((bytes * 8) / 1e6)} Mbit/s`}</span>
      {detector !== null && <span>Detector {rate(detector)} fps</span>}
    </p>
  );
}
