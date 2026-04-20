import type { Track } from '../types';

interface Props {
  track: Track;
  index: number;
  onRemove: () => void;
  isActive?: boolean;
  locked?: boolean;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/**
 * Vinyl-side notation: A1, A2, A3, ... A6, B1, B2, ... up to 12 sides.
 */
function sideCode(index: number): string {
  const side = String.fromCharCode(65 + Math.floor(index / 6));
  const pos = (index % 6) + 1;
  return `${side}${pos}`;
}

export function QueueItem({ track, index, onRemove, isActive, locked }: Props) {
  return (
    <div
      className={`group relative flex items-stretch gap-3 p-2.5 border transition ${
        isActive
          ? 'bg-flash/[0.06] border-flash'
          : 'bg-ink-2 border-rule hover:border-rule-2'
      }`}
    >
      {isActive && (
        <span className="absolute left-0 top-0 bottom-0 w-[2px] bg-flash" />
      )}

      <div className="flex flex-col items-center justify-center gap-0.5 w-10 shrink-0">
        <span
          className={`font-mono text-[10px] tracking-widest ${
            isActive ? 'text-flash' : 'text-bone-mute'
          }`}
        >
          {sideCode(index)}
        </span>
        <span className="font-display text-lg leading-none text-bone tabular-nums">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <div className="w-10 h-10 bg-ink-3 border border-rule overflow-hidden shrink-0 relative">
        {track.imageUrl && (
          <img src={track.imageUrl} alt="" className="w-full h-full object-cover" />
        )}
        {isActive && (
          <div className="absolute inset-0 border-2 border-flash pointer-events-none" />
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <div className="text-[13px] font-semibold text-bone truncate leading-tight">
          {track.name}
        </div>
        <div className="text-[11px] text-bone-dim truncate flex items-center gap-1.5 mt-0.5">
          <span className="truncate">{track.artist}</span>
          {track.bpm && (
            <>
              <span className="text-bone-mute">·</span>
              <span className="font-mono text-[10px] text-bone-dim">
                {track.bpm}
                <span className="text-bone-mute">BPM</span>
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col items-end justify-center gap-1 shrink-0">
        <span className="font-mono text-[10px] text-bone-mute tabular-nums">
          {formatDuration(track.duration)}
        </span>
        {!locked && (
          <button
            onClick={onRemove}
            className="font-mono text-[10px] text-bone-mute hover:text-rust opacity-0 group-hover:opacity-100 transition"
            aria-label="Remove"
          >
            ✕ CUT
          </button>
        )}
      </div>
    </div>
  );
}
