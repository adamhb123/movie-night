# Movie Night

A movie browsing app built on the [TMDB API](https://developer.themoviedb.org/docs/getting-started).

## Running locally

**Prerequisites:** Node.js 18+ and a [TMDB Read Access Token](https://developer.themoviedb.org/docs/getting-started).

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` in the project root and add your token:
   ```
   VITE_TMDB_API_KEY=your_read_access_token_here
   ```

3. Start the dev server:
   ```bash
   npm run dev
   ```

The app will be available at `http://localhost:5173`.

## Stack decisions

**React + TypeScript** — React’s component model maps cleanly onto the UI (card grid, modal, search bar as isolated pieces), and TypeScript catches TMDB response shape mismatches at compile time rather than at runtime.

**Vite** — Near-instant HMR during development with no configuration overhead. The `VITE_` env var prefix gives a built-in, safe way to expose the API token to the browser bundle without a custom Webpack setup.

**No UI library or state manager** — The app is small enough that plain React state handles everything without the overhead of Redux, Zustand, or a component library. CSS custom properties handle theming, and a handful of focused CSS files replace utility-class frameworks like Tailwind.

**Fetch (native) instead of axios/react-query** — A thin wrapper around `fetch` is sufficient for a read-only API with no caching requirements and no mutations. Adding react-query would be the right call if the app grew to need background refetching or shared cache across routes.

---

### Original exercise brief

Build a small “Movie Night” web app using the free TMDB API. At a minimum the app should:

- Display a browsable list or grid of movies
- Allow users to click into a movie to view details (overview, cast, rating, etc.)
