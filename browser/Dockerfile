FROM node:20-alpine as base
WORKDIR /app

# install dependencies into temp directory
# this will cache them and speed up future builds
FROM base AS install
RUN mkdir -p /temp/dev

COPY browser/package.json /temp/dev/browser/
COPY db/package.json /temp/dev/db/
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

ENV NODE_ENV=production
RUN cd /temp/dev && npm install --verbose

# copy production dependencies and source code into final image
FROM zenika/alpine-chrome:with-playwright AS release
WORKDIR /app

COPY --from=install /temp/dev/browser/node_modules browser/node_modules
COPY --from=install /temp/dev/node_modules node_modules
COPY . .

# run the app
EXPOSE 4446

WORKDIR /app/browser

CMD npm run start
