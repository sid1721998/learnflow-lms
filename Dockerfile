# ─── Stage 1: Build frontend ───────────────────────────────────────────────
FROM node:20-alpine AS frontend-builder

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy workspace config
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY lib/ ./lib/
COPY artifacts/learnflow/ ./artifacts/learnflow/
COPY artifacts/learnflow/package.json ./artifacts/learnflow/

RUN pnpm install --frozen-lockfile

RUN pnpm --filter @workspace/learnflow run build

# ─── Stage 2: Build backend ────────────────────────────────────────────────
FROM node:20-alpine AS backend-builder

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY lib/ ./lib/
COPY artifacts/api-server/ ./artifacts/api-server/

RUN pnpm install --frozen-lockfile

RUN pnpm --filter @workspace/api-server run build

# ─── Stage 3: Production image ─────────────────────────────────────────────
FROM node:20-alpine AS production

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy backend production deps
COPY --from=backend-builder /app/pnpm-workspace.yaml /app/pnpm-lock.yaml /app/package.json ./
COPY --from=backend-builder /app/lib/ ./lib/
COPY --from=backend-builder /app/artifacts/api-server/package.json ./artifacts/api-server/
COPY --from=backend-builder /app/artifacts/api-server/dist/ ./artifacts/api-server/dist/

RUN pnpm install --frozen-lockfile --prod

# Copy frontend static build
COPY --from=frontend-builder /app/artifacts/learnflow/dist/ ./public/

# Copy backend node_modules for externalized packages (Apollo, graphql)
COPY --from=backend-builder /app/artifacts/api-server/node_modules/ ./artifacts/api-server/node_modules/

# Install a simple static file server for the frontend
RUN npm install -g serve

EXPOSE 8080 3000

# Start both services
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

CMD ["./docker-entrypoint.sh"]
