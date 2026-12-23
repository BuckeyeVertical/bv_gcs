import { press } from '../net/client';
import { useGcsStore } from '../store/useGcsStore';
import { Button } from './ui/Button';

export function EndLapsButton() {
  const connected = useGcsStore((s) => s.connected);
  const inLaps = useGcsStore((s) => s.state?.mission_state === 'lap');
  const pressed = useGcsStore((s) => s.state?.pressed.includes('end_laps') ?? false);

  return (
    <section className="space-y-3 border border-bg-border bg-bg-panel p-4">
      <Button className="w-full" onClick={() => press('end_laps')}
        disabled={!connected || !inLaps || pressed}>
        {inLaps && pressed ? 'Ending laps…' : 'End Laps → Scan'}
      </Button>
      <p className="font-mono text-[10px] text-ink-muted">Stops the laps where the drone is and starts the scan.</p>
    </section>
  );
}
