import { useEffect, useRef, useState } from 'react';
import { getMovieDetails, posterUrl, profileUrl } from '../api/tmdb';
import type { MovieDetail as MovieDetailType } from '../types';

interface MovieDetailProps {
  movieId: number;
  onClose: () => void;
}

export function MovieDetail({ movieId, onClose }: MovieDetailProps) {
  const [detail, setDetail] = useState<MovieDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setDetail(null);
    getMovieDetails(movieId)
      .then(setDetail)
      .catch(() => setError('Failed to load movie details.'))
      .finally(() => setLoading(false));
  }, [movieId]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const director = detail?.credits.crew.find((c) => c.job === 'Director');
  const topCast = detail?.credits.cast.slice(0, 8) ?? [];
  const runtime = detail?.runtime
    ? `${Math.floor(detail.runtime / 60)}h ${detail.runtime % 60}m`
    : null;

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick} role="dialog" aria-modal="true">
      <div className="modal" ref={dialogRef}>
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>

        {loading && (
          <div className="modal-loading">
            <div className="spinner" />
          </div>
        )}

        {error && <div className="modal-error">{error}</div>}

        {detail && (
          <div className="modal-content">
            <div className="modal-poster">
              {detail.poster_path ? (
                <img
                  src={posterUrl(detail.poster_path, 'w500')}
                  alt={`${detail.title} poster`}
                />
              ) : (
                <div className="modal-no-poster">No Image</div>
              )}
            </div>

            <div className="modal-info">
              <h2 className="modal-title">{detail.title}</h2>

              {detail.tagline && (
                <p className="modal-tagline">"{detail.tagline}"</p>
              )}

              <div className="modal-meta">
                {detail.release_date && (
                  <span>{detail.release_date.slice(0, 4)}</span>
                )}
                {runtime && <span>{runtime}</span>}
                {detail.vote_average > 0 && (
                  <span className="modal-rating">
                    ★ {detail.vote_average.toFixed(1)}
                    <span className="modal-vote-count">({detail.vote_count.toLocaleString()})</span>
                  </span>
                )}
              </div>

              {detail.genres.length > 0 && (
                <div className="modal-genres">
                  {detail.genres.map((g) => (
                    <span key={g.id} className="genre-tag">{g.name}</span>
                  ))}
                </div>
              )}

              {detail.overview && (
                <div className="modal-section">
                  <h3>Overview</h3>
                  <p>{detail.overview}</p>
                </div>
              )}

              {director && (
                <div className="modal-section">
                  <h3>Director</h3>
                  <p>{director.name}</p>
                </div>
              )}

              {topCast.length > 0 && (
                <div className="modal-section">
                  <h3>Cast</h3>
                  <div className="cast-grid">
                    {topCast.map((member) => (
                      <div key={member.id} className="cast-member">
                        {member.profile_path ? (
                          <img
                            src={profileUrl(member.profile_path, 'w185')}
                            alt={member.name}
                          />
                        ) : (
                          <div className="cast-no-photo" />
                        )}
                        <p className="cast-name">{member.name}</p>
                        <p className="cast-character">{member.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
