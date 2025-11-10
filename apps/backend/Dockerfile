FROM node:20-bookworm AS base
WORKDIR /app

COPY apps/backend/package*.json ./
RUN npm install

COPY apps/backend ./

RUN npm run build

FROM node:20-bookworm
WORKDIR /app

COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/dist ./dist
COPY apps/backend/package*.json ./

EXPOSE 3000
CMD ["node", "dist/main.js"]
