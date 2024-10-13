FROM node:20-alpine as base
WORKDIR /app

# install dependencies into temp directory
# this will cache them and speed up future builds
FROM base AS install
RUN mkdir -p /temp/dev

COPY ws/package.json /temp/dev/ws/
COPY package.json package-lock.json* /temp/dev/
# since we have shared node_modules so canvas from jobs
# must be installed in every service
# cyka
RUN apk add --no-cache \
  build-base \
  cairo-dev \
  pango-dev \
  jpeg-dev \
  giflib-dev \
  librsvg-dev

RUN cd /temp/dev && npm install --verbose

ENV NODE_ENV=production

# copy production dependencies and source code into final image
FROM base AS release
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 hono

COPY --from=install /temp/dev/ws/node_modules ws/node_modules
COPY --from=install /temp/dev/node_modules node_modules
COPY . .

# run the app
USER hono
EXPOSE 4445

WORKDIR /app/ws

CMD npm run start
