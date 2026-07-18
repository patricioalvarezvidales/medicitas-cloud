FROM node:22-alpine AS deps
WORKDIR /app
COPY services/appointment-service/package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine
ENV NODE_ENV=production PORT=3004
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=deps /app/node_modules ./node_modules
COPY services/appointment-service/src ./src
USER app
EXPOSE 3004
CMD ["node","src/server.js"]
