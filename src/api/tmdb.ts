import type { MovieDetail, MovieListResponse, PersonResult } from '../types';

const BASE_URL = 'https://api.themoviedb.org/3';
const TOKEN = import.meta.env.VITE_TMDB_API_KEY as string;

async function fetchTMDB<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`);
  for (const [key, val] of Object.entries(params)) {
    url.searchParams.set(key, String(val));
  }
  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  if (!res.ok) throw new Error(`TMDB API error: ${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export async function getPopularMovies(year: number, page = 1): Promise<MovieListResponse> {
  return fetchTMDB('/discover/movie', {
    sort_by: 'popularity.desc',
    primary_release_year: year,
    page,
  });
}

export async function searchMoviesByTitle(query: string, year?: string, page = 1): Promise<MovieListResponse> {
  const params: Record<string, string | number> = { query, page };
  if (year) params.year = year;
  return fetchTMDB('/search/movie', params);
}

export async function discoverByPerson(personId: number, year?: string, page = 1): Promise<MovieListResponse> {
  const params: Record<string, string | number> = {
    sort_by: 'popularity.desc',
    with_people: personId,
    page,
  };
  if (year) params.primary_release_year = year;
  return fetchTMDB('/discover/movie', params);
}

export async function discoverByYear(year: string, page = 1): Promise<MovieListResponse> {
  return fetchTMDB('/discover/movie', {
    sort_by: 'popularity.desc',
    primary_release_year: year,
    page,
  });
}

export async function searchPeople(query: string): Promise<PersonResult[]> {
  const res = await fetchTMDB<{ results: PersonResult[] }>('/search/person', { query });
  return res.results.slice(0, 6);
}

export async function getMovieDetails(id: number): Promise<MovieDetail> {
  return fetchTMDB(`/movie/${id}`, { append_to_response: 'credits' });
}

export function posterUrl(path: string | null, size = 'w342'): string {
  if (!path) return '';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function profileUrl(path: string | null, size = 'w185'): string {
  if (!path) return '';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}
