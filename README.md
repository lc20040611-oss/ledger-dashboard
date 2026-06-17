# Ledger Dashboard

一个基于 `Next.js + TypeScript + Tailwind CSS + Prisma + PostgreSQL` 的个人记账应用，支持：

- 交易记录新增、编辑、删除
- 首页统计卡片
- 按分类统计支出饼图
- 按日期统计收支趋势图
- 最近交易列表与基础筛选

## 技术栈

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL

## 本地运行

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制示例文件并填入你自己的 PostgreSQL 连接串：

```bash
cp .env.example .env
```

`.env` 至少需要：

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/ledger?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/ledger?sslmode=require"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

说明：

- `DATABASE_URL`：应用运行时连接数据库使用
- `DIRECT_URL`：Prisma migration 使用
- `NEXT_PUBLIC_APP_URL`：站点基础地址，用于 SEO metadata
- 如果你本地数据库没有连接池，两个值可以先写成同一个

### 3. 执行数据库迁移

```bash
npx prisma migrate dev
```

### 4. 启动开发环境

```bash
npm run dev
```

默认访问 [http://localhost:3000](http://localhost:3000)。

## 常用命令

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npx prisma migrate dev
npm run prisma:deploy
npm run prisma:studio
```

## 数据库配置

当前项目已经调整为适合部署的 PostgreSQL 配置：

- Prisma `datasource` 使用 `postgresql`
- `schema.prisma` 同时支持 `DATABASE_URL` 与 `DIRECT_URL`
- 生产环境应使用 `prisma migrate deploy`

Prisma 配置文件：

- `prisma/schema.prisma`
- `prisma/migrations/0001_init/migration.sql`

## 部署到 Vercel

### 方式一：Vercel + 托管 PostgreSQL

你可以使用：

- Vercel Postgres
- Neon
- Supabase
- Railway PostgreSQL

只要最终提供标准 PostgreSQL 连接串即可。

### 部署步骤

1. 把项目推送到 Git 仓库
2. 在 Vercel 导入项目
3. 在 Vercel 项目环境变量中配置：

```env
DATABASE_URL=...
DIRECT_URL=...
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

4. 确认构建命令使用：

```bash
npm run vercel-build
```

当前项目已提供该脚本，它会执行：

1. `prisma generate`
2. `prisma migrate deploy`
3. `next build`

项目还额外包含这些上线基础文件：

- `vercel.json`
- `src/app/robots.ts`
- `src/app/sitemap.ts`
- `src/app/manifest.ts`
- `src/app/icon.svg`
- `src/app/loading.tsx`
- `src/app/error.tsx`
- `src/app/not-found.tsx`

### Vercel 环境建议

- `DATABASE_URL` 用运行时连接串
- `DIRECT_URL` 用可执行 migration 的直连串
- 如果数据库服务商只给一个连接串，先用同一个值也可以

## 上线前检查

建议部署前执行：

```bash
npm run lint
npm run typecheck
npm run build
```

## 当前说明

这个仓库已经整理为“可上线结构”，但是否能在当前机器上真正执行 `npm install` 和 `npm run build`，还取决于：

- 本机是否安装了 Node.js / npm
- 当前网络是否能访问 npm registry
- PostgreSQL 是否可连接

如果你准备继续，我下一步可以帮你补：

- 交易分页
- 更完整的筛选条件
- 登录鉴权
- 分类管理
