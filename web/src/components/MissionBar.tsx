import { press } from '../net/client';
import { useGcsStore } from '../store/useGcsStore';
import { HoldButton } from './HoldButton';
import { Phases } from './Phases';

/** What the drone is doing, with the two things the operator can tell it at any time. */
export function MissionBar() {
  const { connected, state } = useGcsStore();
  const mission = state?.mission_state;
  const pressed = (button: string) => state?.pressed.includes(button) ?? false;

  const flying = connected && mission !== undefined && mission !== 'landed' && mission !== 'aborted';
  const goingHome = mission === 'return' || (flying && pressed('return_home'));
  const beforeScan = mission === undefined || mission === 'takeoff' || mission === 'lap';

  return (
    <footer className="flex gap-3 border-t border-line bg-panel p-3 narrow:flex-wrap narrow:justify-end">
      <Phases />
      {beforeScan && (
        <HoldButton
          label={pressed('end_laps') ? 'Ending laps' : 'Move on to scan'}
          disabled={!connected || mission !== 'lap' || pressed('end_laps')}
          onHeld={() => press('end_laps')}
          className="w-40 bg-raised"
          fill="bg-white/20"
        />
      )}
      <HoldButton
        label={goingHome ? 'Returning home' : 'Return home'}
        disabled={!flying || goingHome}
        onHeld={() => press('return_home')}
        className="w-40 bg-scarlet"
        fill="bg-black/40"
      />
    </footer>
  );
}
