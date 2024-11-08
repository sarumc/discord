FROM denoland/deno:alpine

WORKDIR /usr/src/app

COPY . .

CMD ["deno", "task", "run"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD deno eval "console.log('Health check');"