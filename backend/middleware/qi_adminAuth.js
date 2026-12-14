/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-19 | 大模型：Copilot SDK
 *
 * 管理接口管理员会话校验
 */

const { qiFail } = require('../utils/qi_response');

function qiRequireAdmin(req, res, next) {
  const qiUser = req.session?.qiUser;
  if (!qiUser) {
    return res.status(401).json(qiFail('请先登录后再访问管理接口', 401));
  }
  if (qiUser.qi_role !== 'admin') {
    return res.status(403).json(qiFail('当前账号没有管理权限', 403));
  }
  return next();
}

module.exports = { qiRequireAdmin };
