FROM docker.io/denoland/deno:alpine

WORKDIR /usr/src/app

COPY . .

ENV TOKEN="blank"
ENV RCON_PASS="blank"

RUN deno install
ENTRYPOINT ["deno", "task", "run", "token=${TOKEN}", "rconPass=${RCON_PASS}"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD deno eval "console.log('Health check');"
