/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * 科技新闻路由（挂载于 /api/news）
 */

const express = require('express');
const { qiGetNewsList, qiGetNewsCategories, qiGetNewsDetail } = require('../controllers/qi_newsController');

const qiNewsRouter = express.Router();

/** 分类列表，需放在 /:id 之前，避免被当成 id */
qiNewsRouter.get('/categories', qiGetNewsCategories);

/** 分页列表 */
qiNewsRouter.get('/', qiGetNewsList);

/** 详情 */
qiNewsRouter.get('/:id', qiGetNewsDetail);

module.exports = qiNewsRouter;
