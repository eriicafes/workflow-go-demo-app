# Go workflow demo

A Next.js app whose API routes and durable workflow are written in Go. It uses
Next.js's experimental [`route.go`](https://nextjs.org/docs/app/api-reference/file-conventions/route-go)
handlers and [go-workflow](https://github.com/eriicafes/go-workflow).

An order goes through a 3 second fraud check, reserves stock, waits for you to
approve or decline it, then charges the card and ships. The first charge fails
on purpose, to show a step being retried.

The shop at `/` places orders, `/orders` lists them by status, and
`/orders/[id]` follows an order's progress stream and takes its approval.

## Layout

| Path | Contents |
| --- | --- |
| `internal/orders` | The `FulfilOrder` workflow and its steps |
| `app/api/orders/**/route.go` | Starts, lists, reads, streams and approves orders |
| `app/page.tsx`, `app/orders` | The shop, the list of orders and an order's page |
| `components/ui` | shadcn-style components on Tailwind, themed in `app/globals.css` |
| `lib/api.ts` | The pages' JSON requests to the routes |
| `internal/world` | The World the routes use: Vercel's in a deployment, the Local World elsewhere |
| `internal/respond` | The routes' JSON responses |
| `dev` | Runs the workflows on a Local World, with its data in `.workflow-data`, beside Next.js |
| `vercel.ts` | Builds the functions that run the workflows on Vercel |

## Running

Needs Go 1.26 or newer, Node and pnpm.

```sh
pnpm install
go run ./dev
```

Open http://localhost:3000. The Local World listens on port 9100.

For a production build on your machine, run the Local World beside it:

```sh
pnpm build
pnpm localworld
pnpm start
```

## Deploying

`withWorkflow` in `vercel.ts` adds go-workflow's build step after the Next.js
build. It writes the flow function, which Vercel Queues calls to run the
workflows, and the webhook function.

The API has no authentication, so add some before you share a deployment.
