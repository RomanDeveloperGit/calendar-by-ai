# syntax=docker/dockerfile:1
# Значения переменных окружения в клиентский код не попадают: их читают только
# nginx (API_ORIGIN) и dev-сервер.

FROM node:26-alpine AS build

WORKDIR /app

COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn/releases .yarn/releases

# В node:alpine нет corepack (убран начиная с Node 25), поэтому кладём
# вендоренный Yarn из .yarn/releases в PATH. Версия задаётся yarnPath в .yarnrc.yml.
RUN ln -s /app/.yarn/releases/yarn-4.19.0.cjs /usr/local/bin/yarn

RUN yarn install --immutable

COPY . .

RUN yarn build

FROM nginx:alpine AS runtime

RUN apk add --no-cache gettext

COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
