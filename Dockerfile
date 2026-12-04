FROM oven/bun:1.4.5-alpine

WORKDIR /app

COPY package.json ./
COPY bun.lock ./
COPY tsconfig.json ./
COPY src ./

RUN bun install

USER bun

CMD [ "bun", "dev" ]
