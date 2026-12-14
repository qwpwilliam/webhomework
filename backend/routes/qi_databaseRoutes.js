/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * 路由层：所有接口统一挂在 /api 前缀下
 */

const express = require('express');
const { qiTestDatabase, qiDatabaseStatus } = require('../controllers/qi_databaseController');

const qiRouter = express.Router();

/** 健康检查 */
qiRouter.get('/health', (req, res) => {
  res.json({ code: 0, msg: '服务运行正常', data: { service: 'qi-iqiyi-backend', port: 8416, time: new Date().toISOString() } });
});

/** 数据库连接测试（使用前端输入的账号密码） */
qiRouter.post('/database/test', qiTestDatabase);

/** 数据库连接状态（使用 .env 默认配置） */
qiRouter.get('/database/status', qiDatabaseStatus);

module.exports = qiRouter;
