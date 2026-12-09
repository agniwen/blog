# Cloudflare Workers 与 D1

应用通过 `cf` 和 `@cloudflare/vite-plugin` v2 部署到 Cloudflare Workers。Worker、D1、域名和 Secrets 名称在 `cloudflare.config.ts` 中配置。`src/worker.ts` 负责 canonical redirect 和每请求的 Drizzle 上下文。Bun 管理依赖，Node.js 运行 `cf`，版本见 `mise.toml`。

## 开发与验证

```sh
mise install
mise exec -- bun install --frozen-lockfile
cp .env.example .env # 已有文件时跳过
bun run cf auth login # 首次或会话过期时登录 Cloudflare 账户
bun run dev
```

`vite.config.ts` 启用 `remoteBindings: true`，`cloudflare.config.ts` 把 `DB` 绑定到生产 D1 `blog` 并设置 `dev.remote: true`。开发服务和本机生产构建预览通过 Cloudflare 原生远程绑定访问线上文章、草稿、用户及会话。本地保存、删除、评论及登录会话操作会写入线上真实数据。 [远程绑定](https://developers.cloudflare.com/workers/local-development/#remote-bindings)

远程连接模式下只做已授权的线上操作，不运行数据填充、清理或认证写入测试脚本。

如果远程会话启动成功但页面查询超时，可运行 `bun run cf d1 query 7381a7aa-92cc-411d-aabe-35c74abebea6 --sql 'SELECT 1 AS connected'` 检查 D1 账户权限与 API 连通性。即使系统 HTTP 代理能访问 D1 API，`workerd` 也可能直接连接远程预览地址。检查 Surge 增强模式等流量接管设置。增强模式会改变整机网络路由，需使用者确认后开启。 [Surge 增强模式](https://manual.nssurge.com/features/enhanced-mode.html)

`src/routes/_studio.tsx` 与 `src/server/functions.ts` 保护后台和私有读取。Hono `authMiddleware` 执行同源 CSRF 校验与管理员角色鉴权，并设置 `Cache-Control: private, no-store`。`getAuth()` 使用 Better Auth 官方 Relations v2 adapter（工厂位于 `src/lib/auth-options.ts`）。`scripts/auth.config.ts` 仅在离线生成 schema 时创建独立的内存 D1 绑定。

```sh
bun run lint
bun run typecheck
bun --env-file=.env.cloudflare test
bun run build
bun run start
TEST_BASE_URL=http://localhost:3000 bun run test:http
```

本机存在 HTTP 代理时，为测试命令加 `NO_PROXY=localhost,127.0.0.1`，确保请求直接访问本地服务。

开发认证来源默认是 `http://localhost:3000`。更换端口时同步设置服务端的 `BETTER_AUTH_URL`。来源不一致时 Better Auth 会返回 `403 Invalid origin`。

`bun run start --port 3102 --strictPort` 可单独验证生产构建产物和远程 D1。生产构建采用 `cloudflare` mode，由 `.env.cloudflare` 提供公开默认值，由 `cloudflare.config.ts` 配置 `https://akumanoko.com` 认证来源。Google OAuth 回调和 R2 CORS 需单独核对。

## 变量与 Secrets

变量清单在根目录 `.env.example`，服务端 schema 在 `src/lib/env.ts`。开发和本机预览从 `.env` 读取 `cloudflare.config.ts` 声明的八项 Secrets。开发模式也读取已配置的可选 `AI_*` 变量。生产环境通过 `bun run cf:secrets` 批量更新那八项 Secrets。该命令会创建 Worker 版本，应明确获准后执行。

`NEXT_PUBLIC_*` 公开值由 `src/lib/client-env.ts` 和 `.env.cloudflare` 处理。浏览器认证始终使用当前页面 origin。`bun run cf:typegen` 将绑定和运行时类型生成到 `.cloudflare/types/index.d.ts`，`bun run typecheck` 会先执行此命令。

## 迁移兼容性

Drizzle ORM / Kit 固定为同一个 Relations v2 版本（见 `package.json`）；Better Auth 的 `@better-auth/drizzle-adapter/relations-v2` 显式传 schema，Drizzle 连接传 relations。

D1 脚本让 `cf` 在 `drizzle/d1` 中查找 `*/migration.sql`，按 `<timestamp>/migration.sql` 复用生产库的 `d1_migrations` 记录。历史 PostgreSQL 文件保留在 `drizzle/migrations`。

```sh
bun run db:generate # 使用项目锁定的 Kit
bun run db:migrate:list # 只读列出生产 D1 的待应用迁移
bun run db:migrate  # 远程已有 blog：先确认目标和待应用列表
```

## 发布

```sh
bun run build
bun run cf deploy --prebuilt --mode cloudflare --no-provision --dry-run
bun run deploy # 重新构建并发布到生产
```

部署使用项目锁定的 `cf`，上传 `.cloudflare/output/v1/` 中的 Worker 与静态资源。发布前用 `bun run cf auth whoami` 和 `bun run db:migrate:list` 检查账户和迁移状态。数据库迁移由 `db:migrate` 单独执行。

### Cloudflare Workers Builds

Workers Builds 的命令保存在 Cloudflare 控制台的 Worker 设置中。推送切换到 `cf` 的提交时，同步将 `blog` 的构建设置更新为下表中的值。

| 设置                     | 值                                          |
| ------------------------ | ------------------------------------------- |
| 根目录                   | `/`                                         |
| 构建命令                 | `bun install --frozen-lockfile`             |
| 生产分支 `main` 部署命令 | `bun run deploy`                            |
| 非生产分支预览命令       | `bun run cf previews deploy`                |
| 构建变量                 | `BUN_VERSION=1.4.5`、`NODE_VERSION=26.14.0` |

`cf previews deploy` 按分支生成预览产物和 URL。`cloudflare.config.ts` 的预览配置保留生产 D1 和 `BETTER_AUTH_URL`，自定义域名只用于生产。预览写入仍落到线上数据库。 [Workers Builds 构建设置](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) · [cf 预览部署](https://developers.cloudflare.com/cf/projects/#deploy-a-preview)

`.cloudflare/`、`.tanstack/`、`dist/`、`.env` 和 `.dev.vars*` 属于本地生成文件或环境文件。

## 历史记录（PostgreSQL 迁入）

## PostgreSQL 迁入记录

数据迁移已完成，一次性导入脚本及专用 `pg` 依赖已删除。后续 schema 变更使用上面的 Drizzle / D1 迁移命令。

已有 D1 的表结构与生成基线 `20260914150827_hard_doorman/migration.sql` 等价，因此核验后登记到 `d1_migrations`，保留原迁移记录，不重复 CREATE TABLE。新建空库则正常执行迁移。原 PostgreSQL 与 Hyperdrive 资源保留，Worker 不再绑定它们。

参考：[D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/)、[D1 import/export](https://developers.cloudflare.com/d1/best-practices/import-export-data/)、[Drizzle D1](https://orm.drizzle.team/docs/sqlite/connect-cloudflare-d1)。

## 2026-09-14 切换记录

已将 PostgreSQL 的 5 篇文章（4 篇发布、1 篇草稿）、2 个用户、3 个账户、47 条会话迁入已有 `blog` D1，其余四张业务表为空。八张表全部字段经过 SHA-256 比较一致，外键检查通过。原 PostgreSQL 未执行写入。一次性导入工具现已移除。

类型检查、lint（既有组件 warnings）、Workers 构建、远程迁移状态检查、本地空库应用生成迁移通过。开发和构建预览各 20 项 HTTP 检查通过。临时账户验证了 Better Auth 注册、登录、会话读取及退出，以及草稿创建、更新、编辑页 SSR、删除和日期/JSON/布尔转换；临时用户及关联数据已清理，清理后八张表再次与源库一致。

线上 D1 版本为 `30ccc8da-236d-4843-8909-941636f45e05`，绑定 `DB (blog)`。上传约 6506 KiB（gzip 1446 KiB），Cloudflare 启动耗时 25 ms。Google OAuth 与 R2 上传流程保持原实现，本次未重测。

发布后线上 20 项 HTTP 检查通过；再次用临时账户确认线上登录、会话读取、草稿创建/修改/删除和编辑页 SSR 正常。退出请求遭遇一次网络中断，随后通过 D1 删除该测试用户并确认测试账户为零，级联清理关联账户和会话。

生产构建统一使用 `cloudflare` mode，包括默认 `bun run build`，使 Git 自动构建不依赖本机 `.env`。`.env.cloudflare` 记录公开认证地址和头像地址；认证与 R2 密钥仍由 Worker Secrets 提供。若需在 localhost 验证构建后的登录流程，使用 `bun x vite build --mode development` 后再预览。

## 自定义域名

`cloudflare.config.ts` 为 `blog` 声明 `akumanoko.com` 和 `www.akumanoko.com` 两个 Custom Domains。生产认证、公开构建变量和 sitemap 使用 `https://akumanoko.com`。`www` 和 `blog.wenhouman.workers.dev` 在 Worker 入口返回 308 到主域名，并保留路径和查询参数。运行 `bun run test:domains` 检查这些重定向。

Google OAuth 客户端需允许回调 `https://akumanoko.com/api/auth/callback/google`，如配置 JavaScript 来源则加入 `https://akumanoko.com`；Google 控制台设置不在仓库内，不能仅凭构建成功确认。R2 `blog` 的 CORS 已加入该来源，并保留 localhost 与原 workers.dev 来源。旧域名 Cookie 不共享，切换后需要在主域名重新登录。

认证客户端在浏览器中使用当前页面 origin，避免构建环境遗留的 `workers.dev` 地址把登录请求发往另一个域名。认证 API 与页面同源，不配置通配符 CORS；Better Auth 继续执行来源与 CSRF 校验。可运行 `bun run test:auth` 验证旧构建地址不会影响实际请求。
