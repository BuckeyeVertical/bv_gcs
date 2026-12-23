import { ConnectionStatus } from './components/ConnectionStatus';
import { ConfirmationPanel } from './components/ConfirmationPanel';
import { MissionStatePanel } from './components/MissionStatePanel';
import { PathProgressPanel } from './components/PathProgressPanel';
import { EndLapsButton } from './components/EndLapsButton';
import { ReturnHomeSlider } from './components/ReturnHomeSlider';
import { PendingDetectionPanel } from './components/PendingDetectionPanel';
import { DetectionImage } from './components/DetectionImage';
import { VideoPanel } from './components/VideoPanel';
import { StreamToggle } from './components/StreamToggle';
import { useGcsStore } from './store/useGcsStore';

export default function App() {
  // Only while connected: the mission may have moved on from a question that was on the page when the link dropped.
  const question = useGcsStore((s) => (s.connected ? s.state!.question : null));

  return (
    <div
      className={
        'grid h-full grid-rows-[72px_1fr] bg-bg-base ' +
        (question ? 'grid-cols-[260px_1fr_360px]' : 'grid-cols-[260px_1fr]')
      }
    >
      <header className={
        'relative row-start-1 flex items-center justify-center border-b ' +
        'border-bg-border bg-black px-2 ' +
        (question ? 'col-span-3' : 'col-span-2')
      }>
        <img
          src="/ohio-state-logo.png"
          alt="The Ohio State University"
          className="absolute left-2 h-12 w-auto object-contain"
        />
        <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-ink-primary">
          Buckeye Vertical
        </span>
        <img
          src="/getsitelogo.jpg"
          alt="Buckeye Vertical at The Ohio State University"
          className="absolute right-2 h-16 w-auto object-contain"
        />
      </header>

      <aside className="col-start-1 row-start-2 space-y-3 overflow-y-auto
                        border-r border-bg-border p-3">
        <ConnectionStatus />
        <MissionStatePanel />
        <PathProgressPanel />
        <EndLapsButton />
        <ReturnHomeSlider />
        <ConfirmationPanel />
        <StreamToggle />
      </aside>

      <main className="col-start-2 row-start-2 min-h-0 p-3">
        <VideoPanel />
      </main>

      {question && (
        <aside key={question.id} className="col-start-3 row-start-2 flex min-h-0 flex-col gap-3
                          overflow-y-auto border-l border-bg-border p-3">
          <div className="min-h-0 flex-1">
            <DetectionImage question={question} />
          </div>
          <PendingDetectionPanel question={question} />
        </aside>
      )}
    </div>
  );
}
