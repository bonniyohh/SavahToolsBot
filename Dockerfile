FROM node:20-slim

# Install system dependencies needed for sharp, canvas, and pdf tools
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    libcairo2-dev \
    libpango1.0-dev \
    libjpeg-dev \
    libgif-dev \
    librsvg2-dev \
    libpixman-1-dev \
    pkg-config \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy source
COPY . .

# Create required directories
RUN mkdir -p data temp

# Expose port (Railway assigns PORT env var)
ENV PORT=3000

CMD ["node", "src/index.js"]
