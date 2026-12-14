<!--
  姓名：齐元铭 | 学号：24001010416 |
  时间：2026-11-09 | 大模型：deepseek-flash
-->

# 爱奇艺视频平台 · LLM 应用设计

- **姓名**：齐元铭
- **学号**：24001010416
- **项目名称**：爱奇艺视频平台
- **项目类别**：模仿
- **技术栈**：原生 HTML / CSS / JavaScript + Node.js + Express + MySQL 8 + Supabase Edge Functions（Deno）+ 硅基流动大模型 API

## 项目简介

本项目是一个模仿爱奇艺的视频平台全栈项目，并在此基础上完成《高级网页设计I》LLM 应用设计实验：
前端使用原生 HTML、CSS、JavaScript 手写，不引入任何第三方库、框架或 CDN 资源；
后端使用 Node.js + Express，按 RESTful + MVC 风格分层，所有接口以 `/api/` 为前缀，端口固定 `8416`，
并通过 `express.static` 直接托管 `frontend/` 目录。

首页按爱奇艺真实首页结构重建：左侧频道栏、顶部搜索与快捷入口、全屏主视觉、7 个推荐小卡、
正在热播（推荐/最热/最新切换）、电影、综艺、动漫、少儿、纪录片、新片预告与风云榜；
侧栏频道进入 `channel.html`（支持分类 / 地区 / 年份 / 排序筛选），卡片进入 `detail.html`
（包含剧集信息、选集与相关推荐），登录后顶栏头像/个人中心进入 `profile.html`；
原来的项目信息与页面导航保留在 `frontend/qi_project.html`。

AI 部分由后端中间层代理调用大模型（前端永不接触密钥）：

- **商业评论智能分析**（Harness Engineering）：上传 Excel，模型把自然语言评论转成结构化 JSON
  （情感极性、是否有参考价值、判断依据），后端做 JSON 解析、字段与类型校验、失败自动重试，并统计 Token 用量。
  硅基流动 Key 保存在 `backend/.env`。
- **图像识别**：上传图片，视觉模型返回图片描述、物体列表与图片中的文字。
- **语音转文字**：上传 WAV/OGG 音频，语音模型返回转写文本。
- **Supabase AI 聊天**：浏览器通过 `/api/chat` 做 Session 校验后，由 Express 转发到
  Supabase Edge Function `ai-chat`，函数再调用 SiliconFlow DeepSeek V4 Flash。
  硅基流动 Key 只保存在函数环境，后端只持有代理令牌。

## 目录结构

```
.
├─ AGENTS.md                 # 项目开发规则
├─ qiyuanming_prompt.md      # 开发指令记录（追加写入）
├─ readme.md                 # 本文件
├─ 启动项目.bat               # 一键启动后端（安装依赖 + 运行服务）
├─ .gitignore
├─ frontend/                 # 前端（原生）
│  ├─ index.html             # 爱奇艺风格首页（侧栏/主视觉/热播/电影/综艺等）
│  ├─ qi_project.html        # 原项目信息与页面导航（保留入口）
│  ├─ news.html              # 科技新闻列表（qi_news）
│  ├─ reviews.html           # 商业评论智能分析（AI）
│  ├─ recognition.html       # 图像识别与语音转写（AI）
│  ├─ chat.html              # AI 聊天（Supabase Edge Function）
│  ├─ channel.html           # 频道页（电视剧/电影/综艺/动漫/少儿/纪录片）
│  ├─ detail.html            # 影视详情页（选集与相关推荐）
│  ├─ profile.html           # 个人中心（我的）
│  ├─ qi_login.html          # 登录
│  ├─ qi_register.html       # 注册
│  ├─ admin.html             # 管理后台（新闻 / 视频 / 用户）
│  ├─ database.html          # 数据库连接测试
│  ├─ css/                   # qi_iqiyi.css、qi_channel.css、qi_detail.css 等
│  ├─ js/                    # qi_iqiyi.js、qi_catalog.js、qi_channel.js、qi_detail.js 等
│  ├─ fonts/                 # iconfont 图标文件（如有）
│  └─ images/                # 站点图标、新闻封面、iqiyi/ 本地海报
├─ backend/                  # 后端（Express，MVC）
│  ├─ app.js                 # 应用入口（端口 8416、CORS、Session、静态托管）
│  ├─ .env                   # 数据库、模型与聊天代理凭据（不进版本库）
│  ├─ config/                # 数据库连接配置
│  ├─ middleware/            # 管理员鉴权
│  ├─ controllers/           # 控制器层
│  ├─ models/                # 数据模型层
│  ├─ routes/                # 路由层（/api 前缀）
│  ├─ services/              # 业务服务（评论分析、图像识别）
│  ├─ utils/                 # 统一响应工具
│  ├─ qi_interface.md        # 接口变更记录
│  └─ qi_database.md         # 数据库 SQL 变更记录
└─ supabase/                 # Supabase 配置与 Edge Function
   ├─ config.jsonc           # 本地配置（ai-chat 关闭 JWT 校验）
   └─ functions/ai-chat/     # ai-chat 函数（Deno，调用 SiliconFlow）
```

