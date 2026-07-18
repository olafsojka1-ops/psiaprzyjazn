FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY frontend/package*.json ./frontend/

# Install dependencies
RUN npm install
RUN cd frontend && npm install && cd ..

# Copy application code
COPY . .

# Build frontend
RUN cd frontend && npm run build && cd ..

# Expose ports
EXPOSE 5000 3000

# Start application
CMD ["node", "server.js"]
