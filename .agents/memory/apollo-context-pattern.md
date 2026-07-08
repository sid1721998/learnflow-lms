---
name: Apollo Client useApolloClient in context
description: Correct pattern for using Apollo client inside a React context provider
---

## Pattern

Do NOT use `useApolloClient()` hook inside an AuthContext provider component, even when it's a child of `ApolloProvider`. The hook call causes issues when the context is used before the Apollo provider fully mounts.

**Why:** `useApolloClient` is a React hook that relies on React's context system. When called inside a provider that is itself a child of ApolloProvider, the initialization order can cause "client is not defined" errors during SSR or fast refresh.

**How to apply:**
1. Create `src/apolloClient.ts` that exports a singleton `apolloClient` instance
2. Import this module in both `App.tsx` (for `ApolloProvider client={apolloClient}`) and in `AuthContext.tsx` (for direct use)
3. Remove the `useApolloClient()` call from the AuthContext

```ts
// src/apolloClient.ts
export const apolloClient = new ApolloClient({ link: authLink.concat(httpLink), cache: new InMemoryCache() });

// src/App.tsx
import { apolloClient } from './apolloClient';
<ApolloProvider client={apolloClient}>...</ApolloProvider>

// src/context/AuthContext.tsx
import { apolloClient } from '../apolloClient';
// use apolloClient.query(...) directly
```