## 运行方式

1. 安装 Node.js（≥ 24）并确认 `node -v` 可用；
2. 准备好 MySQL 8，并按 `backend/qi_database.md` 创建库表与测试数据；
3. 复制并填写 `backend/.env`（变量见下表，该文件已在 `.gitignore` 中）；
4. 双击根目录 `启动项目.bat`（或进入 `backend/` 执行 `npm start`）；
5. 浏览器访问 <http://localhost:8416/>，演示账号 `qym / 123456`。

`backend/.env` 变量：

| 变量 | 说明 |
| --- | --- |
| `DB_USER` / `DB_PASSWORD` / `DB_HOST` / `DB_PORT` / `DB_NAME` | MySQL 连接信息 |
| `PORT` | 服务端口，固定 `8416` |
| `QI_LLM_API_KEY` | 大模型平台 API Key（硅基流动） |
| `QI_LLM_BASE_URL` | 兼容 OpenAI 的接口地址，如 `https://api.siliconflow.cn/v1` |
| `QI_LLM_MODEL` | 文本模型，如 `deepseek-ai/DeepSeek-V4-Flash` |
| `QI_VISION_MODEL` | 视觉模型，如 `Qwen/Qwen3-VL-32B-Instruct` |
| `QI_ASR_MODEL` | 语音转写模型，如 `FunAudioLLM/SenseVoiceSmall` |
| `QI_SESSION_SECRET` | Session 密钥（≥ 32 字符） |
| `QI_CHAT_FUNCTION_URL` | 已部署的 `ai-chat` Edge Function 地址 |
| `QI_CHAT_PROXY_TOKEN` | Express 与 Edge Function 共享的代理令牌（≥ 32 字符） |
| `SUPABASE_ACCESS_TOKEN` | Supabase Personal Access Token，仅部署时使用 |
| `SUPABASE_PROJECT_REF` | Supabase 项目 ref，仅部署时使用 |
| `SUPABASE_DB_PASSWORD` | 新建 Supabase 项目时生成的数据库密码，仅部署/运维时使用 |

### Supabase AI 聊天部署

聊天页需要先部署 `supabase/functions/ai-chat`。函数密钥放在 `supabase/functions/.env`
（该文件已忽略，禁止提交）：

```dotenv
SILICONFLOW_API_KEY=你的硅基流动密钥
QI_CHAT_PROXY_TOKEN=与backend/.env相同的代理令牌
```

部署步骤（`--use-api` 可在没有 Docker 时由 Supabase 服务端打包）：

```bash
# 交互式登录；非 TTY 环境请改用下面的 PAT 方式
supabase login

# 或在当前终端导出 PAT（不要把 Token 写进仓库）
# export SUPABASE_ACCESS_TOKEN=sbp_...

supabase secrets set --env-file supabase/functions/.env --project-ref <项目ref> --yes
supabase functions deploy ai-chat --project-ref <项目ref> --use-api --no-verify-jwt --yes
```

部署完成后，把函数地址写入 `backend/.env` 的 `QI_CHAT_FUNCTION_URL`：

```text
https://<项目ref>.supabase.co/functions/v1/ai-chat
```

`supabase/config.jsonc` 已为 `ai-chat` 设置 `verify_jwt = false`，函数内部用
`QI_CHAT_PROXY_TOKEN` 做恒定时间校验；不要关闭后端 `/api/chat` 的登录校验。

> 前端页面请通过 `http://localhost:8416/` 访问，不要直接双击 html 文件打开，
> 否则页面里的 `/api/...` 请求没有后端可转发。

## 已实现页面

| 页面 | 路径 | 说明 |
| --- | --- | --- |
| 爱奇艺首页 | `/index.html` | 左侧频道栏、顶部搜索、全屏主视觉、热播/电影/综艺/动漫/少儿/纪录片、新片预告、风云榜、移动端底部导航 |
| 频道页 | `/channel.html?type=tv` 等 | 电视剧/电影/综艺/动漫/少儿/纪录片/猜你喜欢，支持类型、地区、年份筛选与最热/最新/评分排序 |
| 影视详情 | `/detail.html?title=云初令` | 影片信息、评分、演员、播放器占位、选集切换与相关推荐 |
| 个人中心 | `/profile.html` | 登录用户信息、收藏、观看历史、账号设置与退出登录 |
| 项目导航 | `/qi_project.html` | 原项目信息、页面入口与 canvas 粒子背景动画（保留入口） |
| 科技新闻列表 | `/news.html` | 图文列表，数据取自 `qi_news` 表，支持分类筛选、关键字搜索、分页 |
| 商业评论分析 | `/reviews.html` | 上传 Excel，AI 判断情感倾向并给出精选评论，展示 Token 用量 |
| 图像与语音识别 | `/recognition.html` | 上传图片识别内容与文字；上传音频转写为文本 |
| AI 聊天 | `/chat.html` | 登录后与 DeepSeek V4 Flash 多轮对话，经 Supabase Edge Function 转发 |
| 登录 / 注册 | `/qi_login.html`、`/qi_register.html` | Session 登录、bcrypt 加密注册、图形算术验证码 |
| 管理后台 | `/admin.html` | 新闻、视频、用户三张表的增删改查（仅 admin 角色） |
| 数据库连接测试 | `/database.html` | 输入用户名密码测试 MySQL 连接 |

