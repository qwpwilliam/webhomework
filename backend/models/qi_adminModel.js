/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-19 | 大模型：Copilot SDK
 *
 * 管理实体与仪表盘数据模型
 */

const { qiPool } = require('../config/qi_db');

const qiEntityConfig = {
  news: {
    table: 'qi_news',
    fields: {
      id: 'qi_id AS id',
      title: 'qi_title AS title',
      summary: 'qi_summary AS summary',
      content: 'qi_content AS content',
      cover: 'qi_cover AS cover',
      category: 'qi_category AS category',
      source: 'qi_source AS source',
      author: 'qi_author AS author',
      publishTime: "DATE_FORMAT(qi_publish_time, '%Y-%m-%d %H:%i:%s') AS publishTime",
      viewCount: 'qi_view_count AS viewCount',
      isTop: 'qi_is_top AS isTop'
    },
    search: ['qi_title', 'qi_summary', 'qi_content', 'qi_category', 'qi_source', 'qi_author'],
    order: 'qi_publish_time DESC, qi_id DESC',
    writable: ['title', 'summary', 'content', 'cover', 'category', 'source', 'author', 'publishTime', 'viewCount', 'isTop'],
    required: ['title']
  },
  videos: {
    table: 'qi_videos',
    fields: {
      id: 'qi_id AS id',
      title: 'qi_title AS title',
      description: 'qi_description AS description',
      cover: 'qi_cover AS cover',
      category: 'qi_category AS category',
      director: 'qi_director AS director',
      cast: 'qi_cast AS cast',
      duration: 'qi_duration AS duration',
      releaseYear: 'qi_release_year AS releaseYear',
      status: 'qi_status AS status',
      createdAt: "DATE_FORMAT(qi_created_at, '%Y-%m-%d %H:%i:%s') AS createdAt"
    },
    search: ['qi_title', 'qi_description', 'qi_category', 'qi_director', 'qi_cast', 'qi_status'],
    order: 'qi_created_at DESC, qi_id DESC',
    writable: ['title', 'description', 'cover', 'category', 'director', 'cast', 'duration', 'releaseYear', 'status'],
    required: ['title']
  },
  users: {
    table: 'qi_users',
    fields: {
      id: 'qi_id AS id',
      username: 'qi_username AS username',
      nickname: 'qi_nickname AS nickname',
      avatar: 'qi_avatar AS avatar',
      email: 'qi_email AS email',
      phone: 'qi_phone AS phone',
      role: 'qi_role AS role',
      createdAt: "DATE_FORMAT(qi_created_at, '%Y-%m-%d %H:%i:%s') AS createdAt",
      updatedAt: "DATE_FORMAT(qi_updated_at, '%Y-%m-%d %H:%i:%s') AS updatedAt"
    },
    search: ['qi_username', 'qi_nickname', 'qi_email', 'qi_phone', 'qi_role'],
    order: 'qi_created_at DESC, qi_id DESC',
    writable: ['nickname', 'avatar', 'email', 'phone', 'role'],
    required: ['username', 'password']
  }
};

function qiGetEntity(qiName) {
  return qiEntityConfig[qiName] || null;
}

function qiGetWhere(qiConfig, qiKeyword) {
  if (!qiKeyword) return { sql: '', params: [] };
  const qiValue = `%${qiKeyword}%`;
  return {
    sql: `WHERE (${qiConfig.search.map((qiColumn) => `${qiColumn} LIKE ?`).join(' OR ')})`,
    params: qiConfig.search.map(() => qiValue)
  };
}

async function qiListEntity(qiName, qiOptions) {
  const qiConfig = qiGetEntity(qiName);
  const qiWhere = qiGetWhere(qiConfig, qiOptions.keyword);
  const qiOffset = (qiOptions.page - 1) * qiOptions.pageSize;
  const qiSelect = Object.values(qiConfig.fields).join(', ');

  const [qiCountRows] = await qiPool.query(
    `SELECT COUNT(*) AS qiTotal FROM ${qiConfig.table} ${qiWhere.sql}`,
    qiWhere.params
  );
  const qiTotal = Number(qiCountRows[0].qiTotal);
  const [qiRows] = await qiPool.query(
    `SELECT ${qiSelect} FROM ${qiConfig.table} ${qiWhere.sql} ORDER BY ${qiConfig.order} LIMIT ? OFFSET ?`,
    [...qiWhere.params, qiOptions.pageSize, qiOffset]
  );

  return {
    list: qiRows,
    total: qiTotal,
    page: qiOptions.page,
    pageSize: qiOptions.pageSize,
    totalPage: Math.max(1, Math.ceil(qiTotal / qiOptions.pageSize))
  };
}

