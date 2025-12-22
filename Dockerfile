# Multi-stage Dockerfile — builder + runtime

# Builder stage
FROM node:latest-alpine AS builder
WORKDIR /app

# copy package manifests and lockfiles first for better caching
COPY package*.json ./
COPY package-lock.json yarn.lock pnpm-lock.yaml* ./

# install dependencies (includes dev deps required for build)
RUN npm ci

# copy source and build
COPY . .
RUN npm run build

# Runtime stage
FROM nginx:latest-alpine AS runtime

# ensure default html directory is clean, then copy build output
RUN rm -rf /usr/share/nginx/html/*
COPY --from=builder /app/dist /usr/share/nginx/html

# nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost/ || exit 1

CMD ["nginx","-g","daemon off;"]
