<!--
  姓名：齐元铭 | 学号：24001010416 |
  时间：2026-11-09 | 大模型：deepseek-flash

  接口记录（只追加，不覆盖）
  每次创建或修改接口后，在文件末尾追加：接口路径 | HTTP 方法 | 请求参数 | 响应格式 | 修改时间
-->

# 接口记录

统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code = 0` 成功，非 0 失败。
所有接口统一前缀 `/api/`，服务端口固定 `8416`，后端已全量放行跨域（CORS）。

---

## 1. 服务健康检查

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/health` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 请求示例 | `GET http://localhost:8416/api/health` |
| 响应格式 | `{ code, msg, data: { service, port, time } }` |
| 修改时间 | 2026-11-09 14:10 |

响应示例：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "service": "qi-iqiyi-backend",
    "port": 8416,
    "time": "2026-11-09T06:15:21.134Z"
  }
}
```

---

## 12. 管理后台仪表盘（管理员 Session）

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/dashboard` |
| HTTP 方法 | `GET` |
| 请求参数 | 无；必须使用已登录管理员 Session Cookie |
| 请求示例 | 浏览器以管理员身份登录后请求 `GET /api/admin/dashboard` |
| 响应格式 | `{ code, msg, data: { summary: { news, videos, users }, newsCategories, videoCategories, latestNews } }`。数量及分组由 MySQL 实时聚合 |
| 修改时间 | 2026-11-19 14:54 |

## 13. 新闻、视频与用户管理 CRUD（管理员 Session）

所有接口均要求有效的管理员 Session。未登录返回 HTTP 401；已登录但角色非 `admin` 返回 HTTP 403。列表每页 1–50 条，支持 `keyword`、`page`、`pageSize`。

| 实体 | 列表 / 创建 | 详情 / 更新 / 删除 |
| --- | --- | --- |
| 新闻 `news` | `GET /api/admin/news?keyword=人工智能&page=1&pageSize=10`；`POST /api/admin/news` | `GET /api/admin/news/:id`；`PUT /api/admin/news/:id`；`DELETE /api/admin/news/:id` |
| 视频 `videos` | `GET /api/admin/videos?keyword=纪录片&page=1&pageSize=10`；`POST /api/admin/videos` | `GET /api/admin/videos/:id`；`PUT /api/admin/videos/:id`；`DELETE /api/admin/videos/:id` |
| 用户 `users` | `GET /api/admin/users?keyword=齐元铭&page=1&pageSize=10`；`POST /api/admin/users` | `GET /api/admin/users/:id`；`PUT /api/admin/users/:id`；`DELETE /api/admin/users/:id` |

请求示例（创建视频）：

```http
POST /api/admin/videos
Content-Type: application/json

{
  "title": "海岸观察",
  "description": "记录海岸生态修复项目。",
  "category": "纪录片",
  "director": "周远",
  "cast": "林可、陈宁",
  "duration": 62,
  "releaseYear": 2025,
  "status": "draft"
}
```

用户列表及详情不返回密码哈希；创建用户时提供 6–100 位 `password`，仅存储 bcrypt 哈希。编辑用户时可选提供新密码。管理员不能移除自身管理员角色或删除自身；系统至少保留一名管理员。

成功响应示例：

```json
{
  "code": 0,
  "msg": "共查询到 1 条记录",
  "data": {
    "list": [
      {
        "id": 1,
        "title": "山海之间",
        "category": "纪录片",
        "director": "林海",
        "releaseYear": 2024,
        "status": "published"
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 10,
    "totalPage": 1
  }
}
```

---

## 2. 数据库连接测试（使用前端输入的账号密码）

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/database/test` |
| HTTP 方法 | `POST` |
| 请求参数 | JSON 体：`user`（必填，字符串）、`password`（必填，字符串）、`host`（可选，默认取 `.env` 的 `DB_HOST`）、`port`（可选，默认取 `.env` 的 `DB_PORT`）、`database`（可选，默认取 `.env` 的 `DB_NAME`） |
| 请求示例 | 见下方 |
| 响应格式 | 成功：`{ code: 0, msg, data: { version, host, port, user, database, databaseExists } }`；失败：`{ code: 1, msg, data: {} }`，HTTP 400（参数缺失）/ 500（连接失败） |
| 修改时间 | 2026-11-09 14:10 |

请求示例：

```http
POST /api/database/test
Content-Type: application/json

