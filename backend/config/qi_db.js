/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-12-10 | 大模型：deepseek-flash
 *
 * 数据库连接配置
 * 凭据全部来源于 backend/.env（DB_USER / DB_PASSWORD / DB_HOST / DB_NAME），
 * 代码中不得出现任何明文账号或密码。
 */

const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

/** 从环境变量读取的基础连接配置 */
const qiDbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true
};

/** 通用连接参数（不绑定具体库，便于做连接测试） */
const qiConnectionOptions = {
  charset: 'utf8mb4',
  connectTimeout: 5000,
  multipleStatements: false,
  allowPublicKeyRetrieval: true
};

/** 业务查询用连接池（.env 中的默认库） */
const qiPool = mysql.createPool({
  ...qiDbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = { qiDbConfig, qiConnectionOptions, qiPool };
