# syntax=docker/dockerfile:1

FROM node:22-alpine AS build
WORKDIR /app

ARG VITE_OIDC_ISSUER=https://harbour.local
ARG VITE_OIDC_CLIENT_ID=harbour-shell
ARG VITE_HARBOUR_SHELL_URL=https://harbour.local

ENV VITE_OIDC_ISSUER=$VITE_OIDC_ISSUER
ENV VITE_OIDC_CLIENT_ID=$VITE_OIDC_CLIENT_ID
ENV VITE_HARBOUR_SHELL_URL=$VITE_HARBOUR_SHELL_URL

COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
