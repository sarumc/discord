FROM denoland/deno:alpine

WORKDIR /usr/src/app

COPY . .

CMD ["deno", "task", "run"]