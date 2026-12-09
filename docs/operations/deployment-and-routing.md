# Deployment and routing lessons

This document records the deployment lessons from moving Newsboy out of Labs and
removing Labs' legacy game URLs. Future agents should treat these rules as part
of the deployment contract, not as optional troubleshooting advice.

## Newsboy we missed

The failures were distributed across several boundaries:

1. **Application tests passed, but the public route was not verified.** The
   redirect loader had unit coverage, but the test supplied `NEWSBOY_APP_URL`
   directly. It did not prove that the production Labs service had the right
   variable, that the deployed build contained the route, or that
   `ponti.io` returned the expected `Location` header.
2. **The deploy context was assumed rather than checked.** The app now builds
   from the repository root as a standalone package. A successful workflow
   submission is not evidence that Fly completed the application deploy.
3. **Environment variables drifted.** The code used `NEWSBOY_APP_URL`, while
   the hosting provider also contained the stale `NEWSBOY_APP_ORIGIN` pointing
   at an old provider hostname. There was no checked-in inventory saying which variable
   each runtime actually consumes, which made the stale value difficult to
   identify.
4. **Hominem owns database migrations.** Labs must not migrate Hominem's
   production database. Hominem owns schema validation and production
   migrations; Labs CI validates and deploys the application only.
5. **Route configuration errors appeared only in CI.** React Router assigns IDs
   from route definitions. Reusing the same route module for two routes created
   a duplicate route ID, even though the TypeScript source looked reasonable.
   Generated route/type checks must be treated as part of route editing.

## Contracts to preserve

### URL and environment contract

- Newsboy's own repository owns its server environment schema.
- Labs' browser-facing links to the standalone Newsboy app use the fixed public
  URL `https://newsboy.ponti.io` in `app/data/game.ts`.
- Production value is `https://newsboy.ponti.io`.
- Local examples use `https://newsboy.lvh.me`; portless overrides the Newsboy
  runtime return origin with its worktree-specific `PORTLESS_URL`.
- Do not derive these URLs from `NODE_ENV`, hard-code a provider hostname, or
  introduce a second similarly named variable without updating the owning env
  schema and this document.
- After changing a URL variable, inspect the deployed service's variables and
  make a request to the public domain. A local `.env.example` is not evidence
  that the production service is configured.

### Routing contract

- Newsboy owns the game UI, game API, auth return handling, and game persistence.
- Labs does not proxy or recreate Newsboy routes and registers no legacy game
  entry points; the `/games/realitea` and `/games/newsboy` redirects were removed.
  Links to the game go to `https://newsboy.ponti.io`.
- A route module reused by multiple React Router paths needs distinct route IDs.
- `tz` is not a supported query parameter. Timezone state is transported in the
  `newsboy_timezone` cookie and invalid or missing values resolve to `UTC`.

### Fly build contract

Before changing a deploy workflow, inspect all three together:

- the service Dockerfile;
- the service's `fly.toml`;
- `.github/workflows/reusable-fly-deploy.yml` and its caller.

The Labs Dockerfile and `fly.toml` live at the repository root. The reusable
workflow uses this root build context and runs `flyctl deploy --remote-only`
with an app-scoped `FLY_API_TOKEN`. `fly.toml` selects the existing
`hominem-labs` Fly app. Newsboy's independent repository owns its own Docker
build and deployment configuration.

### Down pages (Labs-hosted)

The "we're down" pages live in Labs, not on Cloudflare Workers. They moved
here from the standalone `hominem-down-pages` Workers so a Cloudflare exit
doesn't strand them. Source of truth is this repo:

| Route | Page | Behaviour (mirrors the old Workers) |
| --- | --- | --- |
| `/down/ponti` | `ponti.io` notice | 503 + `Retry-After: 3600`, `no-store` |
| `/down/api` | `api.ponti.io` notice | Browsers get the HTML 503; everything else gets a 503 JSON body (`service_unavailable`) with open CORS; `OPTIONS` → 204 |
| `/down/newsboy` | `newsboy.ponti.io` notice | Static HTML, 200 |

HTML lives in `app/lib/server/down-pages/*.html` (imported raw by
`app/routes/down.*.ts`); Newsboy's logo/favicon are static files under
`public/down-assets/newsboy/` (kept out of `public/down/` so the static
server's directory redirect doesn't shadow the `/down/newsboy` route).
Covered by `app/routes/down.test.ts`.

Labs serving `/down/*` only helps while Labs itself is up, so the routes
double as host-based down pages for incident DNS flips:

- **Catch-all (`routes/down.catchall.ts`, registered last):** when
  `api.ponti.io` or `newsboy.ponti.io` DNS points at the `hominem-labs` Fly
  app, every path on that host serves the matching down page. Other hosts
  keep normal Labs 404 handling.
- **`DOWN_PAGE` kill-switch (`app/entry.server.tsx`):** setting
  `DOWN_PAGE=ponti|api|newsboy` (e.g. `flyctl secrets set DOWN_PAGE=ponti
  -a hominem-labs`) short-circuits every request to that page before any
  rendering. This is the `ponti.io` switch, since Labs itself owns that
  host's routes. Unset the secret to restore normal serving.

The operator procedure for flipping DNS/third-party records and rolling
back lives in the `ponti-down-pages` skill. Do not resurrect the Workers —
if Cloudflare is the incident, they are part of it.

### Labs production origin

Labs is served at `https://ponti.io` by the `hominem-labs` Fly app. The Fly
certificate and Cloudflare-routed public origin must both resolve to this app.
Verify the public entry point after deployment with:

```sh
curl -sS -D - -o /dev/null https://ponti.io/
```

### CI and deployment ordering contract

The production sequence is:

```text
GitHub native `paths` filter matches
  -> Labs CI and build succeed
  -> Labs deploy
```

- Labs Actions do not run database migrations. Hominem owns database migration
  validation and deployment.
- The Labs deploy job requires successful app CI and build. Newsboy's
  independent deployment workflow is maintained in its own repository.
- Production scope is selected by GitHub's native `on.push.paths` filter. There
  is no repository-specific changed-file script.

## Required verification for future changes

### Before commit

- Run the root app typecheck and relevant tests.
- Run the generated route/typecheck command when editing React Router routes.
- Run `actionlint` and inspect workflow `workflow_run` SHA handling when editing
  Actions.
- Confirm `git diff --check` is clean.
- For deploy changes, verify the Dockerfile paths and build context from the
  repository root.

### After CI and deployment

Check the complete chain, in order:

1. CI is green for the intended commit SHA.
2. The expected Labs Fly deployment exists for that same SHA and the deployed
   machines pass their health checks.
3. `https://ponti.io/` returns the expected status, headers, and content.
4. Labs registers no legacy game redirects; `/games/realitea` and
   `/games/newsboy` return 404 (the remaining `/games/*` routes — Cards,
   Tetris — are Labs-owned experiments).
5. When changing Newsboy links, verify the configured destination points to
   `https://newsboy.ponti.io` and responds successfully.

## Diagnostic order

When a public game link fails, diagnose from the outside inward:

1. Inspect the public response's status and `Location` header.
2. Inspect the deployed service's environment variables without printing
   secrets.
3. Check the Fly deployment status and build logs for the exact commit.
4. Compare `fly.toml` and the workflow's deploy context with the Dockerfile's
   required files.
5. Only then debug route code, loaders, or database behavior.

This order prevents spending time changing application code when the request is
still being served by an old deployment or the new deployment never built.
