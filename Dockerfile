FROM node:19

# Set workdir:
WORKDIR /usr/src/app

# Copy all files:
COPY ..  .

CMD ["deno", "task", "run"]