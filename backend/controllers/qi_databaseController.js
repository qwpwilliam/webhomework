/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * 数据库连接测试 - 控制器层（MVC 中的 C）
 * 负责参数校验、调用模型、组装统一响应。
 */

const { qiSuccess, qiFail } = require('../utils/qi_response');
const { qiTestConnection, qiTestDefaultConnection } = require('../models/qi_databaseModel');

/**
 * POST /api/database/test
 * 使用用户在前端输入的账号密码尝试连接 MySQL
 * 请求体：{ host?, port?, user, password, database? }
 */
async function qiTestDatabase(req, res) {
  const qiBody = req.body || {};
  const qiUser = typeof qiBody.user === 'string' ? qiBody.user.trim() : '';
  const qiPassword = typeof qiBody.password === 'string' ? qiBody.password : '';

  if (!qiUser) {
    return res.status(400).json(qiFail('请填写数据库用户名', 1));
  }
  if (!qiPassword) {
    return res.status(400).json(qiFail('请填写数据库密码', 1));
  }

  try {
    const qiResult = await qiTestConnection({
      user: qiUser,
      password: qiPassword,
      host: typeof qiBody.host === 'string' ? qiBody.host.trim() : undefined,
      port: qiBody.port,
      database: typeof qiBody.database === 'string' ? qiBody.database.trim() : undefined
    });

    const qiMsg = qiResult.databaseExists
      ? `连接成功，数据库 ${qiResult.database} 可用`
      : `连接成功，但数据库 ${qiResult.database || '(未指定)'} 不存在，请先创建`;

    return res.json(qiSuccess(qiResult, qiMsg));
  } catch (qiError) {
    console.error('[数据库连接失败]', qiError.message);
    return res.status(500).json(qiFail(`连接失败：${qiError.code || ''} ${qiError.message}`.trim(), 1));
  }
}

/**
 * GET /api/database/status
 * 使用 backend/.env 中的默认配置测试连接，不返回任何凭据
 */
async function qiDatabaseStatus(req, res) {
  try {
    const qiResult = await qiTestDefaultConnection();
    return res.json(qiSuccess(qiResult, '默认数据库连接正常'));
  } catch (qiError) {
    console.error('[默认数据库连接失败]', qiError.message);
    return res
      .status(500)
      .json(qiFail(`默认数据库连接失败：${qiError.code || ''} ${qiError.message}`.trim(), 1));
  }
}

module.exports = { qiTestDatabase, qiDatabaseStatus };
