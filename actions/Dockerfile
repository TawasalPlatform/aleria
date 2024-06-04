FROM node:20-alpine as base
WORKDIR /app

# install dependencies into temp directory
# this will cache them and speed up future builds
FROM base AS install
RUN mkdir -p /temp/dev

COPY actions/package.json /temp/dev/actions/
COPY web/package.json /temp/dev/web/
COPY db/package.json /temp/dev/db/
COPY package.json package-lock.json* /temp/dev/

RUN cd /temp/dev && npm install --verbose

ENV NODE_ENV=production

# copy production dependencies and source code into final image
FROM base AS release
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 hono

COPY --from=install /temp/dev/actions/node_modules actions/node_modules
COPY --from=install /temp/dev/node_modules node_modules
COPY . .

# run the app
USER hono
EXPOSE 4444

WORKDIR /app/actions

CMD npm run start
