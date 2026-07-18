FROM node:22-alpine AS deps
WORKDIR /app
COPY services/auth-service/package*.json ./
RUN npm ci --omit=dev

FROM node:22-alpine
ENV NODE_ENV=production PORT=3001
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=deps /app/node_modules ./node_modules
COPY services/auth-service/src ./src
USER app
EXPOSE 3001
CMD ["node","src/server.js"]
