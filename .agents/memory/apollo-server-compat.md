---
name: Apollo Server version compatibility
description: Which Apollo Server and Apollo Client versions work with the current stack
---

## Apollo Server

Apollo Server 5 (2024+) dropped the `@apollo/server/express4` subpath export (`expressMiddleware`). 
Use `@apollo/server@^4` which includes the express4 integration at `@apollo/server/express4`.

**Why:** Apollo Server 5 moved express integration to separate packages (`@as-integrations/*`) but those are not yet widely tested with this stack.

**How to apply:** When installing `@apollo/server`, pin to `^4` or check changelog before upgrading to v5.

Also: add `@apollo/server` and `@apollo/server/*` to esbuild externals so subpath exports aren't bundled:
```js
external: ["@apollo/server", "@apollo/server/*", "graphql"]
```

## Apollo Client

Apollo Client 4 (2024+) requires `rxjs` as a peer dependency and moved React hooks (`useQuery`, `useMutation`, `useApolloClient`) to `@apollo/client/react` subpath — this breaks Vite's pre-bundler which expects named exports from the barrel.

**Why:** Apollo Client v4 uses rxjs Observable instead of zen-observable, and restructured exports.

**How to apply:** Use `@apollo/client@^3` for Vite projects. If using v4, install `rxjs` and import hooks from `@apollo/client/react`, not the main entry.
