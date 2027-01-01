# syntax=docker/dockerfile:1
# Debian rather than Alpine: sharp and Next ship glibc binaries for arm64 (the Raspberry Pi).
FROM node:22-slim AS build
WORKDIR /app
RUN npm install -g pnpm@10
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
# The build reads Supabase to prerender the pages. Next copies .env into the standalone output: removed in the same
# step, so no secret is left in an image layer.
RUN --mount=type=secret,id=env,target=/app/.env pnpm build && rm -f .next/standalone/.env

FROM node:22-slim
WORKDIR /app
# Docker sets HOSTNAME to the container id, and the Next server would listen on that address only.
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
