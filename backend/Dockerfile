# Imagen del backend en dos etapas:
# 1) build: instala TODO (incluidas herramientas de desarrollo) y compila TypeScript a dist/
# 2) runtime: solo dist/ y las dependencias de producción → imagen pequeña y sin código fuente

FROM node:24-alpine AS build
WORKDIR /app
# Primero solo package*.json: si no cambian, Docker reutiliza la capa de npm ci (builds más rápidos)
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# Nunca correr como root dentro del contenedor
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s --retries=5 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-3000}/api/health" || exit 1
CMD ["node", "dist/main.js"]
