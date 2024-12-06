FROM docker.io/denoland/deno:alpine

WORKDIR /usr/src/app

COPY . .

ENV TOKEN="blank"
ENV RCON_PASS="blank"

ENV DB_USER="blank"
ENV DB_PASS="blank"
ENV DB_NAME="blank"

RUN deno install
ENTRYPOINT ["deno", "task", "run", "token=${TOKEN}", "rconPass=${RCON_PASS}", "dbUser=${DB_USER}", "dbPass=${DB_PASS}", "dbName=${DB_NAME}"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD deno eval "console.log('Health check');"
