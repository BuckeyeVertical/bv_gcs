import { useGcsStore } from '../store/useGcsStore';
import { Button } from './ui/Button';

/** Starts and stops the video. It's off until asked for, because it takes up the radio when the drone flies itself. */
export function StreamToggle() {
  const on = useGcsStore((s) => s.videoOn);

  return (
    <section className="border border-bg-border bg-bg-panel p-4 space-y-2">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-dim">
        Debug stream
      </div>
      <Button variant={on ? 'reject' : 'ghost'} className="w-full"
              onClick={() => useGcsStore.setState({ videoOn: !on })}>
        {on ? 'Stop stream' : 'Start stream'}
      </Button>
    </section>
  );
}
