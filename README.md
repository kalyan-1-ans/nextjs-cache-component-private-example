# Jura · Cache Components Private

A Jira-style project and sprint demo that uses Server Components for reads, Server Actions for writes, and `use cache: private` for authenticated workspace data. This is the browser-cache comparison for `nextjs-server-action-example`.

## Run

Use Node.js 24 (`nvm use`), then:

```bash
npm ci
npm run db:setup
npm run dev
```

Open http://localhost:3000 and log in with **`johndoe` / `Summertime2025`**. Other seeded accounts use the same password. `db:setup` creates a local `.env`, SQLite database, migrations, and seed data. Keep `.env` and `prisma/dev.db` local.

For another port, update `AUTH_URL` in `.env` and pass `--port` to `npm run dev`.

## Cache behavior

Private cached data is held in the browser router for the default five-minute stale period. It does not persist across full page reloads or live in a shared server cache. The first visit and a cold/expired navigation still read from the server.

The tag formats in `src/server/cache-tags.ts` are:

- `user:<userId>:profile` — profile and account name
- `user:<userId>:projects` — owned and associated dashboard projects
- `user:<userId>:notifications` — notification list and unread state
- `project:<projectId>:workspace` — project details, issues, sprints, and members

Successful Server Actions use `updateTag()` to refresh affected data immediately. `revalidateTag()` is not used; this demo has no external update path.

## Compare navigation

Both apps add a **1-second delay** before content queries. Run them on separate ports, use the same seeded account, and navigate between the dashboard and project pages. After a page has loaded, in-app revisits within five minutes should reuse the private browser cache. A full reload clears that cache. Use `npm run build` and `npm start` to compare production behavior.

## Architecture and commands

Actions authenticate and validate writes; server-only services own Prisma access and membership checks. Jotai tracks dialog selection, and TanStack Form with Zod handles forms.

```bash
npm run lint
npm run format:check
npm run typecheck
npm run build
npm start
npm run db:setup
npm run db:studio
```

The app uses Next.js 16, React 19, Prisma 7, SQLite, Auth.js credentials, Tailwind CSS, and TypeScript. No unit or E2E test suite is included.
