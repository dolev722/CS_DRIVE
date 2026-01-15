# Stage 1: Build React application
FROM node:18 AS react-builder
WORKDIR /build

# Copy and install React dependencies
COPY client/package*.json ./
RUN npm install

# Copy React source and build
COPY client/ ./
RUN npm run build

# Stage 2: Setup Express server with built React files
FROM node:18
WORKDIR /app

# Install Express dependencies
COPY web-server/package*.json ./
RUN npm install

# Copy Express server code
COPY web-server/ ./

# Copy built React files from stage 1
COPY --from=react-builder /build/build ./client/build

EXPOSE 3000
CMD ["node", "app.js"]