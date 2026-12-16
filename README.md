# frontend-template

Каркас фронтенда: SPA на React и TypeScript, сборка Vite, роутинг, состояние,
HTTP-клиент и валидация данных, строгая структура FSD, линтеры,
git-хуки и релизный цикл. Доменных экранов нет — приложение наращивается
страницами поверх готовых слоёв.

Репозиторий используется как шаблон: при форке под реальный проект меняются
название, описание, набор страниц и содержание разделов ниже.

## Содержание

- [Возможности](#возможности)
- [Стек](#стек)
- [Структура](#структура)
- [Требования](#требования)
- [Быстрый старт](#быстрый-старт)
- [Команды](#команды)
- [Разработка](#разработка)
- [CI/CD](#cicd)
- [Планы](#планы)

## Возможности

- SPA на React 19 и TypeScript в strict-режиме
- Vite как dev-сервер и сборщик, включён React Compiler
- Структура FSD: обязательны `app`, `pages`, `shared`; `entities`,
  `features`, `widgets` появляются только при реальном переиспользовании
- Роутинг React Router: lazy-страницы, `errorElement`, экран 404
- Состояние и эффекты на Effector, валидация внешних данных на Zod
- HTTP на Ky: настроенные клиенты в `shared/api`, `/api` проксируется на бэкенд
- CSS Modules с camelCase-классами; PostCSS: autoprefixer и сортировка
  медиазапросов в production-сборке
- Error boundary на уровне приложения и отдельный экран 404
- ESLint, Prettier, Stylelint с фиксированным порядком импортов и CSS-свойств
- Git-хуки lefthook: автоформат staged-файлов, проверки перед пушем, commitlint
- Релизы semantic-release по Conventional Commits с записью в `CHANGELOG.md`
- Docker-образ: multi-stage, сборка на `node:alpine`, раздача через `nginx:alpine`,
  `PORT` и `API_ORIGIN` подставляются в конфиг при старте контейнера

## Стек

| Что               | Версия / инструмент                                                 |
| ----------------- | ------------------------------------------------------------------- |
| React             | 19.3                                                                |
| TypeScript        | 6.0, `strict`                                                       |
| Сборка            | Vite 8, Rolldown, `babel-plugin-react-compiler`                     |
| Роутинг           | `react-router` 8                                                    |
| Состояние         | `effector` 23, `effector-react`                                     |
| HTTP              | `ky` 2                                                              |
| Валидация         | `zod` 4                                                             |
| Стили             | CSS Modules, PostCSS (`autoprefixer`, `postcss-sort-media-queries`) |
| Линтеры           | ESLint 10, Prettier 3, Stylelint 18                                 |
| Git-хуки          | `lefthook` 2, `commitlint`                                          |
| Релизы            | `semantic-release`                                                  |
| Пакетный менеджер | Yarn 4.19 (вендоренный в `.yarn/releases`)                          |
| Node              | 26.15                                                               |
| Контейнеры        | Docker: `node:26-alpine` → `nginx:alpine`                           |
| CI/CD             | GitHub Actions                                                      |

## Структура

```
index.html        HTML-точка входа, контейнер #root
src/
  main.tsx        входной модуль: вызывает initApp
  app/            инициализация приложения
    init-app.tsx  корень React, StrictMode, devtools, глобальные стили
    ui/           App и error boundary с fallback
    router/       createBrowserRouter, маршруты и экран 404
    styles/       reset и глобальные стили
  pages/
    calendar-page/  календарь: месяц, год, сводки дней
    not-found-page/  экран 404: index.ts, ui/not-found-page.tsx
  shared/
    api/          настроенные Ky-клиенты
    router/       ROUTES — контракт путей приложения
skills/           скиллы и правила для ИИ-агентов
AGENTS.md         точка входа для агентов: навигация по правилам проекта
opencode.jsonc    конфиг OpenCode
nginx.conf        шаблон конфига nginx с envsubst
Dockerfile        multi-stage сборка и запуск
```

Слои `entities`, `features`, `widgets` не созданы намеренно: они добавляются
вместе с первым реальным потребителем. Правила размещения кода и соглашения
проекта для людей и агентов — в `AGENTS.md`.

## Требования

- Node 26.15+ — версия зафиксирована в `.nvmrc`
- Yarn 4.19 — вендоренный в `.yarn/releases`, corepack не нужен
- Git
- Docker — только для запуска в контейнере

## Быстрый старт

1. Клонировать репозиторий и перейти в него:

   ```bash
   git clone <repo-url> frontend-template
   cd frontend-template
   ```

2. Установить зависимости:

   ```bash
   yarn install
   ```

   Yarn запускается из `.yarn/releases/yarn-4.19.0.cjs` через `yarnPath`
   в `.yarnrc.yml`, отдельная установка пакетного менеджера не нужна.

3. Запустить dev-сервер:

   ```bash
   yarn start:local
   ```

   Приложение поднимется на `http://localhost:3000`, запросы на `/api`
   проксируются в `API_ORIGIN`. `.env`-файлов нет: переменные задаются в CLI,
   CI или Docker. Их список и назначение — в `.env.example`.

4. Проверить, что страница открывается. Dev-сервер и nginx читают переменные
   окружения сами; в клиентский код они не попадают.

## Команды

Все команды живут в `package.json`.

### Зависимости

| Команда                    | Что делает                                   |
| -------------------------- | -------------------------------------------- |
| `yarn install`             | Установить зависимости по `yarn.lock`        |
| `yarn install --immutable` | Установка без изменения lock-файла, как в CI |

### Качество кода

| Команда                | Что делает                                              |
| ---------------------- | ------------------------------------------------------- |
| `yarn ts:check`        | Проверка типов: `tsc -b --noEmit`                       |
| `yarn lint:check`      | ESLint                                                  |
| `yarn stylelint:check` | Stylelint для `**/*.css`                                |
| `yarn format:check`    | Проверка формата Prettier                               |
| `yarn format`          | Автоформат: Prettier, `eslint --fix`, `stylelint --fix` |

### Тесты

| Команда     | Что делает                                      |
| ----------- | ----------------------------------------------- |
| `yarn test` | Пока заглушка: тесты не настроены, шаг пропущен |

Тестовый контур (Vitest, Playwright) ещё не подключён — план в `TODO.md`.

### Сборка и запуск

| Команда            | Что делает                                                      |
| ------------------ | --------------------------------------------------------------- |
| `yarn build`       | Проверка типов и сборка в `dist/`                               |
| `yarn start:local` | Dev-сервер Vite на `PORT` с прокси `/api`                       |
| `yarn start:int`   | Собрать Docker-образ и запустить его на `http://localhost:3000` |

## Разработка

- Стиль кода, структура страниц, работа с состоянием, данными, визуальные
  правила и токены — открывай `AGENTS.md`: это единственная точка входа, оттуда
  навигация по правилам. Новый код повторяет ближайший аналог, а не вводит
  новый паттерн.
- Импорты только через алиас `@/*` → `src/*`, снаружи слайса — только через его
  `index.ts`.
- Коммиты — по [Conventional Commits](https://www.conventionalcommits.org/):
  `feat(scope): ...`, `fix(scope): ...`. Формат проверяет хук `commit-msg`,
  из этих сообщений semantic-release собирает версию и changelog.

## CI/CD

Два workflow работают раздельно: CI проверяет пул-реквесты, Release публикует
изменения с основной ветки.

1. **CI** (`ci.yml`) — на `pull_request` и ручной запуск:
   1. установка зависимостей `yarn install --immutable`;
   2. проверка типов `yarn ts:check`;
   3. линт `yarn lint:check`;
   4. Stylelint `yarn stylelint:check`;
   5. проверка формата `yarn format:check`;
   6. сборка `yarn build`;
   7. сборка Docker-образа через Buildx с кэшем (без публикации).

2. **Release** (`release.yml`) — на push в `main` и ручной запуск:
   1. те же проверки и сборка;
   2. `semantic-release`: версия по conventional commits (`feat` → minor,
      `!` или `BREAKING CHANGE` → major, иначе patch), тег `vX.Y.Z`,
      `CHANGELOG.md`, GitHub Release;
   3. если выпущена новая версия — публикация образа в GHCR с тегами версии,
      `latest` и короткого SHA.

### Что настроить в репозитории

- Включить Actions — по умолчанию включены.
- Дать workflow-правам `Read and write`: Settings → Actions → General →
  Workflow permissions.
- Секрет `GH_TOKEN` опционален: без него semantic-release работает на встроенном
  `GITHUB_TOKEN`. Право `packages: write` уже выдано в workflow.

## Планы

См. `TODO.md`.