async function qiGetEntityById(qiName, qiId) {
  const qiConfig = qiGetEntity(qiName);
  const [qiRows] = await qiPool.query(
    `SELECT ${Object.values(qiConfig.fields).join(', ')} FROM ${qiConfig.table} WHERE qi_id = ? LIMIT 1`,
    [qiId]
  );
  return qiRows[0] || null;
}

async function qiCreateEntity(qiName, qiData) {
  const qiConfig = qiGetEntity(qiName);
  const qiFields = Object.keys(qiData);
  const qiColumns = qiFields.map((qiField) => `qi_${qiField.replace(/[A-Z]/g, (qiLetter) => `_${qiLetter.toLowerCase()}`)}`);
  const qiPlaceholders = qiFields.map(() => '?').join(', ');
  const [qiResult] = await qiPool.query(
    `INSERT INTO ${qiConfig.table} (${qiColumns.join(', ')}) VALUES (${qiPlaceholders})`,
    qiFields.map((qiField) => qiData[qiField])
  );
  return qiResult.insertId;
}

async function qiUpdateEntity(qiName, qiId, qiData) {
  const qiConfig = qiGetEntity(qiName);
  const qiFields = Object.keys(qiData);
  const [qiResult] = await qiPool.query(
    `UPDATE ${qiConfig.table} SET ${qiFields.map((qiField) => `qi_${qiField.replace(/[A-Z]/g, (qiLetter) => `_${qiLetter.toLowerCase()}`)} = ?`).join(', ')} WHERE qi_id = ?`,
    [...qiFields.map((qiField) => qiData[qiField]), qiId]
  );
  return qiResult.affectedRows > 0;
}

async function qiDeleteEntity(qiName, qiId) {
  const qiConfig = qiGetEntity(qiName);
  const [qiResult] = await qiPool.query(`DELETE FROM ${qiConfig.table} WHERE qi_id = ?`, [qiId]);
  return qiResult.affectedRows > 0;
}

async function qiCountAdmins() {
  const [qiRows] = await qiPool.query("SELECT COUNT(*) AS qiTotal FROM qi_users WHERE qi_role = 'admin'");
  return Number(qiRows[0].qiTotal);
}

async function qiGetDashboard() {
  const [qiNewsCount, qiVideoCount, qiUserCount, qiNewsCategories, qiVideoCategories, qiLatestNews] = await Promise.all([
    qiPool.query('SELECT COUNT(*) AS qiTotal FROM qi_news'),
    qiPool.query('SELECT COUNT(*) AS qiTotal FROM qi_videos'),
    qiPool.query('SELECT COUNT(*) AS qiTotal FROM qi_users'),
    qiPool.query('SELECT qi_category AS name, COUNT(*) AS count FROM qi_news GROUP BY qi_category ORDER BY count DESC, name ASC'),
    qiPool.query('SELECT qi_category AS name, COUNT(*) AS count FROM qi_videos GROUP BY qi_category ORDER BY count DESC, name ASC'),
    qiPool.query(
      `SELECT qi_id AS id, qi_title AS title, qi_category AS category,
              DATE_FORMAT(qi_publish_time, '%Y-%m-%d %H:%i') AS publishTime
         FROM qi_news
        ORDER BY qi_publish_time DESC, qi_id DESC
        LIMIT 5`
    )
  ]);

  return {
    summary: {
      news: Number(qiNewsCount[0][0].qiTotal),
      videos: Number(qiVideoCount[0][0].qiTotal),
      users: Number(qiUserCount[0][0].qiTotal)
    },
    newsCategories: qiNewsCategories[0].map((qiRow) => ({ name: qiRow.name, count: Number(qiRow.count) })),
    videoCategories: qiVideoCategories[0].map((qiRow) => ({ name: qiRow.name, count: Number(qiRow.count) })),
    latestNews: qiLatestNews[0]
  };
}

module.exports = {
  qiGetEntity,
  qiListEntity,
  qiGetEntityById,
  qiCreateEntity,
  qiUpdateEntity,
  qiDeleteEntity,
  qiCountAdmins,
  qiGetDashboard
};
