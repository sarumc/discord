FROM docker.io/denoland/deno:alpine

WORKDIR /usr/src/app

COPY . .

ARG TOKEN
ARG RCON_PASS
ARG DB_USER
ARG DB_PASS
ARG DB_NAME

ENV TOKEN=${TOKEN}
ENV RCON_PASS=${RCON_PASS}
ENV DB_USER=${DB_USER}
ENV DB_PASS=${DB_PASS}
ENV DB_NAME=${DB_NAME}

RUN deno install
ENTRYPOINT ["deno", "task", "run", "token=${TOKEN}", "rconPass=${RCON_PASS}", "dbUser=${DB_USER}", "dbPass=${DB_PASS}", "dbName=${DB_NAME}"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD deno eval "console.log('Health check');"
