/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-19 | 大模型：Gemini-3-Flash-Preview
 *
 * 认证路由：映射 URL 到认证控制器
 */

const express = require('express');
const qiAuthRouter = express.Router();
const qiAuthController = require('../controllers/qi_authController');

// 注册
qiAuthRouter.post('/register', qiAuthController.qiRegister);

// 登录
qiAuthRouter.post('/login', qiAuthController.qiLogin);

// 状态检查
qiAuthRouter.get('/status', qiAuthController.qiCheckStatus);

// 注销
qiAuthRouter.post('/logout', qiAuthController.qiLogout);

module.exports = qiAuthRouter;
