FROM docker.io/denoland/deno:alpine

WORKDIR /usr/srcresources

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

RUN jq '.token = "my_secret_token" |
        .rcon.password = "rcon_pass" |
        .database.user = "db_user" |
        .database.password = "db_pass" |
        .database.name = "db_name"' resources/config.json > resources/config.tmp && mv resources/config.tmp resources/config.json

RUN deno cache main.ts

RUN deno install
ENTRYPOINT ["deno", "task", "run"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD deno eval "console.log('Health check');"