{
  "user": "root",
  "password": "******",
  "host": "127.0.0.1",
  "port": "3306",
  "database": "qi_iqiyi"
}
```

成功响应示例：

```json
{
  "code": 0,
  "msg": "连接成功，数据库 qi_iqiyi 可用",
  "data": {
    "version": "8.0.42",
    "host": "127.0.0.1",
    "port": 3306,
    "user": "root",
    "database": "qi_iqiyi",
    "databaseExists": true
  }
}
```

---

## 3. 科技新闻列表

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/news` |
| HTTP 方法 | `GET` |
| 请求参数 | `page`（可选，默认 1）、`pageSize`（可选，默认 10）、`category`（可选，分类名）、`keyword`（可选，搜索词） |
| 请求示例 | `GET http://localhost:8416/api/news?page=1&pageSize=10` |
| 响应格式 | `{ code, msg, data: { list, total, page, pageSize } }` |
| 修改时间 | 2026-11-09 14:52 |

---

## 4. 商业评论 Excel 模板下载

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/reviews/template` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 响应格式 | Excel `.xlsx` 文件 |
| 修改时间 | 2026-11-16 14:04 |

---

## 5. 商业评论分析

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/reviews/analyze` |
| HTTP 方法 | `POST` |
| 请求参数 | `multipart/form-data`，`file` 字段为 Excel 文件 |
| 响应格式 | `{ code, msg, data: { total, sentimentCounts, comments, featuredComments } }` |
| 修改时间 | 2026-11-16 14:04 |

---

## 6. 图像识别

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/recognition/image` |
| HTTP 方法 | `POST` |
| 请求参数 | `multipart/form-data`，`file` 字段为图片文件 |
| 响应格式 | `{ code, msg, data: { description, objects, text } }` |
| 修改时间 | 2026-11-16 14:30 |

---

## 7. 语音转文字

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/recognition/audio` |
| HTTP 方法 | `POST` |
| 请求参数 | `multipart/form-data`，`file` 字段为音频文件 |
| 响应格式 | `{ code, msg, data: { text, requestId, durationMs } }` |
| 修改时间 | 2026-11-16 14:30 |

---

## 8. 用户认证（qi_authController）接口列表（2026-11-19 10:30）

| 接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间 |
| :--- | :--- | :--- | :--- | :--- |
| `/api/auth/register` | POST | `{"qi_username": "test", "qi_password": "123", "qi_nickname": "测试", "qi_email": "a@b.com", "qi_phone": "138..."}` | `{"code": 0, "msg": "注册成功", "data": {"qi_id": 9}}` | 2026-11-19 |
| `/api/auth/login` | POST | `{"qi_username": "test", "qi_password": "123"}` | `{"code": 0, "msg": "登录成功", "data": {"qi_id": 9, "qi_username": "test", ...}}` | 2026-11-19 |
| `/api/auth/status` | GET | 无 | `{"code": 0, "msg": "已登录", "data": {...}}` | 2026-11-19 |
| `/api/auth/logout` | POST | 无 | `{"code": 0, "msg": "注销成功", "data": null}` | 2026-11-19 |

---

## 14. 接口变更记录：商业评论分析 / 图像识别 / 语音转写（2026-11-26 14:30）

