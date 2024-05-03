FROM node:19

# Set workdir:
WORKDIR /usr/src/app

# Install deps:
COPY package*.json ./
RUN npm install

# Give permissions to starting script
RUN chmod +x ./start.sh

# Copy all files:
COPY ../scripts .

CMD ["./start.sh"]