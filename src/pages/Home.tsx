import { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { SearchBar } from '../components/SearchBar';
import { SongGrid } from '../components/SongGrid';
import { MixQueue } from '../components/MixQueue';
import { TickerBar } from '../components/TickerBar';
import { useDJStore } from '../store/useDJStore';
import { useSearch } from '../hooks/useSearch';

function Metadata() {
  const now = new Date();
  const dateCode = now
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, '.');
  return (
    <div className="flex flex-col gap-1 font-mono text-[10px] tracking-[0.16em] uppercase text-bone-mute">
      <div className="flex items-baseline gap-2">
        <span className="text-bone-mute w-20">ENGINE</span>
        <span className="text-bone">tone.js / web audio</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-bone-mute w-20">SOURCE</span>
        <span className="text-bone">jamendo · cc-by</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-bone-mute w-20">CURATION</span>
        <span className="text-bone">gemini-1.5-flash</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-bone-mute w-20">DATE</span>
        <span className="text-flash">{dateCode}</span>
      </div>
    </div>
  );
}

export function Home() {
  const { isLoading, query } = useSearch();
  const searchResults = useDJStore((s) => s.searchResults);
  const searchQuery = useDJStore((s) => s.searchQuery);
  const queue = useDJStore((s) => s.queue);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const resultLabel = searchQuery
    ? `RESULTS · "${searchQuery}"`
    : 'FEATURED · JAMENDO CATALOG';

  return (
    <div className="min-h-screen bg-ink">
      <Navbar />
      <TickerBar />

      <div className="relative lg:grid lg:grid-cols-[1fr_400px]">
        {/* Main column */}
        <main className="max-w-[1000px] w-full mx-auto px-6 lg:px-10 py-10 pb-32 lg:pb-10">
          {/* Hero */}
          <section className="relative mb-14 animate-fade-up">
            <div className="flex items-baseline justify-between mb-4">
              <span className="label label-flash">▶ ISSUE 01 / 2026</span>
              <span className="label">AI-CURATED DJ SET ENGINE</span>
            </div>

            <h1 className="font-display leading-[0.82] tracking-[-0.045em] text-bone">
              <span className="block text-[clamp(60px,11vw,148px)]">BEAT-</span>
              <span className="block text-[clamp(60px,11vw,148px)]">
                MATCH<span className="text-flash">.</span>
              </span>
              <span className="block text-[clamp(60px,11vw,148px)] text-bone-mute">
                SEQUENCE<span className="text-bone">.</span>
              </span>
              <span className="block text-[clamp(60px,11vw,148px)]">
                MIX<span className="text-flash">.</span>
              </span>
            </h1>

            <div className="mt-8 grid md:grid-cols-[1fr_auto] gap-8 items-end">
              <p className="max-w-lg text-[15px] text-bone-dim leading-relaxed">
                Search creative-commons tracks, build a set, and hand it to an AI DJ.
                Gemini orders the selection, aligns the tempo, and chooses crossfade
                windows — then <span className="text-bone">Tone.js</span> plays it back
                in the browser.
              </p>
              <Metadata />
            </div>
          </section>

          {/* Search module */}
          <section className="relative mb-12 border border-rule bg-ink-2 p-6">
            <div className="absolute -top-2 left-4 px-2 bg-ink-2 font-mono text-[10px] tracking-[0.24em] uppercase text-flash">
              ▸ MODULE.01 / DISCOVERY
            </div>
            <SearchBar />
          </section>

          {/* Results */}
          <section>
            <div className="flex items-baseline gap-3 mb-4">
              <span className="label label-flash">▸ MODULE.02 / CATALOG</span>
              <span className="flex-1 border-t border-dashed border-rule translate-y-[-2px]" />
              <span className="label">
                {isLoading ? 'LOADING…' : `${searchResults.length} TRACKS`}
              </span>
            </div>
            <h2 className="font-display text-2xl tracking-tight text-bone mb-5">
              {resultLabel}
            </h2>
            <SongGrid tracks={searchResults} isLoading={isLoading} />
          </section>
        </main>

        {/* Right column: sticky queue (desktop) */}
        <aside className="hidden lg:block border-l border-rule">
          <div className="sticky top-16 h-[calc(100vh-4rem)] p-4">
            <MixQueue />
          </div>
        </aside>
      </div>

      {/* Mobile FAB */}
      {queue.length > 0 && (
        <button
          onClick={() => setDrawerOpen(true)}
          className="lg:hidden fixed bottom-6 right-6 z-30 px-5 py-3 bg-flash text-ink font-display tracking-[0.06em] shadow-[0_10px_30px_rgba(255,92,28,0.4)] flex items-center gap-2"
        >
          <span className="font-mono text-[10px] tracking-widest bg-ink/20 px-1.5 py-0.5">
            {String(queue.length).padStart(2, '0')}
          </span>
          QUEUE ▲
        </button>
      )}

      {/* Mobile drawer */}
      {drawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-ink/80 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="absolute right-0 top-0 bottom-0 w-[min(420px,100%)] bg-ink p-4 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="self-end mb-3 font-mono text-[10px] tracking-widest uppercase text-bone-dim hover:text-flash"
              onClick={() => setDrawerOpen(false)}
            >
              ✕ CLOSE
            </button>
            <div className="flex-1 min-h-0">
              <MixQueue />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
