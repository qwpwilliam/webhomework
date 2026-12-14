/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-19 | 大模型：Copilot SDK
 *
 * 管理后台 CRUD 与仪表盘控制器
 */

const bcrypt = require('bcryptjs');
const { qiSuccess, qiFail } = require('../utils/qi_response');
const {
  qiGetEntity,
  qiListEntity,
  qiGetEntityById,
  qiCreateEntity,
  qiUpdateEntity,
  qiDeleteEntity,
  qiCountAdmins,
  qiGetDashboard
} = require('../models/qi_adminModel');

function qiParseId(qiValue) {
  const qiId = Number(qiValue);
  return Number.isSafeInteger(qiId) && qiId > 0 ? qiId : 0;
}

function qiValidateEntity(qiName, qiBody, qiIsCreate) {
  const qiConfig = qiGetEntity(qiName);
  const qiData = {};
  const qiInvalid = (qiMessage) => ({ error: qiMessage });

  for (const qiField of qiConfig.writable) {
    if (!Object.hasOwn(qiBody, qiField)) continue;
    const qiValue = qiBody[qiField];
    if (['title', 'summary', 'content', 'cover', 'category', 'source', 'author', 'description', 'director', 'cast', 'status', 'nickname', 'avatar', 'email', 'phone', 'role', 'username', 'publishTime'].includes(qiField)) {
      if (typeof qiValue !== 'string') return qiInvalid(`${qiField} 必须是文本`);
      qiData[qiField] = qiField === 'publishTime' ? qiValue.trim().replace('T', ' ') : qiValue.trim();
    } else if (['duration', 'releaseYear', 'viewCount'].includes(qiField)) {
      const qiNumber = Number(qiValue);
      if (!Number.isInteger(qiNumber) || qiNumber < 0) return qiInvalid(`${qiField} 必须是非负整数`);
      qiData[qiField] = qiNumber;
    } else if (qiField === 'isTop') {
      if (![true, false, 0, 1, '0', '1'].includes(qiValue)) return qiInvalid('isTop 必须是布尔值');
      qiData[qiField] = qiValue === true || qiValue === 1 || qiValue === '1' ? 1 : 0;
    }
  }

  if (qiName === 'news') {
    if (qiData.title !== undefined && (!qiData.title || qiData.title.length > 120)) return qiInvalid('新闻标题必填且不能超过 120 个字符');
    if (qiData.publishTime !== undefined && Number.isNaN(Date.parse(qiData.publishTime))) return qiInvalid('发布时间格式不正确');
    if (qiIsCreate && !qiData.publishTime) qiData.publishTime = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (qiData.viewCount === undefined && qiIsCreate) qiData.viewCount = 0;
    if (qiData.isTop === undefined && qiIsCreate) qiData.isTop = 0;
  }

  if (qiName === 'videos') {
    if (qiData.title !== undefined && (!qiData.title || qiData.title.length > 120)) return qiInvalid('视频标题必填且不能超过 120 个字符');
    if (qiData.duration !== undefined && qiData.duration <= 0) return qiInvalid('视频时长必须大于 0 分钟');
    if (qiData.releaseYear !== undefined && (qiData.releaseYear < 1888 || qiData.releaseYear > new Date().getFullYear() + 2)) {
      return qiInvalid('上映年份不正确');
    }
    if (qiData.status !== undefined && !['draft', 'published', 'offline'].includes(qiData.status)) {
      return qiInvalid('视频状态必须为 draft、published 或 offline');
    }
    if (qiIsCreate) {
      if (qiData.duration === undefined) qiData.duration = 90;
      if (qiData.releaseYear === undefined) qiData.releaseYear = new Date().getFullYear();
      if (!qiData.status) qiData.status = 'draft';
    }
  }

  if (qiName === 'users') {
    if (qiIsCreate) {
      if (typeof qiBody.username !== 'string' || !/^[a-zA-Z0-9_]{3,30}$/.test(qiBody.username.trim())) {
        return qiInvalid('用户名需为 3-30 位字母、数字或下划线');
      }
      if (typeof qiBody.password !== 'string' || qiBody.password.length < 6 || qiBody.password.length > 100) {
        return qiInvalid('初始密码需为 6-100 个字符');
      }
      qiData.username = qiBody.username.trim();
      qiData.password = qiBody.password;
      if (!qiData.nickname) qiData.nickname = qiData.username;
    } else if (qiBody.password !== undefined && qiBody.password !== '') {
      if (typeof qiBody.password !== 'string' || qiBody.password.length < 6 || qiBody.password.length > 100) {
        return qiInvalid('新密码需为 6-100 个字符');
      }
      qiData.password = qiBody.password;
    }
    if (qiData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(qiData.email)) return qiInvalid('邮箱格式不正确');
    if (qiData.role && !['admin', 'user'].includes(qiData.role)) return qiInvalid('用户角色必须为 admin 或 user');
  }

  if (qiIsCreate) {
    for (const qiField of qiConfig.required) {
      if (!qiBody[qiField] && !(qiName === 'news' && qiField === 'title' && qiData.title)) {
        return qiInvalid(`${qiField} 为必填项`);
      }
    }
  } else if (Object.keys(qiData).length === 0) {
    return qiInvalid('请提供至少一个有效的更新字段');
  }

  return { data: qiData };
}

