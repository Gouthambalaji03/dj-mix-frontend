import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDJStore } from '../store/useDJStore';
import { useMixQueue } from '../hooks/useMixQueue';
import { QueueItem } from './QueueItem';

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function MixQueue({ locked = false }: { locked?: boolean }) {
  const queue = useDJStore((s) => s.queue);
  const mixPlan = useDJStore((s) => s.mixPlan);
  const currentTrackIndex = useDJStore((s) => s.currentTrackIndex);
  const { removeFromQueue, clearQueue, generateMix, isGenerating } = useMixQueue();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const totalDuration = queue.reduce((acc, t) => acc + t.duration, 0);

  const orderedForPlan = mixPlan
    ? (mixPlan.orderedTrackIds
        .map((id) => queue.find((t) => t.id === id))
        .filter(Boolean) as typeof queue)
    : queue;

  const displayQueue = locked ? orderedForPlan : queue;

  const handleGenerate = async () => {
    setError(null);
    try {
      await generateMix();
      navigate('/studio');
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const readyToMix = queue.length >= 2 && !isGenerating;

  return (
    <aside className="flex flex-col h-full bg-ink border border-rule">
      {/* Header band */}
      <div className="border-b border-rule">
        <div className="px-4 pt-3 pb-2 flex items-baseline justify-between">
          <div>
            <div className="label">THE.SET</div>
            <h2 className="font-display text-[22px] leading-none text-bone tracking-tight">
              {locked ? 'NOW.PLAYING' : 'QUEUE'}
            </h2>
          </div>
          {!locked && queue.length > 0 && (
            <button
              onClick={clearQueue}
              className="font-mono text-[10px] tracking-widest uppercase text-bone-mute hover:text-rust transition"
            >
              ↯ clear
            </button>
          )}
        </div>
        <div className="px-4 pb-3 flex items-baseline gap-3 font-mono text-[10px] tracking-widest uppercase text-bone-mute">
          <span>
            <span className="text-bone">{String(queue.length).padStart(2, '0')}</span> TRK
          </span>
          <span className="text-rule-2">//</span>
          <span>
            <span className="text-bone tabular-nums">{formatDuration(totalDuration)}</span> RUN
          </span>
          <span className="text-rule-2">//</span>
          <span>
            {readyToMix ? (
              <span className="text-cool">● READY</span>
            ) : queue.length < 2 ? (
              <span>NEED ≥ 02</span>
            ) : (
              <span className="text-flash animate-blink">● QUEUED</span>
            )}
          </span>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 min-h-0">
        {displayQueue.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 border border-dashed border-rule p-8">
            <svg viewBox="0 0 100 100" className="w-10 h-10 text-bone-mute">
              <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="1" />
              <circle cx="50" cy="50" r="20" fill="none" stroke="currentColor" strokeWidth="0.5" />
              <circle cx="50" cy="50" r="3" fill="currentColor" />
            </svg>
            <div className="label text-center">
              QUEUE.EMPTY<br />
              <span className="text-bone-mute normal-case tracking-normal">add tracks to begin</span>
            </div>
          </div>
        ) : (
          displayQueue.map((track, i) => (
            <QueueItem
              key={track.id}
              track={track}
              index={i}
              locked={locked}
              isActive={locked && i === currentTrackIndex}
              onRemove={() => removeFromQueue(track.id)}
            />
          ))
        )}
      </div>

      {error && (
        <div className="mx-3 mb-3 p-2 font-mono text-[10px] tracking-wider uppercase text-rust border border-rust/40 bg-rust/10">
          ! {error}
        </div>
      )}

      {/* Action */}
      {!locked && (
        <div className="p-3 border-t border-rule space-y-2">
          <button
            onClick={handleGenerate}
            disabled={!readyToMix}
            className="group relative w-full py-3.5 bg-flash text-ink disabled:bg-ink-3 disabled:text-bone-mute disabled:cursor-not-allowed transition overflow-hidden"
          >
            {isGenerating && (
              <span className="absolute inset-0 pointer-events-none">
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-bone/25 to-transparent animate-scan-x" />
              </span>
            )}
            <span className="relative flex items-center justify-center gap-2 font-display text-sm tracking-[0.08em]">
              {isGenerating ? (
                <>
                  <span className="inline-block w-3 h-3 border border-ink border-t-transparent rounded-full animate-spin" />
                  ANALYZING HARMONIC STRUCTURE…
                </>
              ) : (
                <>
                  → GENERATE MIX
                  <span className="font-mono text-[10px] opacity-70">/ GEMINI-1.5</span>
                </>
              )}
            </span>
          </button>

          {mixPlan && !isGenerating && (
            <button
              onClick={() => navigate('/studio')}
              className="w-full py-2 border border-rule hover:border-bone-dim text-bone-dim hover:text-bone transition font-mono text-[11px] tracking-widest uppercase"
            >
              open studio →
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
