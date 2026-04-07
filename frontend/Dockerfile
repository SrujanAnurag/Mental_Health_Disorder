# frontend/Dockerfile

# Base Image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy Package Files
COPY frontend/package*.json ./

# Install Dependencies
RUN npm install

# Copy Source Code
COPY frontend/ .

# Build Application
RUN npm run build

# Expose Port
EXPOSE 3000

# Run Application
CMD ["npm", "start"]
