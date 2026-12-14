/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * 科技新闻 - 控制器层（MVC 中的 C）
 */

const { qiSuccess, qiFail } = require('../utils/qi_response');
const { qiFindNewsList, qiFindNewsCategories, qiFindNewsById } = require('../models/qi_newsModel');

/**
 * GET /api/news
 * 查询参数：page（默认 1）、pageSize（默认 9，最大 30）、category（可选）、keyword（可选）
 */
async function qiGetNewsList(req, res) {
  const qiPage = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const qiPageSize = Math.min(30, Math.max(1, Number.parseInt(req.query.pageSize, 10) || 9));
  const qiCategory = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const qiKeyword = typeof req.query.keyword === 'string' ? req.query.keyword.trim() : '';

  try {
    const qiResult = await qiFindNewsList({
      page: qiPage,
      pageSize: qiPageSize,
      category: qiCategory,
      keyword: qiKeyword
    });

    const qiMsg = qiResult.total === 0 ? '暂无符合条件的新闻' : `共查询到 ${qiResult.total} 条科技新闻`;
    return res.json(qiSuccess(qiResult, qiMsg));
  } catch (qiError) {
    console.error('[新闻列表查询失败]', qiError.message);
    return res.status(500).json(qiFail(`查询新闻列表失败：${qiError.message}`, 1));
  }
}

/**
 * GET /api/news/categories
 * 返回全部分类及对应新闻数量
 */
async function qiGetNewsCategories(req, res) {
  try {
    const qiCategories = await qiFindNewsCategories();
    return res.json(qiSuccess({ list: qiCategories }, '分类查询成功'));
  } catch (qiError) {
    console.error('[新闻分类查询失败]', qiError.message);
    return res.status(500).json(qiFail(`查询新闻分类失败：${qiError.message}`, 1));
  }
}

/**
 * GET /api/news/:id
 * 查询单条新闻详情
 */
async function qiGetNewsDetail(req, res) {
  const qiId = Number.parseInt(req.params.id, 10);

  if (!qiId || qiId <= 0) {
    return res.status(400).json(qiFail('新闻 id 不合法', 1));
  }

  try {
    const qiNews = await qiFindNewsById(qiId);
    if (!qiNews) {
      return res.status(404).json(qiFail(`未找到 id 为 ${qiId} 的新闻`, 404));
    }
    return res.json(qiSuccess(qiNews, '查询成功'));
  } catch (qiError) {
    console.error('[新闻详情查询失败]', qiError.message);
    return res.status(500).json(qiFail(`查询新闻详情失败：${qiError.message}`, 1));
  }
}

module.exports = { qiGetNewsList, qiGetNewsCategories, qiGetNewsDetail };
