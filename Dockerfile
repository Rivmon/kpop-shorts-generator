# Base image with Node.js and Chromium dependencies for Remotion
FROM node:20-bookworm-slim

# Install system dependencies for Chromium and audio synthesis
RUN apt-get update && apt-get install -y \
    chromium \
    ffmpeg \
    fonts-noto-cjk \
    ca-certificates \
    curl \
    && rm -rf /var/lib/apt/lists/*

ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./
RUN npm ci

# Copy project source
COPY . .

# Run build verification
RUN npm run build
RUN npm test

EXPOSE 3000

CMD ["npm", "run", "studio"]
