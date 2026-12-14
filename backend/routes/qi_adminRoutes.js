/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-19 | 大模型：Copilot SDK
 *
 * 管理后台路由：所有接口均要求管理员登录
 */

const express = require('express');
const { qiRequireAdmin } = require('../middleware/qi_adminAuth');
const {
  qiGetDashboardData,
  qiGetEntityList,
  qiGetEntityDetail,
  qiCreateEntityRecord,
  qiUpdateEntityRecord,
  qiDeleteEntityRecord
} = require('../controllers/qi_adminController');

const qiAdminRouter = express.Router();
qiAdminRouter.use(qiRequireAdmin);

qiAdminRouter.get('/dashboard', qiGetDashboardData);
qiAdminRouter.get('/:entity', qiGetEntityList);
qiAdminRouter.post('/:entity', qiCreateEntityRecord);
qiAdminRouter.get('/:entity/:id', qiGetEntityDetail);
qiAdminRouter.put('/:entity/:id', qiUpdateEntityRecord);
qiAdminRouter.delete('/:entity/:id', qiDeleteEntityRecord);

module.exports = qiAdminRouter;
