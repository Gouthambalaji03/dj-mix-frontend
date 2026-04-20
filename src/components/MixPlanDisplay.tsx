import { useMemo, useState } from 'react';
import type { MixPlan, Track } from '../types';

interface Props {
  mixPlan: MixPlan;
  tracks: Track[];
  mixId?: string | null;
}

function formatDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function sideCode(index: number): string {
  const side = String.fromCharCode(65 + Math.floor(index / 6));
  const pos = (index % 6) + 1;
  return `${side}${pos}`;
}

/**
 * ASCII-sparkline energy arc. Builds a ▁▂▃▄▅▆▇█ bar per track using a
 * deterministic pseudo-curve derived from a hash so it's stable per mix.
 */
function energyBars(count: number, seed: string): string {
  const chars = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) & 0xffff;
  const rand = (i: number) => {
    const x = Math.sin((h + i) * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    // Build an arc-shape curve peaking near 70%
    const t = count > 1 ? i / (count - 1) : 0;
    const arc = Math.pow(Math.sin(t * Math.PI), 0.7);
    const jitter = (rand(i) - 0.5) * 0.3;
    const v = Math.max(0, Math.min(1, arc + jitter));
    const idx = Math.min(chars.length - 1, Math.floor(v * chars.length));
    out.push(chars[idx]);
  }
  return out.join('');
}

