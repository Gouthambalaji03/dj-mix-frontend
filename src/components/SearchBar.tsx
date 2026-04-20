import { useState } from 'react';
import { useSearch } from '../hooks/useSearch';
import type { SongSource } from '../services/api';

const JAMENDO_TAGS = ['electronic', 'jazz', 'classical', 'hiphop', 'ambient', 'rock'];
const TAMIL_TAGS = [
  'anirudh',
  'ar rahman',
  'ilayaraja',
  'yuvan shankar raja',
  'harris jayaraj',
  'santhosh narayanan',
];

const SOURCES: Array<{ key: SongSource; label: string; hint: string }> = [
  { key: 'jamendo', label: 'JAMENDO', hint: 'CC / electronic' },
  { key: 'saavn', label: 'TAMIL.SAAVN', hint: 'Indian / Tamil catalog' },
];

export function SearchBar() {
  const { search, searchByTag, changeSource, source, isLoading } = useSearch();
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);

  const tags = source === 'saavn' ? TAMIL_TAGS : JAMENDO_TAGS;
  const sourceLabel = source === 'saavn' ? 'JIOSAAVN' : 'JAMENDO';

  return (
    <div className="w-full space-y-4">
      <div>
        <div className="flex items-baseline justify-between mb-2">
          <span className="label">SOURCE</span>
          <span className="label text-bone-mute">↓ CATALOG</span>
        </div>
        <div className="flex gap-1.5">
          {SOURCES.map((s) => {
            const active = s.key === source;
            return (
              <button
                key={s.key}
                onClick={() => {
                  setValue('');
                  changeSource(s.key);
                }}
                className={`flex-1 px-3 py-2 border transition-colors ${
                  active
                    ? 'border-flash bg-flash/10 text-flash'
                    : 'border-rule bg-ink-2 text-bone-dim hover:border-rule-2'
                }`}
              >
                <div className="font-mono text-[11px] tracking-[0.1em] uppercase">{s.label}</div>
                <div className="font-mono text-[10px] text-bone-mute">{s.hint}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between mb-2">
          <span className="label">SEARCH.INPUT</span>
          <span className="label text-bone-mute">
            {isLoading ? (
              <span className="text-flash">◉ QUERYING {sourceLabel}…</span>
            ) : (
              '↵ TO ADD'
            )}
          </span>
        </div>
        <div
          className={`relative border ${
            focused ? 'border-flash' : 'border-rule hover:border-rule-2'
          } transition-colors bg-ink-2`}
        >
          <div className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-flash text-sm">
            &gt;
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              search(e.target.value);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={
              source === 'saavn' ? 'tamil song, artist, movie…' : 'track, artist, or vibe…'
            }
            className="w-full bg-transparent pl-10 pr-12 py-3.5 text-bone placeholder-bone-mute font-sans text-[15px] focus:outline-none"
          />
          {focused && !isLoading && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 w-[2px] h-4 bg-flash animate-blink" />
          )}
          {isLoading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border border-flash border-t-transparent rounded-full animate-spin" />
          )}
        </div>
      </div>

      <div>
        <div className="flex items-baseline gap-3 mb-2">
          <span className="label">
            {source === 'saavn' ? 'FILTER.ARTIST' : 'FILTER.GENRE'}
          </span>
          <span className="flex-1 border-t border-dashed border-rule translate-y-[-2px]" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => {
                setValue('');
                searchByTag(tag);
              }}
              className="group relative px-3 py-1.5 border border-rule hover:border-flash bg-ink-2 transition-colors"
            >
              <span className="font-mono text-[11px] tracking-[0.1em] uppercase text-bone-dim group-hover:text-flash transition">
                #{tag.replace(/\s+/g, '.')}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
