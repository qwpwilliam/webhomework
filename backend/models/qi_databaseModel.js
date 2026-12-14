/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * 数据库连接测试 - 数据模型层（MVC 中的 M）
 * 只负责与 MySQL 交互，不做参数校验、不拼 HTTP 响应。
 */

const mysql = require('mysql2/promise');
const { qiDbConfig, qiConnectionOptions } = require('../config/qi_db');

/**
 * 使用传入的账号信息尝试连接 MySQL
 * @param {{user:string,password:string,host?:string,port?:number,database?:string}} qiOptions
 * @returns {Promise<{version:string,host:string,port:number,user:string,database:string,databaseExists:boolean}>}
 */
async function qiTestConnection(qiOptions) {
  const qiTargetHost = qiOptions.host || qiDbConfig.host;
  const qiTargetPort = Number(qiOptions.port) || qiDbConfig.port;
  const qiTargetDatabase = qiOptions.database || qiDbConfig.database || '';

  const qiConn = await mysql.createConnection({
    ...qiConnectionOptions,
    host: qiTargetHost,
    port: qiTargetPort,
    user: qiOptions.user,
    password: qiOptions.password
  });

  try {
    const [qiVersionRows] = await qiConn.query('SELECT VERSION() AS qiVersion');
    const qiDbListRows = qiTargetDatabase
      ? (
          await qiConn.query('SELECT SCHEMA_NAME AS qiSchemaName FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ?', [
            qiTargetDatabase
          ])
        )[0]
      : [];

    return {
      version: qiVersionRows[0].qiVersion,
      host: qiTargetHost,
      port: qiTargetPort,
      user: qiOptions.user,
      database: qiTargetDatabase,
      databaseExists: qiDbListRows.length > 0
    };
  } finally {
    await qiConn.end().catch(() => {});
  }
}

/**
 * 使用 .env 中的配置测试默认数据库连接（不向调用方暴露任何凭据）
 * @returns {Promise<{version:string,host:string,port:number,database:string,databaseExists:boolean,tableCount:number}>}
 */
async function qiTestDefaultConnection() {
  const qiConn = await mysql.createConnection({ ...qiConnectionOptions, ...qiDbConfig });

  try {
    const [qiVersionRows] = await qiConn.query('SELECT VERSION() AS qiVersion, DATABASE() AS qiDatabase');
    const [qiTableRows] = await qiConn.query(
      'SELECT COUNT(*) AS qiTableCount FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?',
      [qiDbConfig.database]
    );

    return {
      version: qiVersionRows[0].qiVersion,
      host: qiDbConfig.host,
      port: qiDbConfig.port,
      database: qiVersionRows[0].qiDatabase || qiDbConfig.database,
      databaseExists: Boolean(qiVersionRows[0].qiDatabase),
      tableCount: Number(qiTableRows[0].qiTableCount) || 0
    };
  } finally {
    await qiConn.end().catch(() => {});
  }
}

module.exports = { qiTestConnection, qiTestDefaultConnection };
