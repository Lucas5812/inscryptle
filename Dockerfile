FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY gateway ./gateway
COPY services ./services
COPY public ./public

ARG ARQUIVO=gateway/server.js
ARG PORTA=3000
ENV ARQUIVO=${ARQUIVO} PORT=${PORTA}

USER node
EXPOSE ${PORTA}
CMD ["sh", "-c", "exec node \"$ARQUIVO\""]
