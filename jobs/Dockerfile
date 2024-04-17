# syntax=docker/dockerfile:1.3.1
# use the official Bun image
# see all versions at https://hub.docker.com/r/oven/bun/tags
FROM oven/bun:1.1 as base
WORKDIR /app

# install dependencies into temp directory
# this will cache them and speed up future builds
FROM base AS install
RUN mkdir -p /temp/dev

# RUN --mount=target=/var/lib/apt/lists,type=cache,sharing=locked \
#     --mount=target=/var/cache/apt,type=cache,sharing=locked \
#     rm -f /etc/apt/apt.conf.d/docker-clean \
#     && apt-get update && apt-get install -y build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev

COPY jobs/package.json jobs/bun.lockb /temp/dev/jobs/
COPY web/package.json web/bun.lockb /temp/dev/web/
COPY drizzle/package.json drizzle/bun.lockb /temp/dev/drizzle/
COPY package.json bun.lockb /temp/dev/

RUN cd /temp/dev && bun install --frozen-lockfile

# install with --production (exclude devDependencies)
RUN mkdir -p /temp/prod
COPY . /temp/prod/
RUN cd /temp/prod && bun install --frozen-lockfile --production

ENV NODE_ENV=production

# copy production dependencies and source code into final image
FROM base AS release
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=install /temp/dev/node_modules node_modules
COPY . .

RUN mkdir -p /app/jobs/public
RUN chown -R nextjs:nodejs /app/jobs/public/

# run the app
USER nextjs
EXPOSE 4444
ENTRYPOINT [ "bun", "run", "jobs/src/index.ts" ]
