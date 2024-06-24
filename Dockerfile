FROM node:19

# Set workdir:
WORKDIR /usr/src/app

# Copy all files:
COPY ..  .
RUN npm install

CMD ["npm", "start"]