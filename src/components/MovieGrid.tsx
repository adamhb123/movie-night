import type { Movie } from '../types';
import { MovieCard } from './MovieCard';

interface MovieGridProps {
  movies: Movie[];
  loading: boolean;
  error: string | null;
  onMovieClick: (id: number) => void;
}

export function MovieGrid({ movies, loading, error, onMovieClick }: MovieGridProps) {
  if (loading) {
    return (
      <div className="movie-grid">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="movie-card-skeleton" />
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="grid-message grid-error">{error}</div>;
  }

  if (movies.length === 0) {
    return <div className="grid-message">No movies found.</div>;
  }

  return (
    <div className="movie-grid">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} onClick={onMovieClick} />
      ))}
    </div>
  );
}
