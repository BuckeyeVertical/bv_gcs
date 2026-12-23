import { useState } from 'react';
import type { Question } from '../net/types';

/**
 * The picture of the target, which is what the operator judges it by.
 *
 * It's fetched separately from the state, so it says when it's loading or has failed: an empty panel would look
 * like nothing was found.
 */
export function DetectionImage({ question }: { question: Question }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden border border-bg-border bg-black/40">
      {status === 'loading' && (
        <div className="absolute font-mono text-[10px] uppercase tracking-[0.2em] text-ink-dim">
          Loading picture…
        </div>
      )}
      {status === 'error' && (
        <div className="absolute text-center space-y-3">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-accent-red">
            Picture failed to load
          </div>
          <button
            className="font-mono text-[10px] uppercase tracking-wider text-accent-blue underline"
            onClick={() => {
              setStatus('loading');
              setAttempt(attempt + 1);
            }}
          >
            Retry
          </button>
        </div>
      )}
      <img
        src={`/crop/${question.id}.jpg?attempt=${attempt}`}
        alt={`The ${question.label} that was found`}
        onLoad={() => setStatus('ready')}
        onError={() => setStatus('error')}
        className={
          'max-h-full max-w-full object-contain transition-opacity duration-150 ' +
          (status === 'ready' ? 'opacity-100' : 'opacity-0')
        }
      />
    </div>
  );
}
