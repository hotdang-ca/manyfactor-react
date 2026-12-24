# Manyfactor web client

Use Node 26, the same major version as the API. With nvm, run:

```sh
nvm install
nvm use
npm ci
```

npm checks the Node version automatically. If it reports a version mismatch,
run `nvm use` from this directory before retrying.

Start
[manyfactor-api](../manyfactor-api/README.md), then run `npm run dev`.
Vite forwards `/api/v1` directly to `http://127.0.0.1:3001`.
Set `API_ORIGIN` in the shell before starting Vite to change that target.

## Checks

Run `npm run check` before pushing. It runs `npm run lint` (ESLint),
`npm run typecheck` (JavaScript type checking), `npm test` (Vitest) and
`npm run build` in order. CI runs the same checks after a clean install
and scans for secrets on pushes and pull requests.

The UI tests render React in jsdom and use MSW to handle HTTP
requests. They need no running API. Use `npm test -- flows` for the
profile and enrollment flows.

## Production

Run `npm run build` and serve `dist/` at the site root. Route
`/api/v1/*` to manyfactor-api before applying the SPA fallback to
`index.html`. Preserve the request path and the `x-access-token` header
in both directions. The browser uses same-origin URLs in every environment.
