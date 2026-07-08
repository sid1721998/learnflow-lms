---
name: MUI icons Vite pre-bundling
description: How to correctly use @mui/icons-material with Vite, including renamed icons in v9
---

## Icon renames in MUI v9

Some commonly expected icon names changed in MUI icons v9:
- `CheckCircleOutline` → `CheckCircleOutlined` (add 'd' suffix)

**Why:** MUI v9 standardized icon naming to follow the `{Name}{Variant}` convention where variant is always a full suffix word.

## Vite pre-bundling fix

`@mui/icons-material` barrel imports can cause Vite pre-bundler to miss named exports.

**How to apply:** Add these to `vite.config.ts` `optimizeDeps.include`:
```ts
optimizeDeps: {
  include: [
    '@mui/material',
    '@mui/icons-material',
    '@emotion/react',
    '@emotion/styled',
  ],
}
```

This forces Vite to pre-bundle these packages together and correctly expose all named exports.
