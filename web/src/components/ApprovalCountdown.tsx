import clsx from 'clsx';

function formatRemaining(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * How long the operator has left to answer.
 *
 * The mission delivers if nobody answers, so an operator who takes silence for the safe choice would be wrong,
 * and the label says so.
 */
export function ApprovalCountdown({ secondsLeft, timeout }: { secondsLeft: number; timeout: number }) {
  const fraction = secondsLeft / timeout;
  const urgent = fraction < 0.15;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-dim">
          Auto-deploys in
        </span>
        <span className={clsx('font-mono text-sm tabular-nums', urgent ? 'text-accent-red' : 'text-ink-primary')}>
          {formatRemaining(secondsLeft)}
        </span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-sm bg-bg-border">
        <div
          className={clsx('h-full transition-[width] duration-1000 ease-linear',
            urgent ? 'bg-accent-red' : fraction < 0.4 ? 'bg-accent-amber' : 'bg-accent-blue')}
          style={{ width: `${fraction * 100}%` }}
        />
      </div>
      <div className="font-mono text-[10px] text-ink-dim">
        No response = deploy, not skip.
      </div>
    </div>
  );
}
