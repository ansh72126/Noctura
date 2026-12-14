
# Use Node.js 22 LTS
FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm ci --omit=dev

# Copy application source
COPY . .

ENV NODE_ENV=production

EXPOSE 5000

CMD ["node", "server.js"]