function qiHandleError(qiRes, qiError, qiLabel) {
  if (qiError.code === 'ER_DUP_ENTRY') {
    return qiRes.status(409).json(qiFail('用户名已存在', 409));
  }
  console.error(`[${qiLabel}失败]`, qiError.message);
  return qiRes.status(500).json(qiFail(`${qiLabel}失败，请检查数据库迁移并稍后重试`, 500));
}

async function qiGetDashboardData(req, res) {
  try {
    return res.json(qiSuccess(await qiGetDashboard(), '仪表盘数据查询成功'));
  } catch (qiError) {
    return qiHandleError(res, qiError, '仪表盘数据查询');
  }
}

async function qiGetEntityList(req, res) {
  const qiName = req.params.entity;
  if (!qiGetEntity(qiName)) return res.status(404).json(qiFail('管理实体不存在', 404));
  const qiPage = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const qiPageSize = Math.min(50, Math.max(1, Number.parseInt(req.query.pageSize, 10) || 10));
  const qiKeyword = typeof req.query.keyword === 'string' ? req.query.keyword.trim().slice(0, 100) : '';
  try {
    const qiResult = await qiListEntity(qiName, { page: qiPage, pageSize: qiPageSize, keyword: qiKeyword });
    return res.json(qiSuccess(qiResult, `共查询到 ${qiResult.total} 条记录`));
  } catch (qiError) {
    return qiHandleError(res, qiError, '管理列表查询');
  }
}

async function qiGetEntityDetail(req, res) {
  const qiName = req.params.entity;
  const qiId = qiParseId(req.params.id);
  if (!qiGetEntity(qiName)) return res.status(404).json(qiFail('管理实体不存在', 404));
  if (!qiId) return res.status(400).json(qiFail('记录 ID 不正确', 400));
  try {
    const qiRecord = await qiGetEntityById(qiName, qiId);
    if (!qiRecord) return res.status(404).json(qiFail('记录不存在', 404));
    return res.json(qiSuccess(qiRecord, '记录详情查询成功'));
  } catch (qiError) {
    return qiHandleError(res, qiError, '管理详情查询');
  }
}

