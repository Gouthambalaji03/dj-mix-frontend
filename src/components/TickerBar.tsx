const TICKER_ITEMS = [
  'DJMX//AI · V.01',
  'BEATMATCH ENGINE ACTIVE',
  'POWERED BY GEMINI-1.5',
  'CATALOG / JAMENDO CC-BY',
  'TONE.JS AUDIO GRAPH',
  'HARMONIC MIXING / CAMELOT',
  'CROSSFADE WINDOW 04—16s',
  'RUN IT BACK',
];

export function TickerBar() {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="relative overflow-hidden border-b border-rule bg-ink-2 py-1.5">
      <div className="flex whitespace-nowrap animate-marquee-x" style={{ width: 'max-content' }}>
        {items.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-6 px-6 font-mono text-[10px] tracking-[0.24em] uppercase text-bone-mute"
          >
            <span className={i % 3 === 0 ? 'text-flash' : ''}>◆</span>
            <span>{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
