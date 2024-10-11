FROM node:20-alpine as base
WORKDIR /app

# install dependencies into temp directory
# this will cache them and speed up future builds
FROM base AS install
RUN mkdir -p /temp/dev

RUN apk add --no-cache \
    build-base \
    cairo-dev \
    pango-dev \
    jpeg-dev \
    giflib-dev \
    librsvg-dev

COPY jobs/package.json /temp/dev/jobs/
COPY web/package.json /temp/dev/web/
COPY db/package.json /temp/dev/db/
COPY actions/package.json /temp/dev/actions/
COPY package.json package-lock.json* /temp/dev/

RUN cd /temp/dev && npm install --verbose

ENV NODE_ENV=production

# copy production dependencies and source code into final image
FROM base AS release
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 hono

RUN apk add --no-cache \
    build-base \
    cairo-dev \
    pango-dev \
    jpeg-dev \
    giflib-dev \
    librsvg-dev

COPY --from=install /temp/dev/node_modules node_modules
COPY . .

# run the app
USER hono
EXPOSE 4444

WORKDIR /app/jobs

CMD npm run start
