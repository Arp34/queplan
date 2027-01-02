# Imagen del frontend en dos etapas. Se compila con la RAÍZ del repo como contexto
# (docker build -f frontend/Dockerfile .) porque también necesita deploy/Caddyfile.
# 1) build: compila React con Vite a dist/
# 2) runtime: Caddy sirve dist/ y reenvía /api al backend; no queda Node ni el código fuente

FROM node:24-alpine AS build
WORKDIR /app
# Primero solo package*.json: si no cambian, Docker reutiliza la capa de npm ci
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM caddy:2-alpine AS runtime
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
EXPOSE 80 443 443/udp
