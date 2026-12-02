FROM node:22-alpine

WORKDIR /app

COPY package.json ./
COPY server.js mail.js passkey.js ./
COPY bot ./bot
COPY dist ./dist

ENV PORT=8080
EXPOSE 8080

CMD ["node", "server.js"]
