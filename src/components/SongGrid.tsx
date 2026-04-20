import type { Track } from '../types';
import { SongCard } from './SongCard';
import { useDJStore } from '../store/useDJStore';
import { useMixQueue } from '../hooks/useMixQueue';

interface Props {
  tracks: Track[];
  isLoading: boolean;
}

function SkeletonCard() {
  return (
    <div className="relative">
      <div className="aspect-[4/5] border border-rule bg-ink-2">
        <div className="w-full h-full bg-gradient-to-br from-ink-3 to-ink animate-pulse" />
      </div>
      <div className="pt-3 space-y-2">
        <div className="h-3 bg-rule animate-pulse" />
        <div className="h-2.5 bg-rule animate-pulse w-2/3" />
        <div className="h-5 bg-rule animate-pulse" />
      </div>
    </div>
  );
}

export function SongGrid({ tracks, isLoading }: Props) {
  const queue = useDJStore((s) => s.queue);
  const { addToQueue } = useMixQueue();

  if (isLoading && tracks.length === 0) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (tracks.length === 0) {
    return (
      <div className="border border-dashed border-rule py-20 text-center">
        <div className="label mb-3">NO.RESULTS</div>
        <p className="font-display text-3xl text-bone-dim tracking-tight">
          NOTHING IN THE BIN
        </p>
        <p className="text-sm text-bone-mute mt-2">Search to load tracks from Jamendo.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
      {tracks.map((track, i) => (
        <SongCard
          key={track.id}
          track={track}
          index={i}
          isInQueue={queue.some((t) => t.id === track.id)}
          onAdd={() => addToQueue(track)}
        />
      ))}
    </div>
  );
}
