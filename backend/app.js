/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * 应用入口：Express 服务
 * - 端口固定 8416
 * - 所有接口以 /api/ 为前缀
 * - express.static 托管 frontend/
 * - 全量放行跨域（CORS）
 */

const path = require('path');
const express = require('express');
const cors = require('cors');
const session = require('express-session');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const qiRouter = require('./routes/qi_databaseRoutes');
const qiNewsRouter = require('./routes/qi_newsRoutes');
const qiReviewRouter = require('./routes/qi_reviewRoutes');
const qiRecognitionRouter = require('./routes/qi_recognitionRoutes');
const qiAuthRouter = require('./routes/qi_authRoutes');
const qiAdminRouter = require('./routes/qi_adminRoutes');
const qiChatRouter = require('./routes/qi_chatRoutes');
const { qiFail } = require('./utils/qi_response');

const qiApp = express();
const QI_PORT = Number(process.env.PORT) || 8416;
const QI_FRONTEND_DIR = path.join(__dirname, '..', 'frontend');
const QI_SESSION_SECRET = process.env.QI_SESSION_SECRET;

if (!QI_SESSION_SECRET || QI_SESSION_SECRET.length < 32) {
  throw new Error('请在 backend/.env 中配置至少 32 个字符的 QI_SESSION_SECRET');
}

/* ---------- 全局中间件 ---------- */
qiApp.use(
  cors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);
qiApp.use(express.json({ limit: '2mb' }));
qiApp.use(express.urlencoded({ extended: true }));

// 配置 Session
qiApp.use(
  session({
    name: 'qi.sid',
    secret: QI_SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000
    }
  })
);

/* 简易访问日志 */
qiApp.use((req, res, next) => {
  console.log(`[${new Date().toLocaleString('zh-CN')}] ${req.method} ${req.originalUrl}`);
  next();
});

/* ---------- 静态资源：托管前端 ---------- */
qiApp.use(
  express.static(QI_FRONTEND_DIR, {
    index: 'index.html',
    extensions: ['html']
  })
);

/* ---------- 业务接口：统一 /api 前缀 ---------- */
qiApp.use('/api', qiRouter);
qiApp.use('/api/news', qiNewsRouter);
qiApp.use('/api/reviews', qiReviewRouter);
qiApp.use('/api/recognition', qiRecognitionRouter);
qiApp.use('/api/auth', qiAuthRouter);
qiApp.use('/api/admin', qiAdminRouter);
qiApp.use('/api/chat', qiChatRouter);

/* ---------- 404 与异常处理 ---------- */
qiApp.use((req, res) => {
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(404).json(qiFail(`接口不存在：${req.method} ${req.originalUrl}`, 404));
  }
  res.status(404).type('html; charset=utf-8').send(`<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8"><title>404 | 爱奇艺视频平台</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#05060a;color:#f3f6f8;font-family:"Microsoft YaHei",sans-serif;text-align:center}
h1{font-size:64px;margin:0;color:#00c15a}p{color:#8d99aa}a{color:#22e884;text-decoration:none}</style></head>
<body><div><h1>404</h1><p>页面不存在，或链接已失效</p><p><a href="/index.html">← 返回首页</a></p></div></body></html>`);
});

qiApp.use((qiError, req, res, next) => {
  console.error('[服务端异常]', qiError.message);
  if (qiError.name === 'MulterError') {
    const qiStatus = qiError.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    const qiMessage = qiError.code === 'LIMIT_FILE_SIZE' ? '文件不能超过 5 MB' : qiError.message;
    return res.status(qiStatus).json(qiFail(qiMessage, qiStatus));
  }
  if (qiError.code === 'QI_INVALID_FILE_TYPE') {
    return res.status(400).json(qiFail(qiError.message, 400));
  }
  if (qiError.code === 'QI_INVALID_IMAGE_TYPE' || qiError.code === 'QI_INVALID_AUDIO_TYPE') {
    return res.status(400).json(qiFail(qiError.message, 400));
  }
  if (qiError.type === 'LIMIT_FILE_SIZE') {
    return res.status(413).json(qiFail('上传文件超过该接口的大小限制', 413));
  }
  if (qiError.type === 'entity.parse.failed') {
    return res.status(400).json(qiFail('请求体不是合法的 JSON', 1));
  }
  res.status(500).json(qiFail(`服务器内部错误：${qiError.message}`, 500));
});

/* ---------- 启动 ---------- */
qiApp.listen(QI_PORT, () => {
  console.log('==============================================');
  console.log('  爱奇艺视频平台 · 后端服务已启动');
  console.log(`  本地访问： http://localhost:${QI_PORT}/`);
  console.log(`  接口前缀： http://localhost:${QI_PORT}/api/`);
  console.log(`  静态目录： ${QI_FRONTEND_DIR}`);
  console.log('==============================================');
});

module.exports = qiApp;
