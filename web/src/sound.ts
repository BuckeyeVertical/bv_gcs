import { useGcsStore } from './store/useGcsStore';

const REMIND_MS = 10_000;
const NOTES_HZ = [784, 1175];
const NOTE_S = 0.15;
const FADE_S = 0.4;
const VOLUME = 0.5;

const audio = new AudioContext();

/** Chimes for each new target, and every 10 seconds while the drone holds for the operator. */
export function startChimes() {
  audio.onstatechange = () => useGcsStore.setState({ silenced: audio.state !== 'running' });
  for (const input of ['pointerdown', 'click', 'keydown']) addEventListener(input, () => void audio.resume());

  const known = new Set<string>();
  let lastChime = 0;
  useGcsStore.subscribe(({ connected, state }) => {
    if (!connected || !state) return;
    const isNew = state.targets.some((target) => !known.has(target.id));
    state.targets.forEach((target) => known.add(target.id));
    if (isNew || (state.mission_state === 'wait' && Date.now() - lastChime > REMIND_MS)) {
      lastChime = Date.now();
      chime();
    }
  });
}

/** Plays two rising notes. They're made here so there's no sound file to load. */
function chime() {
  if (audio.state !== 'running') return;
  NOTES_HZ.forEach((frequency, i) => {
    const start = audio.currentTime + i * NOTE_S;
    const volume = new GainNode(audio, { gain: 0 });
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(VOLUME, start + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.001, start + FADE_S);
    const note = new OscillatorNode(audio, { frequency, type: 'triangle' });
    note.connect(volume).connect(audio.destination);
    note.start(start);
    note.stop(start + FADE_S);
  });
}
