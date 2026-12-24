# Manyfactor web client

Use Node 20.19.6 (`nvm use`) and run `npm ci`. Start
[manyfactor-api](../manyfactor-api/README.md), then run `npm run dev`.
Vite forwards `/api/v1` directly to `http://127.0.0.1:3001`.
Set `API_ORIGIN` in the shell before starting Vite to change that target.

Run `npm run typecheck` for JavaScript type checking and `npm test` for
Vitest. The UI tests render React in jsdom and use MSW to handle HTTP
requests. They need no running API. Use `npm test -- flows` for the
profile and enrollment flows.

## Production

Run `npm run build` and serve `dist/` at the site root. Route
`/api/v1/*` to manyfactor-api before applying the SPA fallback to
`index.html`. Preserve the request path and the `x-access-token` header
in both directions. The browser uses same-origin URLs in every environment.
