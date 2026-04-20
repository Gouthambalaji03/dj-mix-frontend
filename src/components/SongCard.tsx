import { useEffect, useRef, useState } from 'react';
import type { Track } from '../types';
import { getAudioProxyUrl } from '../services/api';

interface Props {
  track: Track;
  onAdd: () => void;
  isInQueue: boolean;
  index?: number;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function SongCard({ track, onAdd, isInQueue, index = 0 }: Props) {
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [imgError, setImgError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const togglePreview = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPreviewing) {
      audioRef.current?.pause();
      setIsPreviewing(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }
    const el = new Audio(getAudioProxyUrl(track.audioUrl));
    el.volume = 0.7;
    el
      .play()
      .then(() => {
        setIsPreviewing(true);
        timerRef.current = setTimeout(() => {
          el.pause();
          setIsPreviewing(false);
        }, 30000);
      })
      .catch(() => setIsPreviewing(false));
    audioRef.current = el;
  };

  const cat = `TRK.${String(index + 1).padStart(3, '0')}`;

  return (
    <article
      className="group relative animate-fade-up"
      style={{ animationDelay: `${Math.min(index, 12) * 30}ms` }}
    >
      <div className="relative crop-marks">
        <div className="relative aspect-[4/5] bg-ink-2 border border-rule group-hover:border-bone-dim transition-colors overflow-hidden hover-scan">
          {!imgError && track.imageUrl ? (
            <img
              src={track.imageUrl}
              alt=""
              onError={() => setImgError(true)}
              className="w-full h-full object-cover grayscale-[15%] contrast-[1.05] group-hover:grayscale-0 group-hover:scale-[1.03] transition duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-ink-2 to-ink">
              <svg viewBox="0 0 100 100" className="w-16 h-16 text-bone-mute/40">
                <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="1" />
                <circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" strokeWidth="0.5" />
                <circle cx="50" cy="50" r="16" fill="none" stroke="currentColor" strokeWidth="0.5" />
                <circle cx="50" cy="50" r="4" fill="currentColor" />
              </svg>
            </div>
          )}

          {/* Tint overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent opacity-80 group-hover:opacity-60 transition" />

          {/* Catalog corner tag */}
          <div className="absolute top-2 left-2 font-mono text-[9px] tracking-[0.2em] text-bone-dim bg-ink/60 backdrop-blur px-1.5 py-0.5 border border-rule">
            {cat}
          </div>

          {/* BPM stamp */}
          {track.bpm && (
            <div className="absolute bottom-2 right-2 flex items-baseline gap-1 px-2 py-1 bg-ink/70 border border-flash/40 backdrop-blur">
              <span className="font-mono font-bold text-flash text-base leading-none">
                {track.bpm}
              </span>
              <span className="font-mono text-[9px] text-flash/70 tracking-widest">BPM</span>
            </div>
          )}

          {/* Play preview button */}
          <button
            onClick={togglePreview}
            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
            aria-label="Preview"
          >
            <div className="w-12 h-12 rounded-full bg-bone text-ink flex items-center justify-center shadow-[0_0_0_8px_rgba(10,10,11,0.3)]">
              {isPreviewing ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </div>
          </button>

          {isPreviewing && (
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-flash/30">
              <div className="h-full bg-flash" style={{ width: '100%', animation: 'marquee-x 30s linear' }} />
            </div>
          )}
        </div>
      </div>

      <div className="pt-3 px-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[15px] font-semibold tracking-tight text-bone truncate leading-tight">
            {track.name}
          </h3>
          <span className="font-mono text-[10px] text-bone-mute shrink-0">
            {formatDuration(track.duration)}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <p className="text-[12px] text-bone-dim truncate font-medium">{track.artist}</p>
          {track.key && (
            <>
              <span className="text-bone-mute">·</span>
              <span className="font-mono text-[10px] text-cool uppercase">{track.key}</span>
            </>
          )}
        </div>

        <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-rule">
          <span className="font-mono text-[10px] tracking-widest text-bone-mute uppercase truncate">
            {track.genre && track.genre !== 'unknown' ? `/${track.genre}` : '/uncategorized'}
          </span>
          <button
            onClick={onAdd}
            disabled={isInQueue}
            className={`btn-block flex items-center gap-1 transition ${
              isInQueue
                ? 'text-cool cursor-default'
                : 'text-bone hover:text-flash'
            }`}
          >
            <span className={isInQueue ? 'text-cool' : 'text-flash'}>[</span>
            <span>{isInQueue ? '✓ in.set' : '+ add'}</span>
            <span className={isInQueue ? 'text-cool' : 'text-flash'}>]</span>
          </button>
        </div>
      </div>
    </article>
  );
}
