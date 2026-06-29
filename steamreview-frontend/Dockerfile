# === 1단계: 종속성 설치 ===
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# === 2단계: 빌드 스테이지 ===
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js 빌드 (원격 API 주소 등은 런타임 환경변수나 빌드 인자로 처리 가능)
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# === 3단계: 실행 스테이지 (최종 이미지) ===
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Next.js standalone 빌드 설정을 활용하면 용량이 극적으로 줄어들지만,
# 여기서는 기본 프로덕션 실행 구조로 가장 안정적이게 세팅함
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["npm", "start"]