### 14.1 `POST /api/reviews/analyze` 增加 Token 统计与失败重试

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/reviews/analyze` |
| HTTP 方法 | `POST`（`multipart/form-data`，字段名 `file`，.xlsx，≤ 5 MB，≤ 100 条） |
| 请求参数 | `file`：Excel 文件，表头需包含 `评论ID`、`商家名称`、`评论内容` |
| 响应格式 | 在原有 `total`、`sentimentCounts`、`comments`、`featuredComments` 基础上，**新增** `model`、`attempts`、`usage` |
| 修改时间 | 2026-11-26 14:30 |

响应示例（节选）：

```json
{
  "code": 0,
  "msg": "已完成 20 条商业评论评价",
  "data": {
    "total": 20,
    "sentimentCounts": { "好评": 11, "中评": 5, "差评": 4 },
    "comments": [
      {
        "id": "SHOP001",
        "business": "星野生活旗舰店",
        "content": "收纳盒材质厚实没有异味，尺寸和详情页标注完全一致。",
        "sentiment": "好评",
        "valuable": true,
        "reason": "材质厚实无味，尺寸与描述一致，具体描述产品优点，有参考价值。"
      }
    ],
    "featuredComments": [],
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "attempts": 1,
    "usage": { "promptTokens": 803, "completionTokens": 1394, "totalTokens": 2197 }
  }
}
```

行为变更：

1. 模型返回的 JSON 解析或字段校验失败时，把错误原因回灌给模型并**自动重试 1 次**（最多 2 次），
   仍失败返回 HTTP 502 + `{ "code": 502, "msg": "大模型连续 2 次未按 JSON 约定返回：..." }`；
2. `usage` 为两次尝试的累计用量，`attempts` 记录实际尝试次数。

### 14.2 `POST /api/recognition/image` 使用独立视觉模型

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/recognition/image` |
| HTTP 方法 | `POST`（`multipart/form-data`，字段名 `file`，JPEG/PNG/WebP，≤ 10 MB） |
| 请求参数 | `file`：图片文件 |
| 响应格式 | `{ code, msg, data: { description, objects: [], text: [] } }` |
| 模型 | `QI_VISION_MODEL`（如 `Qwen/Qwen3-VL-32B-Instruct`），未配置时回退 `QI_LLM_MODEL` |
| 修改时间 | 2026-11-26 14:30 |

### 14.3 `POST /api/recognition/audio` 改为 SiliconFlow 语音转写接口

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/recognition/audio` |
| HTTP 方法 | `POST`（`multipart/form-data`，字段名 `file`，WAV/OGG，≤ 8 MB） |
| 请求参数 | `file`：音频文件 |
| 上游接口 | `${QI_LLM_BASE_URL}/audio/transcriptions`，模型 `QI_ASR_MODEL`（默认 `FunAudioLLM/SenseVoiceSmall`） |
| 响应格式 | `{ code, msg, data: { text, model, requestId, durationMs } }` |
| 修改时间 | 2026-11-26 14:30 |

响应示例：

```json
{
  "code": 0,
  "msg": "语音转写完成",
  "data": {
    "text": "你好，欢迎使用语音识别功能。今天的天气不错。",
    "model": "FunAudioLLM/SenseVoiceSmall",
    "requestId": "",
    "durationMs": null
  }
}
```

## 15. Supabase AI 聊天

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/chat` |
| HTTP 方法 | `POST` |
| 请求参数 | 已登录用户 Session；JSON `messages` 数组，最多 12 条，仅允许 `user` / `assistant` 角色，单条最多 4000 字符、总计最多 16000 字符 |
| 请求示例 | `POST /api/chat`，请求体：`{"messages":[{"role":"user","content":"你好，请介绍一下自己"}]}` |
| 响应格式 | 成功：`{ "code": 0, "msg": "AI 回复成功", "data": { "reply": "..." } }`；未登录返回 HTTP 401；上游错误返回 HTTP 502 |
| 模型调用 | Express 校验 Session 后使用 `QI_CHAT_FUNCTION_URL` 和 `QI_CHAT_PROXY_TOKEN` 转发至 Supabase Edge Function `ai-chat`；Edge Function 使用 `SILICONFLOW_API_KEY` 调用 SiliconFlow `deepseek-ai/DeepSeek-V4-Flash`，并用 `QI_CHAT_PROXY_TOKEN` 校验后端请求 |
| 修改时间 | 2026-11-30 13:50 |

成功响应示例：

```json
{
  "code": 0,
  "msg": "AI 回复成功",
  "data": {
    "reply": "你好！我是 AI 助手，很高兴为你解答问题。"
  }
}
```
