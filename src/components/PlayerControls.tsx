import { useDJStore } from '../store/useDJStore';
import { useAudioEngine } from '../hooks/useAudioEngine';

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function VUMeter({ active, side }: { active: boolean; side: 'L' | 'R' }) {
  const bars = 12;
  return (
    <div className="flex items-center gap-1.5">
      <span className="label w-3">{side}</span>
      <div className="flex items-end gap-[3px] h-5">
        {Array.from({ length: bars }).map((_, i) => {
          const isPeak = i >= bars - 2;
          const isMid = i >= bars - 5 && i < bars - 2;
          const height = 4 + (i / bars) * 14;
          return (
            <span
              key={i}
              className={`w-[3px] transition-opacity ${
                active
                  ? isPeak
                    ? 'bg-rust'
                    : isMid
                    ? 'bg-flash'
                    : 'bg-cool'
                  : 'bg-rule'
              }`}
              style={{
                height: `${height}px`,
                animation: active
                  ? `vu-pulse ${0.5 + i * 0.04}s ease-in-out infinite`
                  : 'none',
                animationDelay: `${i * 30 + (side === 'R' ? 50 : 0)}ms`,
                transformOrigin: 'bottom',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function PlayerControls() {
  const mixPlan = useDJStore((s) => s.mixPlan);
  const queue = useDJStore((s) => s.queue);
  const currentTrackIndex = useDJStore((s) => s.currentTrackIndex);
  const currentTime = useDJStore((s) => s.currentTime);
  const volume = useDJStore((s) => s.volume);
  const setVolume = useDJStore((s) => s.setVolume);

  const { play, pause, stop, skipNext, skipPrev, playbackState } = useAudioEngine();

  if (!mixPlan) return null;

  const trackId = mixPlan.orderedTrackIds[currentTrackIndex];
  const currentTrack = queue.find((t) => t.id === trackId);
  const isPlaying = playbackState === 'playing';
  const isLoading = playbackState === 'loading';

  const totalDuration = mixPlan.totalDuration || queue.reduce((a, t) => a + t.duration, 0);
  const progress = totalDuration > 0 ? Math.min(100, (currentTime / totalDuration) * 100) : 0;

  return (
    <div className="bg-ink border-t border-flash/30 shadow-[0_-20px_60px_-20px_rgba(255,92,28,0.12)]">
      {/* Progress strip */}
      <div className="relative h-[3px] bg-rule">
        <div
          className="absolute inset-y-0 left-0 bg-flash transition-[width] duration-300"
          style={{ width: `${progress}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-flash rounded-full shadow-[0_0_12px_rgba(255,92,28,0.9)]"
          style={{ left: `calc(${progress}% - 4px)` }}
        />
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-3 flex items-center gap-6">
        {/* Vinyl + track info */}
        <div className="flex items-center gap-4 w-[280px] shrink-0">
          <div className="relative w-14 h-14 shrink-0">
            {currentTrack?.imageUrl ? (
              <div
                className={`absolute inset-0 rounded-full overflow-hidden border border-rule ${
                  isPlaying ? 'animate-vinyl-spin' : ''
                }`}
              >
                <img
                  src={currentTrack.imageUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
                <span className="absolute inset-0 rounded-full bg-gradient-to-br from-transparent via-transparent to-black/40" />
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-ink rounded-full border border-flash" />
              </div>
            ) : (
              <div
                className={`w-full h-full rounded-full bg-ink-2 border border-rule flex items-center justify-center ${
                  isPlaying ? 'animate-vinyl-spin' : ''
                }`}
              >
                <span className="w-2 h-2 bg-flash rounded-full" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="label mb-0.5 flex items-center gap-1.5">
              <span
                className={`w-1 h-1 rounded-full ${
                  isPlaying ? 'bg-flash animate-blink' : 'bg-bone-mute'
                }`}
              />
              DECK {currentTrackIndex % 2 === 0 ? 'A' : 'B'} · {String(currentTrackIndex + 1).padStart(2, '0')}/
              {String(mixPlan.orderedTrackIds.length).padStart(2, '0')}
            </div>
            <div className="text-[13px] font-semibold text-bone truncate leading-tight">
              {currentTrack?.name ?? '— — —'}
            </div>
            <div className="text-[11px] text-bone-dim truncate flex items-center gap-1.5">
              <span className="truncate">{currentTrack?.artist ?? 'no track loaded'}</span>
              {currentTrack?.bpm && (
                <span className="font-mono text-[10px] text-flash shrink-0">
                  · {currentTrack.bpm} BPM
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Transport */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={skipPrev}
            className="w-10 h-10 border border-rule hover:border-flash hover:text-flash text-bone-dim flex items-center justify-center transition"
            aria-label="Previous"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
            </svg>
          </button>
          <button
            onClick={isPlaying ? pause : play}
            disabled={isLoading}
            className="w-12 h-12 bg-flash text-ink hover:bg-bone transition flex items-center justify-center active:scale-95 disabled:opacity-50 shadow-[0_0_0_1px_rgba(255,92,28,0.4),0_0_24px_rgba(255,92,28,0.25)]"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-ink border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
          <button
            onClick={skipNext}
            className="w-10 h-10 border border-rule hover:border-flash hover:text-flash text-bone-dim flex items-center justify-center transition"
            aria-label="Next"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 18l8.5-6L6 6zM16 6h2v12h-2z" />
            </svg>
          </button>
          <button
            onClick={stop}
            className="w-10 h-10 border border-rule hover:border-rust hover:text-rust text-bone-dim flex items-center justify-center transition"
            aria-label="Stop"
          >
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="6" width="12" height="12" />
            </svg>
          </button>
        </div>

        {/* Timecodes */}
        <div className="flex-1 flex items-baseline justify-center gap-6 min-w-0">
          <div className="text-center">
            <div className="label">ELAPSED</div>
            <div className="font-mono font-bold text-bone text-xl leading-none tabular-nums">
              {formatTime(currentTime)}
            </div>
          </div>
          <span className="font-mono text-bone-mute text-lg leading-none">/</span>
          <div className="text-center">
            <div className="label">TOTAL</div>
            <div className="font-mono font-bold text-bone-dim text-xl leading-none tabular-nums">
              {formatTime(totalDuration)}
            </div>
          </div>
        </div>

        {/* VU + Volume */}
        <div className="flex items-center gap-5 shrink-0">
          <div className="hidden md:flex flex-col gap-1 border-l border-rule pl-5">
            <VUMeter active={isPlaying} side="L" />
            <VUMeter active={isPlaying} side="R" />
          </div>

          <div className="flex items-center gap-2 w-32">
            <span className="label">VOL</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="flex-1 h-[2px] accent-flash"
            />
            <span className="font-mono text-[10px] text-bone-dim tabular-nums w-6 text-right">
              {Math.round(volume * 100)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
