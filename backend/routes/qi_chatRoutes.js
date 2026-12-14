/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-30 | 大模型：Copilot SDK
 *
 * AI 聊天路由
 */

const express = require('express');
const qiChatController = require('../controllers/qi_chatController');

const qiChatRouter = express.Router();
qiChatRouter.post('/', qiChatController.qiSendMessage);

module.exports = qiChatRouter;
