import { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getFeaturedSongs, getSongsByTag, searchSongs, type SongSource } from '../services/api';
import { useDJStore } from '../store/useDJStore';
import type { Track } from '../types';

export function useSearch() {
  const setSearchResults = useDJStore((s) => s.setSearchResults);
  const setSearchQuery = useDJStore((s) => s.setSearchQuery);

  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [source, setSource] = useState<SongSource>('jamendo');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const featured = useQuery<Track[]>({
    queryKey: ['featured', source],
    queryFn: () => getFeaturedSongs(source),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (featured.data && !query) {
      setSearchResults(featured.data);
    }
  }, [featured.data, query, setSearchResults]);

  const searchMutation = useMutation<Track[], Error, { q: string; source: SongSource }>({
    mutationFn: ({ q, source: src }) => searchSongs(q, 20, src),
    onSuccess: (data) => setSearchResults(data),
  });

  const tagMutation = useMutation<Track[], Error, string>({
    mutationFn: (tag: string) => getSongsByTag(tag),
    onSuccess: (data) => setSearchResults(data),
  });

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setDebounced(query), 400);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [query]);

  useEffect(() => {
    if (debounced.trim().length >= 2) {
      searchMutation.mutate({ q: debounced.trim(), source });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, source]);

  const search = (value: string) => {
    setQuery(value);
    setSearchQuery(value);
    if (!value) {
      setSearchResults(featured.data ?? []);
    }
  };

  const searchByTag = (tag: string) => {
    setQuery('');
    setSearchQuery(tag);
    if (source === 'saavn') {
      searchMutation.mutate({ q: tag, source });
    } else {
      tagMutation.mutate(tag);
    }
  };

  const changeSource = (next: SongSource) => {
    setSource(next);
    setQuery('');
    setSearchQuery('');
  };

  const isLoading = featured.isLoading || searchMutation.isPending || tagMutation.isPending;
  const error = searchMutation.error || tagMutation.error || featured.error;

  return { search, searchByTag, changeSource, source, isLoading, error, query };
}