export function MixPlanDisplay({ mixPlan, tracks, mixId }: Props) {
  const [expanded, setExpanded] = useState<number | null>(null);

  const trackMap = useMemo(() => new Map(tracks.map((t) => [t.id, t])), [tracks]);
  const ordered = mixPlan.orderedTrackIds
    .map((id) => trackMap.get(id))
    .filter((t): t is Track => !!t);

  const catalog = mixId
    ? `DJMX.${mixId.slice(-3).toUpperCase()}`
    : `DJMX.${String(Date.now()).slice(-3)}`;

  const bars = energyBars(ordered.length, catalog);

  return (
    <article className="relative">
      {/* Header: liner-notes masthead */}
      <header className="relative border border-rule bg-ink-2 p-5">
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div>
            <div className="label mb-1">SET.NOTES / AI-CURATED</div>
            <h1 className="font-display text-[44px] leading-[0.95] tracking-[-0.03em] text-bone">
              THE<br />
              <span className="text-flash">SEQUENCE.</span>
            </h1>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="font-mono text-[10px] tracking-[0.2em] text-bone-mute">CAT.NO</span>
            <span className="font-display text-2xl tracking-tight text-bone">{catalog}</span>
            <span className="font-mono text-[10px] tracking-[0.2em] text-bone-dim">
              {ordered.length} TRACKS · {formatDuration(mixPlan.totalDuration)}
            </span>
          </div>
        </div>

        {/* Energy arc ASCII visualization */}
        <div className="mt-6 pt-4 border-t border-rule">
          <div className="flex items-baseline justify-between mb-2">
            <span className="label">ENERGY.ARC</span>
            <span className="label text-bone-mute">{ordered.length}-CH</span>
          </div>
          <div className="font-mono text-flash text-xl tracking-[0.12em] leading-none break-all select-none">
            {bars}
          </div>
          <p className="text-[13px] text-bone-dim mt-3 leading-relaxed max-w-3xl italic">
            "{mixPlan.energyArc}"
          </p>
        </div>
      </header>

      {/* DJ Notes */}
      {mixPlan.djNotes && (
        <section className="border-x border-b border-rule p-5 bg-ink">
          <div className="flex items-baseline gap-3 mb-2">
            <span className="label label-flash">DJ.NOTES</span>
            <span className="flex-1 border-t border-dashed border-rule translate-y-[-2px]" />
          </div>
          <p className="text-[14px] text-bone leading-relaxed font-sans">
            {mixPlan.djNotes}
          </p>
        </section>
      )}

      {/* Track listing w/ transitions between */}
      <section className="border-x border-b border-rule bg-ink">
        <div className="px-5 pt-4 pb-2 flex items-baseline gap-3">
          <span className="label label-flash">TRACK.LISTING</span>
          <span className="flex-1 border-t border-dashed border-rule translate-y-[-2px]" />
          <span className="label">ORDER / BPM / KEY</span>
        </div>

        <div>
          {ordered.map((track, i) => {
            const transition = mixPlan.transitions[i];
            const isLast = i === ordered.length - 1;
            const nextTrack = !isLast ? ordered[i + 1] : null;
            const bpmArrow =
              track.bpm && nextTrack?.bpm
                ? `${track.bpm} → ${nextTrack.bpm}`
                : track.bpm
                ? `${track.bpm} →`
                : '—';

            return (
              <div key={`${track.id}-${i}`}>
                <div className="grid grid-cols-[44px_1fr_auto] gap-4 px-5 py-4 border-t border-rule hover:bg-ink-2 transition">
                  <div className="flex flex-col items-start justify-center">
                    <span className="label text-flash">{sideCode(i)}</span>
                    <span className="font-display text-3xl leading-none text-bone tabular-nums tracking-tighter">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="min-w-0 flex flex-col justify-center">
                    <h3 className="text-[17px] font-semibold text-bone truncate leading-tight">
                      {track.name}
                    </h3>
                    <p className="text-[12px] text-bone-dim truncate flex items-center gap-2 mt-1">
                      <span>{track.artist}</span>
                      {track.genre && track.genre !== 'unknown' && (
                        <>
                          <span className="text-bone-mute">·</span>
                          <span className="font-mono text-[10px] uppercase tracking-widest">
                            /{track.genre}
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-5 shrink-0">
                    <div className="text-right">
                      <div className="label">BPM</div>
                      <div className="font-mono font-bold text-bone text-lg leading-none tabular-nums">
                        {track.bpm ?? '—'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="label">KEY</div>
                      <div className="font-mono font-bold text-cool text-lg leading-none">
                        {track.key ?? '—'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="label">DUR</div>
                      <div className="font-mono text-bone text-lg leading-none tabular-nums">
                        {formatDuration(track.duration)}
                      </div>
                    </div>
                  </div>
                </div>

                {!isLast && transition && (
                  <button
                    type="button"
                    onClick={() => setExpanded(expanded === i ? null : i)}
                    className="w-full text-left group bg-ink-2/50 border-t border-rule hover:bg-ink-2 transition"
                  >
                    <div className="px-5 py-2.5 flex items-center gap-4">
                      <div className="flex items-center gap-2 shrink-0 w-11">
                        <span className="w-2 h-2 rotate-45 bg-flash" />
                        <span className="flex-1 border-t border-flash/70" />
                      </div>

                      <div className="flex items-baseline gap-2 shrink-0">
                        <span className="label label-flash">XFADE</span>
                        <span className="font-mono font-bold text-flash text-xl leading-none tabular-nums">
                          {String(transition.crossfadeDuration).padStart(2, '0')}
                        </span>
                        <span className="font-mono text-[10px] text-flash/70">sec</span>
                      </div>

                      <div className="hidden md:flex items-baseline gap-2 shrink-0">
                        <span className="label">BPM.Δ</span>
                        <span className="font-mono text-bone text-sm tabular-nums">{bpmArrow}</span>
                      </div>

                      <div className="flex-1 text-[11px] text-bone-dim truncate font-medium">
                        {transition.eqSuggestion}
                      </div>

                      <span className="font-mono text-[10px] text-bone-mute shrink-0">
                        {expanded === i ? '− HIDE' : '+ DETAIL'}
                      </span>
                    </div>

                    {expanded === i && (
                      <div className="px-5 pb-4 ml-[60px] mr-5 grid md:grid-cols-2 gap-3 animate-fade-up">
                        <div className="p-3 border border-rule bg-ink">
                          <div className="label mb-1">EQ.SUGGESTION</div>
                          <p className="text-[12px] text-bone leading-relaxed">
                            {transition.eqSuggestion}
                          </p>
                        </div>
                        <div className="p-3 border border-rule bg-ink">
                          <div className="label mb-1">BPM.STRATEGY</div>
                          <p className="text-[12px] text-bone leading-relaxed">
                            {transition.bpmStrategy}
                          </p>
                        </div>
                      </div>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="px-5 py-3 border-t border-rule flex items-baseline justify-between font-mono text-[10px] tracking-widest uppercase text-bone-mute">
          <span>— END.OF.SET —</span>
          <span>RUNTIME {formatDuration(mixPlan.totalDuration)}</span>
        </div>
      </section>
    </article>
  );
}
