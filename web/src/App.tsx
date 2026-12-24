import { ConfirmWindow } from './components/ConfirmWindow';
import { MissionBar } from './components/MissionBar';
import { RouteMap } from './components/RouteMap';
import { TargetStack } from './components/TargetStack';
import { TopBar } from './components/TopBar';
import { VideoPanel } from './components/VideoPanel';

export default function App() {
  return (
    <div className="grid h-full grid-rows-[60px_minmax(0,1fr)_auto]">
      <TopBar />
      <main className="stage">
        <VideoPanel />
        <aside className="flex min-h-0 flex-col overflow-y-auto border-l border-line narrow:flex-row narrow:border-l-0">
          <RouteMap />
          <div className="narrow:w-[340px] narrow:empty:hidden">
            <ConfirmWindow />
            <TargetStack />
          </div>
        </aside>
      </main>
      <MissionBar />
    </div>
  );
}
