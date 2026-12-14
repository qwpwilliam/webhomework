/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * 科技新闻 - 数据模型层（MVC 中的 M）
 * 所有字段统一 qi_ 前缀，与数据库表 qi_news 对应。
 */

const { qiPool } = require('../config/qi_db');

/** 统一的字段选择与别名，避免 SELECT * 带来的字段漂移 */
const QI_NEWS_FIELDS = `
  qi_id AS id,
  qi_title AS title,
  qi_summary AS summary,
  qi_content AS content,
  qi_cover AS cover,
  qi_category AS category,
  qi_source AS source,
  qi_author AS author,
  DATE_FORMAT(qi_publish_time, '%Y-%m-%d %H:%i') AS publishTime,
  qi_view_count AS viewCount,
  qi_is_top AS isTop
`;

/**
 * 组装 WHERE 条件
 * @param {{category?:string, keyword?:string}} qiFilter
 * @returns {{whereSql:string, params:Array}}
 */
function qiBuildWhere(qiFilter) {
  const qiConditions = [];
  const qiParams = [];

  if (qiFilter.category && qiFilter.category !== '全部') {
    qiConditions.push('qi_category = ?');
    qiParams.push(qiFilter.category);
  }

  if (qiFilter.keyword) {
    qiConditions.push('(qi_title LIKE ? OR qi_summary LIKE ?)');
    qiParams.push(`%${qiFilter.keyword}%`, `%${qiFilter.keyword}%`);
  }

  return {
    whereSql: qiConditions.length ? `WHERE ${qiConditions.join(' AND ')}` : '',
    params: qiParams
  };
}

/**
 * 分页查询新闻列表
 * @param {{page:number,pageSize:number,category?:string,keyword?:string}} qiQuery
 * @returns {Promise<{list:Array,total:number,page:number,pageSize:number,totalPage:number}>}
 */
async function qiFindNewsList(qiQuery) {
  const qiPage = qiQuery.page;
  const qiPageSize = qiQuery.pageSize;
  const qiOffset = (qiPage - 1) * qiPageSize;
  const { whereSql, params: qiParams } = qiBuildWhere(qiQuery);

  const [qiCountRows] = await qiPool.query(`SELECT COUNT(*) AS qiTotal FROM qi_news ${whereSql}`, qiParams);
  const qiTotal = Number(qiCountRows[0].qiTotal) || 0;

  const [qiRows] = await qiPool.query(
    `SELECT ${QI_NEWS_FIELDS}
       FROM qi_news
       ${whereSql}
      ORDER BY qi_is_top DESC, qi_publish_time DESC, qi_id DESC
      LIMIT ${Number(qiPageSize)} OFFSET ${Number(qiOffset)}`,
    qiParams
  );

  return {
    list: qiRows,
    total: qiTotal,
    page: qiPage,
    pageSize: qiPageSize,
    totalPage: Math.max(1, Math.ceil(qiTotal / qiPageSize))
  };
}

/**
 * 查询全部分类及数量（用于前端筛选按钮）
 * @returns {Promise<Array<{name:string,count:number}>>}
 */
async function qiFindNewsCategories() {
  const [qiRows] = await qiPool.query(
    `SELECT qi_category AS name, COUNT(*) AS count
       FROM qi_news
      GROUP BY qi_category
      ORDER BY count DESC, name ASC`
  );
  return qiRows.map((qiRow) => ({ name: qiRow.name, count: Number(qiRow.count) }));
}

/**
 * 按主键查询单条新闻（供详情页复用）
 * @param {number} qiId
 * @returns {Promise<object|null>}
 */
async function qiFindNewsById(qiId) {
  const [qiRows] = await qiPool.query(`SELECT ${QI_NEWS_FIELDS} FROM qi_news WHERE qi_id = ? LIMIT 1`, [qiId]);
  return qiRows.length ? qiRows[0] : null;
}

module.exports = { qiFindNewsList, qiFindNewsCategories, qiFindNewsById };
