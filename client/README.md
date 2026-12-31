# Setup (Node 20.11+, PostgreSQL)
1. Copy .env.example to .env and fill it in (a hosted Postgres such as Neon or Supabase works).
2. npm install
3. npm run dev, then open http://localhost:5173

## Deploy
One service: leave VITE_API_URL empty, set CLIENT_ORIGIN to your site URL, run `npm install && npm run build`, start with `npm start`.
Separate: set VITE_API_URL to the backend URL when building the frontend (publish dist/), and CLIENT_ORIGIN to the frontend URL on the backend.
Run one server instance (live sync is in memory).

## Licensed versions
Get a key at https://api.bible, request the translations you need, set API_BIBLE_KEY, and follow their terms (attribution, usage reporting, caching limits).
