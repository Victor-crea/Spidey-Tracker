FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# VITE_* se incrusta en tiempo de build, por eso es un ARG
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
# Preset de Nitro para correr en un contenedor Node (el default es Cloudflare)
ENV NITRO_PRESET=node-server
RUN npm run build

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/.output ./.output

USER node
ENV PORT=8080
EXPOSE 8080
CMD ["node", ".output/server/index.mjs"]
