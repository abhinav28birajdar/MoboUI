FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install global expo-cli and create a base project to cache dependencies
RUN npm install -g create-expo-app
RUN npx create-expo-app@latest my-app --yes
WORKDIR /app/my-app

# Expose web port
EXPOSE 8081

# Command to run the expo server on web
CMD ["npx", "expo", "start", "--web", "--port", "8081", "--host", "0.0.0.0", "--clear"]
