import { posterUrl } from '../api/tmdb';
import type { Movie } from '../types';

interface MovieCardProps {
  movie: Movie;
  onClick: (id: number) => void;
}

export function MovieCard({ movie, onClick }: MovieCardProps) {
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '—';
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null;
  const poster = posterUrl(movie.poster_path);

  return (
    <button
      className="movie-card"
      onClick={() => onClick(movie.id)}
      aria-label={`View details for ${movie.title}`}
    >
      <div className="movie-card-poster">
        {poster ? (
          <img src={poster} alt={`${movie.title} poster`} loading="lazy" />
        ) : (
          <div className="movie-card-no-poster">
            <span>No Image</span>
          </div>
        )}
        {rating && (
          <div className="movie-card-rating" aria-label={`Rating: ${rating}`}>
            ★ {rating}
          </div>
        )}
      </div>
      <div className="movie-card-info">
        <p className="movie-card-title">{movie.title}</p>
        <p className="movie-card-year">{year}</p>
      </div>
    </button>
  );
}
