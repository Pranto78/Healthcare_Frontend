# Healthcare & Diagnostic Center: Frontend

Next.js website. The API is in
[Healthcare_Backend](https://github.com/Pranto78/Healthcare_Backend).

## Run it locally

You need Node.js 24 and the backend running on port 4000.

1. `npm install`
2. Copy `.env.example` to `.env.local`
3. `npm run dev`, then open http://localhost:3000

The browser only talks to this website. Requests to `/api` are forwarded to `BACKEND_URL`.

## Checks

`npm run build`, `npm run lint` and `npm run typecheck`
