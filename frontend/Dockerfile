# Frontend build stage
FROM node:20-alpine AS build

WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application
COPY . .

# Build the React app (production build)
RUN npm run build

# Frontend serve stage
FROM node:20-alpine

WORKDIR /app

# Install a lightweight HTTP server for serving static files
RUN npm install -g serve

# Copy the build output from the build stage
COPY --from=build /app/build ./build

# Expose port 3000
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start the app (serve the build output)
CMD ["serve", "-s", "build", "-l", "3000"]
