FROM node:20

WORKDIR /app

COPY . .

RUN npm i

EXPOSE 3132

WORKDIR /app/orb

RUN npm i

CMD npm run start
