FROM node:24-alpine AS build
RUN npm install -g pnpm@10.6.1
WORKDIR /app
COPY frontend/package.json frontend/pnpm-lock.yaml frontend/
COPY backend/package.json backend/pnpm-lock.yaml backend/
RUN pnpm --dir frontend install --frozen-lockfile && pnpm --dir backend install --frozen-lockfile
COPY frontend frontend
COPY backend backend
RUN pnpm --dir frontend build && pnpm --dir backend build
RUN pnpm --dir backend prune --prod

FROM node:24-alpine
WORKDIR /app/backend
COPY --from=build /app/backend/node_modules ./node_modules
COPY --from=build /app/backend/dist ./dist
COPY --from=build /app/backend/package.json /app/backend/schema.sql ./
COPY --from=build /app/frontend/dist /app/frontend/dist
USER node
EXPOSE 4000
CMD ["node", "dist/index.js"]
