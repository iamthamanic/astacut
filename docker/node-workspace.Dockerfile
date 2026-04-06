FROM node:20-bookworm-slim

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV NODE_ENV=development

RUN corepack enable

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/extension/package.json apps/extension/package.json
COPY apps/mobile/package.json apps/mobile/package.json
COPY e2e/package.json e2e/package.json
COPY packages/api/package.json packages/api/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/ui/package.json packages/ui/package.json
COPY services/bot/package.json services/bot/package.json
COPY services/worker/package.json services/worker/package.json

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm --filter @astacut/shared build \
  && pnpm --filter @astacut/api build

EXPOSE 3333
EXPOSE 8081
