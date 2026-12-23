import { useEffect, useState } from 'react';
import { answer } from '../net/client';
import { Button } from './ui/Button';

/** How long a new question ignores presses, so a double click on the last one can't answer it too. */
const SETTLE_MS = 700;

export function DecisionButtons({ questionId }: { questionId: string }) {
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(true), SETTLE_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!settled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (event.key.toLowerCase() === 'a') answer(questionId, true);
      if (event.key.toLowerCase() === 'r') answer(questionId, false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [questionId, settled]);

  return (
    <div className="flex gap-2">
      <Button variant="approve" className="flex-1" disabled={!settled} onClick={() => answer(questionId, true)}>
        Approve <span className="font-mono text-ink-dim">[A]</span>
      </Button>
      <Button variant="reject" className="flex-1" disabled={!settled} onClick={() => answer(questionId, false)}>
        Reject <span className="font-mono text-ink-dim">[R]</span>
      </Button>
    </div>
  );
}
