import { answer } from '../net/client';
import type { Target } from '../net/types';
import { stacked, useGcsStore } from '../store/useGcsStore';
import { TargetCard } from './TargetCard';

/** How much of each card behind the front one shows, which is its title. */
const PEEK_PX = 36;
const MOST_BEHIND = 2;
const NONE: Target[] = [];

/**
 * The targets waiting for an answer, as a stack of cards.
 *
 * There's one payload, so the operator can bring any of them to the front and compare before choosing. A new one
 * always goes behind, never under the finger that's about to answer about the one in front.
 */
export function TargetStack() {
  const connected = useGcsStore((s) => s.connected);
  const targets = useGcsStore((s) => s.state?.targets ?? NONE);
  const secondsLeft = useGcsStore((s) => s.state?.seconds_to_answer ?? null);
  const stack = stacked(targets, useGcsStore((s) => s.front));

  const bringForward = (target?: Target) => useGcsStore.setState({ front: target?.id ?? null });

  function decide(target: Target, approved: boolean) {
    answer(target.id, approved);
    bringForward(stack[1]);
  }

  if (stack.length === 0) return null;
  return (
    <section
      aria-label="Targets waiting for an answer"
      className="grid px-3 pb-3 transition-[padding] duration-200"
      style={{ paddingTop: 12 + Math.min(stack.length - 1, MOST_BEHIND) * PEEK_PX }}
    >
      {targets.map((target) => {
        const depth = stack.indexOf(target);
        return (
          <TargetCard
            key={target.id}
            target={target}
            waiting={stack.length}
            inFront={depth === 0}
            connected={connected}
            secondsLeft={secondsLeft}
            onDecide={(approved) => decide(target, approved)}
            onBringForward={() => bringForward(target)}
            style={{
              zIndex: stack.length - depth,
              opacity: depth > MOST_BEHIND ? 0 : 1,
              transform: `translateY(${-Math.min(depth, MOST_BEHIND) * PEEK_PX}px) scale(${1 - 0.04 * depth})`,
            }}
          />
        );
      })}
    </section>
  );
}
