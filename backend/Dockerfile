FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app

COPY backend/package.json ./package.json
RUN npm install

COPY backend/ ./
RUN npm run build && npm prune --omit=dev

EXPOSE 5000
CMD ["npm", "start"]