async function qiCreateEntityRecord(req, res) {
  const qiName = req.params.entity;
  if (!qiGetEntity(qiName)) return res.status(404).json(qiFail('管理实体不存在', 404));
  const qiValidation = qiValidateEntity(qiName, req.body || {}, true);
  if (qiValidation.error) return res.status(400).json(qiFail(qiValidation.error, 400));

  try {
    if (qiName === 'users') {
      qiValidation.data.password = await bcrypt.hash(qiValidation.data.password, 10);
      qiValidation.data.role = qiValidation.data.role || 'user';
      qiValidation.data.avatar = qiValidation.data.avatar || '';
      qiValidation.data.email = qiValidation.data.email || null;
      qiValidation.data.phone = qiValidation.data.phone || null;
    }
    const qiId = await qiCreateEntity(qiName, qiValidation.data);
    return res.status(201).json(qiSuccess({ id: qiId }, '记录创建成功'));
  } catch (qiError) {
    return qiHandleError(res, qiError, '记录创建');
  }
}

async function qiUpdateEntityRecord(req, res) {
  const qiName = req.params.entity;
  const qiId = qiParseId(req.params.id);
  if (!qiGetEntity(qiName)) return res.status(404).json(qiFail('管理实体不存在', 404));
  if (!qiId) return res.status(400).json(qiFail('记录 ID 不正确', 400));
  const qiValidation = qiValidateEntity(qiName, req.body || {}, false);
  if (qiValidation.error) return res.status(400).json(qiFail(qiValidation.error, 400));

  try {
    if (qiName === 'users') {
      if (qiId === req.session.qiUser.qi_id && qiValidation.data.role === 'user') {
        return res.status(400).json(qiFail('不能移除当前账号的管理员角色', 400));
      }
      if (qiValidation.data.role === 'user') {
        const qiTarget = await qiGetEntityById(qiName, qiId);
        if (qiTarget?.role === 'admin' && await qiCountAdmins() <= 1) {
          return res.status(400).json(qiFail('系统至少需要保留一名管理员', 400));
        }
      }
      if (qiValidation.data.password) qiValidation.data.password = await bcrypt.hash(qiValidation.data.password, 10);
      else delete qiValidation.data.password;
      if (qiValidation.data.email === '') qiValidation.data.email = null;
      if (qiValidation.data.phone === '') qiValidation.data.phone = null;
    }

    const qiExisting = await qiGetEntityById(qiName, qiId);
    if (!qiExisting) return res.status(404).json(qiFail('记录不存在', 404));
    await qiUpdateEntity(qiName, qiId, qiValidation.data);
    return res.json(qiSuccess({ id: qiId }, '记录更新成功'));
  } catch (qiError) {
    return qiHandleError(res, qiError, '记录更新');
  }
}

async function qiDeleteEntityRecord(req, res) {
  const qiName = req.params.entity;
  const qiId = qiParseId(req.params.id);
  if (!qiGetEntity(qiName)) return res.status(404).json(qiFail('管理实体不存在', 404));
  if (!qiId) return res.status(400).json(qiFail('记录 ID 不正确', 400));

  try {
    if (qiName === 'users') {
      if (qiId === req.session.qiUser.qi_id) return res.status(400).json(qiFail('不能删除当前登录的管理员账号', 400));
      const qiTarget = await qiGetEntityById(qiName, qiId);
      if (!qiTarget) return res.status(404).json(qiFail('记录不存在', 404));
      if (qiTarget.role === 'admin' && await qiCountAdmins() <= 1) {
        return res.status(400).json(qiFail('系统至少需要保留一名管理员', 400));
      }
    }
    const qiDeleted = await qiDeleteEntity(qiName, qiId);
    if (!qiDeleted) return res.status(404).json(qiFail('记录不存在', 404));
    return res.json(qiSuccess({ id: qiId }, '记录删除成功'));
  } catch (qiError) {
    return qiHandleError(res, qiError, '记录删除');
  }
}

module.exports = {
  qiGetDashboardData,
  qiGetEntityList,
  qiGetEntityDetail,
  qiCreateEntityRecord,
  qiUpdateEntityRecord,
  qiDeleteEntityRecord
};
