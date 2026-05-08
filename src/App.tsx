import { useEffect, useRef, useState } from 'react';
import {
  discoverByPerson,
  discoverByYear,
  getPopularMovies,
  searchMoviesByTitle,
} from './api/tmdb';
import { MovieDetail } from './components/MovieDetail';
import { MovieGrid } from './components/MovieGrid';
import { Pagination } from './components/Pagination';
import { SearchBar } from './components/SearchBar';
import type { Movie, SearchFilters } from './types';
import './App.css';

const CURRENT_YEAR = new Date().getFullYear();

const emptyFilters: SearchFilters = { title: '', year: '', person: '', personId: null };

export default function App() {
  const [filters, setFilters] = useState<SearchFilters>(emptyFilters);
  const [page, setPage] = useState(1);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);

  const titleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedTitle, setDebouncedTitle] = useState('');

  useEffect(() => {
    if (titleTimerRef.current) clearTimeout(titleTimerRef.current);
    titleTimerRef.current = setTimeout(() => {
      setDebouncedTitle(filters.title);
      setPage(1);
    }, 350);
    return () => {
      if (titleTimerRef.current) clearTimeout(titleTimerRef.current);
    };
  }, [filters.title]);

  useEffect(() => {
    setPage(1);
  }, [filters.year, filters.personId]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const fetch = async () => {
      try {
        let res;
        if (filters.personId !== null) {
          res = await discoverByPerson(filters.personId, filters.year || undefined, page);
        } else if (debouncedTitle.trim()) {
          res = await searchMoviesByTitle(debouncedTitle.trim(), filters.year || undefined, page);
        } else if (filters.year.trim()) {
          res = await discoverByYear(filters.year.trim(), page);
        } else {
          res = await getPopularMovies(CURRENT_YEAR, page);
        }
        if (!cancelled) {
          setMovies(res.results);
          setTotalPages(res.total_pages);
        }
      } catch (e) {
        if (!cancelled) {
          const msg = e instanceof Error ? e.message : 'Unknown error';
          if (msg.includes('401')) {
            setError('Invalid or missing TMDB API key. Set VITE_TMDB_API_KEY in .env.local');
          } else {
            setError('Failed to load movies. Please try again.');
          }
          setMovies([]);
          setTotalPages(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetch();
    return () => { cancelled = true; };
  }, [debouncedTitle, filters.year, filters.personId, page]);

  const handleFiltersChange = (next: SearchFilters) => {
    setFilters(next);
  };

  const isFiltered =
    filters.title.trim() || filters.year.trim() || filters.personId !== null;

  return (
    <>
      <header className="app-header">
        <h1>Movie Night</h1>
      </header>

      <main className="app-main">
        <SearchBar filters={filters} onChange={handleFiltersChange} />

        <div className="results-header">
          {!loading && !error && (
            <p className="results-label">
              {isFiltered
                ? `${movies.length > 0 ? 'Results' : 'No results'} for your search`
                : `Popular movies of ${CURRENT_YEAR}`}
            </p>
          )}
        </div>

        <MovieGrid
          movies={movies}
          loading={loading}
          error={error}
          onMovieClick={setSelectedMovieId}
        />

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </main>

      {selectedMovieId !== null && (
        <MovieDetail
          movieId={selectedMovieId}
          onClose={() => setSelectedMovieId(null)}
        />
      )}
    </>
  );
}
