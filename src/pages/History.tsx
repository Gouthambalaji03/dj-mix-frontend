import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Navbar } from '../components/Navbar';
import { TickerBar } from '../components/TickerBar';
import { deleteMix, getMixHistory } from '../services/api';
import type { SavedMix } from '../types';

function formatDuration(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatDate(d: string): string {
  const date = new Date(d);
  return date
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, '.');
}

function formatTime(d: string): string {
  const date = new Date(d);
  return date.toTimeString().slice(0, 5);
}

export function History() {
  const [selected, setSelected] = useState<SavedMix | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery<SavedMix[]>({
    queryKey: ['mix-history'],
    queryFn: getMixHistory,
  });

  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: (id) => deleteMix(id),
    onSuccess: (_v, id) => {
      queryClient.setQueryData<SavedMix[]>(['mix-history'], (old) =>
        old ? old.filter((m) => m._id !== id) : old
      );
      setConfirmId(null);
      if (selected?._id === id) setSelected(null);
    },
  });

  return (
    <div className="min-h-screen bg-ink">
      <Navbar />
      <TickerBar />

      <main className="max-w-[1200px] mx-auto px-6 py-10">
        {/* Masthead */}
        <header className="mb-10 grid md:grid-cols-[1fr_auto] gap-6 items-end">
          <div>
            <div className="label label-flash mb-2">▶ SECTION 03 / ARCHIVE</div>
            <h1 className="font-display text-[clamp(56px,9vw,120px)] leading-[0.85] tracking-[-0.04em] text-bone">
              THE<br />
              <span className="text-flash">CATALOG.</span>
            </h1>
          </div>
          <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-bone-dim text-right">
            <div>
              <span className="text-bone-mute">TOTAL / </span>
              <span className="text-bone">{String(data?.length ?? 0).padStart(3, '0')}</span> MIXES
            </div>
            <div>
              <span className="text-bone-mute">LAST-10 / </span>
              <span className="text-bone">VISIBLE</span>
            </div>
          </div>
        </header>

        {isLoading && (
          <div className="border border-dashed border-rule p-10 text-center">
            <div className="label mb-2 text-flash animate-blink">● LOADING</div>
            <div className="font-display text-2xl text-bone-dim">READING FROM DISK</div>
          </div>
        )}

        {error && (
          <div className="border border-rust/40 bg-rust/10 p-5 font-mono text-[12px] text-rust">
            ! Unable to load archive. Is the backend running?
          </div>
        )}

        {data && data.length === 0 && (
          <div className="border border-dashed border-rule p-16 text-center">
            <div className="label mb-3">NO.RECORDS</div>
            <div className="font-display text-3xl text-bone-dim mb-2">THE SHELF IS EMPTY</div>
            <p className="text-sm text-bone-mute">
              Generate your first mix from the Home page — it'll land here.
            </p>
          </div>
        )}

        <div className="space-y-3">
          {data?.map((mix, i) => {
            const cat = `DJMX.${String(i + 1).padStart(3, '0')}`;
            const isConfirming = confirmId === mix._id;
            const isDeleting = deleteMutation.isPending && deleteMutation.variables === mix._id;
            return (
              <div
                key={mix._id}
                onClick={() => setSelected(mix)}
                className="group w-full text-left border border-rule hover:border-flash bg-ink-2 transition-colors p-5 grid grid-cols-[auto_1fr_auto] gap-5 items-center cursor-pointer"
              >
                <div className="flex flex-col items-start">
                  <span className="label label-flash">CAT.NO</span>
                  <span className="font-display text-2xl tracking-tight text-bone">
                    {cat}
                  </span>
                </div>

                <div className="min-w-0">
                  <h3 className="text-[17px] font-semibold text-bone truncate mb-1">
                    {mix.name}
                  </h3>
                  <p className="text-[12px] text-bone-dim line-clamp-2 max-w-2xl">
                    {mix.mixPlan?.energyArc ?? 'No arc description.'}
                  </p>
                </div>

                <div className="flex items-center gap-6 font-mono text-[10px] tracking-widest uppercase text-bone-dim shrink-0">
                  <div className="text-right">
                    <div className="text-bone-mute">REC</div>
                    <div className="text-bone">{formatDate(mix.createdAt)}</div>
                    <div className="text-bone-mute">{formatTime(mix.createdAt)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-bone-mute">TRK</div>
                    <div className="text-bone font-bold text-lg leading-none tabular-nums">
                      {String(mix.tracks.length).padStart(2, '0')}
                    </div>
                  </div>

                  {isConfirming ? (
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => deleteMutation.mutate(mix._id)}
                        disabled={isDeleting}
                        className="px-2.5 py-1.5 border border-rust text-rust hover:bg-rust hover:text-ink font-mono text-[10px] tracking-widest uppercase transition-colors disabled:opacity-50"
                      >
                        {isDeleting ? '…DELETING' : 'CONFIRM'}
                      </button>
                      <button
                        onClick={() => setConfirmId(null)}
                        className="px-2.5 py-1.5 border border-rule text-bone-dim hover:text-bone font-mono text-[10px] tracking-widest uppercase"
                      >
                        CANCEL
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmId(mix._id);
                      }}
                      title="Delete mix"
                      className="opacity-0 group-hover:opacity-100 transition px-2 py-1.5 border border-rule hover:border-rust hover:text-rust text-bone-dim font-mono text-[11px] tracking-widest"
                    >
                      ✕
                    </button>
                  )}

                  <span className="text-flash opacity-0 group-hover:opacity-100 transition">→</span>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-ink/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative bg-ink border border-flash/40 max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-rule px-5 py-4 flex items-center justify-between bg-ink-2">
              <div>
                <div className="label label-flash">DETAIL / DJMX</div>
                <h2 className="font-display text-xl tracking-tight text-bone">
                  {selected.name}
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="font-mono text-[11px] tracking-widest uppercase text-bone-dim hover:text-flash"
              >
                ✕ CLOSE
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-5 space-y-4">
              <div className="grid grid-cols-3 gap-3 font-mono text-[10px] tracking-widest uppercase">
                <div className="p-2 border border-rule">
                  <div className="text-bone-mute">RECORDED</div>
                  <div className="text-bone text-sm normal-case tracking-normal mt-0.5">
                    {new Date(selected.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="p-2 border border-rule">
                  <div className="text-bone-mute">TRACKS</div>
                  <div className="text-bone font-display text-xl normal-case tracking-tight leading-none mt-1">
                    {String(selected.tracks.length).padStart(2, '0')}
                  </div>
                </div>
                <div className="p-2 border border-rule">
                  <div className="text-bone-mute">RUNTIME</div>
                  <div className="text-flash font-mono text-sm mt-0.5 tabular-nums">
                    {formatDuration(selected.mixPlan?.totalDuration ?? 0)}
                  </div>
                </div>
              </div>

              {selected.mixPlan?.energyArc && (
                <div className="border border-rule p-3">
                  <div className="label mb-1">ENERGY.ARC</div>
                  <p className="text-[13px] text-bone italic leading-relaxed">
                    "{selected.mixPlan.energyArc}"
                  </p>
                </div>
              )}

              <div>
                <div className="label label-flash mb-2">TRACK.LISTING</div>
                <div className="space-y-1">
                  {selected.tracks.map((t, i) => (
                    <div
                      key={`${t.id}-${i}`}
                      className="flex items-baseline gap-3 py-2 border-t border-rule"
                    >
                      <span className="font-mono text-[10px] text-bone-mute w-8 tabular-nums">
                        {String(i + 1).padStart(2, '0')}.
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] text-bone truncate">{t.name}</div>
                        <div className="text-[11px] text-bone-dim truncate">{t.artist}</div>
                      </div>
                      {t.bpm && (
                        <span className="font-mono text-[11px] text-flash shrink-0">
                          {t.bpm}bpm
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {selected.mixPlan?.djNotes && (
                <div className="border border-rule p-3 bg-ink-2">
                  <div className="label mb-1">DJ.NOTES</div>
                  <p className="text-[13px] text-bone leading-relaxed">
                    {selected.mixPlan.djNotes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
