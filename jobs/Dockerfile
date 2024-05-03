FROM node:20-alpine as base
WORKDIR /app

# install dependencies into temp directory
# this will cache them and speed up future builds
FROM base AS install
RUN mkdir -p /temp/dev

COPY jobs/package.json /temp/dev/jobs/
COPY web/package.json /temp/dev/web/
COPY drizzle/package.json /temp/dev/drizzle/
COPY package.json package-lock.json /temp/dev/

RUN cd /temp/dev && npm install

ENV NODE_ENV=production

# copy production dependencies and source code into final image
FROM base AS release
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=install /temp/dev/jobs/node_modules jobs/node_modules
COPY --from=install /temp/dev/node_modules node_modules
COPY . .

RUN mkdir -p /app/jobs/public
RUN chown -R nextjs:nodejs /app/jobs/public/


# run the app
USER nextjs
EXPOSE 4444

WORKDIR /app/jobs

CMD npm run start
