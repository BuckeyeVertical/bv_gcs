import type { Question } from '../net/types';
import { useGcsStore } from '../store/useGcsStore';
import { bearingDeg, haversineMeters } from '../lib/geo';
import { ApprovalCountdown } from './ApprovalCountdown';
import { DecisionButtons } from './DecisionButtons';

/**
 * What was found and where, under its picture, with the buttons to approve or reject it. The picture is what the
 * operator judges by. The position is only there to spot one that's somewhere absurd.
 */
export function PendingDetectionPanel({ question }: { question: Question }) {
  const drone = useGcsStore((s) => s.state!.drone);
  const { lat, lon, alt } = question.position;

  return (
    <section className="flex flex-col gap-4 border border-accent-amber/60 bg-bg-panel p-4">
      <div className="min-w-0 space-y-3">
        <div className="flex items-baseline gap-3">
          <span className="text-2xl font-bold uppercase tracking-wider text-ink-primary">
            {question.label}
          </span>
          <span className="font-mono text-xs text-accent-amber">
            {(question.confidence * 100).toFixed(0)}%
          </span>
        </div>

        <div className="grid grid-cols-3 gap-x-4 gap-y-2 font-mono text-xs">
          <Field label="Lat" value={lat.toFixed(6)} />
          <Field label="Lon" value={lon.toFixed(6)} />
          <Field label="Alt" value={`${alt.toFixed(1)} m`} />
          <Field label="Dist" value={`${haversineMeters(drone.lat, drone.lon, lat, lon).toFixed(1)} m`} />
          <Field label="Bearing" value={`${bearingDeg(drone.lat, drone.lon, lat, lon).toFixed(0)}°`} />
          <Field label="Seen" value={`${question.hits}×`} />
        </div>
      </div>

      <div className="w-full space-y-3">
        {question.seconds_left !== null && (
          <ApprovalCountdown secondsLeft={question.seconds_left} timeout={question.timeout} />
        )}
        <DecisionButtons questionId={question.id} />
      </div>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase text-ink-dim">{label}</div>
      <div className="text-ink-primary">{value}</div>
    </div>
  );
}