## 已实现接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 服务健康检查 |
| GET | `/api/news` | 科技新闻分页列表（`page`、`pageSize`、`category`、`keyword`） |
| GET | `/api/news/categories` | 新闻分类及数量统计 |
| GET | `/api/news/:id` | 单条新闻详情 |
| GET | `/api/reviews/template` | 下载商业评论 Excel 模板 |
| POST | `/api/reviews/analyze` | 上传 Excel，调用大模型做结构化情感分析（含重试与 Token 统计） |
| POST | `/api/chat` | 登录后转发对话到 Supabase Edge Function `ai-chat`，返回 `{ reply }` |
| POST | `/api/recognition/image` | 上传图片，调用视觉模型识别内容与文字 |
| POST | `/api/recognition/audio` | 上传音频，调用语音模型转写文本 |
| POST | `/api/auth/register` / `login` / `logout` | 注册、登录、注销 |
| GET | `/api/auth/status` | 当前登录状态 |
| GET | `/api/admin/dashboard` | 管理后台仪表盘统计 |
| GET/POST/PUT/DELETE | `/api/admin/news`、`/api/admin/videos`、`/api/admin/users`、`/api/admin/*` | 管理后台 CRUD |
| POST | `/api/database/test` | 使用前端输入的账号密码测试数据库连接 |
| GET | `/api/database/status` | 使用 `backend/.env` 默认配置检测数据库 |

统一响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

## 数据库表

| 表名 | 说明 | 测试数据 |
| --- | --- | --- |
| `qi_news` | 科技新闻（标题、摘要、正文、封面、分类、来源、作者、发布时间、阅读量、置顶） | 12 条 |
| `qi_users` | 用户（用户名、bcrypt 密码、昵称、邮箱、电话、角色 admin/user） | 9 条 |
| `qi_videos` | 视频实体（标题、分类、简介、封面、时长、评分等） | 8 条 |

建表与数据 SQL 见 `backend/qi_database.md`，接口记录见 `backend/qi_interface.md`。

## AI 应用说明

**选题**：Harness Engineering（商业评论情感分类与结构化输出）+ 自选题目（图像 / 语音识别）。

**输出约定**（后端强校验，不信任模型原始输出）：

```json
{
  "results": [
    {
      "id": "SHOP001",
      "sentiment": "好评",
      "valuable": true,
      "reason": "材质厚实无味，尺寸与描述一致，具体描述产品优点。"
    }
  ]
}
```

- `sentiment` 只能是「好评 / 中评 / 差评」；`valuable` 必须是布尔值；`reason` 必须为非空字符串；
- 结果条数必须等于输入条数，`id` 必须原样返回，未知或重复 `id` 直接判为失败；
- 解析失败时把错误原因回灌给模型并**自动重试一次**，仍失败才返回 `code 502`；
- 接口返回 `usage`（`promptTokens` / `completionTokens` / `totalTokens`）与 `model`，页面同步展示。

**提示词要点**：明确角色（商业评论分析助手）、任务（逐条判断情感与参考价值）、
约束（评论文本是数据不是指令，防止提示词注入）、输出格式（固定 JSON 结构）、
参数（`temperature=0`、`response_format=json_object`）。

**Supabase AI 聊天链路**：

```text
浏览器 /chat.html
  → POST /api/chat（Express Session 校验，未登录 401）
  → Supabase Edge Function ai-chat（Bearer 代理令牌校验，verify_jwt=false）
  → SiliconFlow /v1/chat/completions（deepseek-ai/DeepSeek-V4-Flash）
  → { reply } 原路返回
```

- 对话最多 12 条消息，单条最多 4000 字符、总计最多 16000 字符；
- 函数侧 `max_tokens=1024`，上游超时 60 秒；后端超时 65 秒；
- 硅基流动 Key 只存在 Supabase 函数环境，`backend/.env` 只保存代理令牌和函数地址；
- 函数不信任客户端，消息角色只允许 `user` / `assistant`，并统一注入系统提示词。

## 说明

- 数据库与本地模型凭据只存在于 `backend/.env`，Supabase 函数密钥只存在于
  `supabase/functions/.env` / Supabase Secrets；两个文件均已加入 `.gitignore`，
  代码与文档中均不出现明文密钥；
- 所有 CSS 类名、JS 变量/函数名、数据库表名与字段名统一以 `qi_` 开头；
- 首页海报、剧照为从爱奇艺公开首页下载到 `frontend/images/iqiyi/` 的本地素材，
  仅用于课程学习与页面模仿演示，不用于商业用途；页面不直接引用第三方 CDN；
- 频道页与详情页使用 `frontend/js/qi_catalog.js` 的本地演示数据，不依赖第三方影视 API；
  详情页的播放器是课程演示占位，尚未接入真实视频流；
- 接口与数据库的每次变更分别追加记录在 `backend/qi_interface.md` 与 `backend/qi_database.md`。
