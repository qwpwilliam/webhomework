/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-19 | 大模型：Gemini-3-Flash-Preview
 * 说明：2026-11-19 由 deepseek-flash 修复 GB18030 转码造成的乱码
 *
 * 初始化用户表 qi_users，并写入 8 条测试账号（密码统一 123456，bcrypt 加密）
 * 运行方式：node qi_init_users.js
 */

const { qiPool } = require('./config/qi_db');

async function initUsersTable() {
  const connection = await qiPool.getConnection();
  try {
    console.log('正在创建 qi_users 表...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS qi_users (
        qi_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
        qi_username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
        qi_password VARCHAR(255) NOT NULL COMMENT '加密后的密码',
        qi_nickname VARCHAR(50) NOT NULL DEFAULT '' COMMENT '昵称',
        qi_avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像路径',
        qi_email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
        qi_phone VARCHAR(20) DEFAULT NULL COMMENT '电话',
        qi_created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
        qi_updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
        PRIMARY KEY (qi_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户信息表';
    `);

    // 检查是否已有数据，避免重复插入
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM qi_users');
    if (rows[0].count === 0) {
      console.log('正在插入测试用户数据...');
      const bcrypt = require('bcryptjs');
      const password = await bcrypt.hash('123456', 10);
      const testUsers = [
        ['qi_admin', password, '管理员', 'admin@example.com', '13800138000'],
        ['qi_user1', password, '齐元铭01', 'user1@example.com', '13800138001'],
        ['qi_user2', password, '齐元铭02', 'user2@example.com', '13800138002'],
        ['qi_user3', password, '齐元铭03', 'user3@example.com', '13800138003'],
        ['qi_user4', password, '齐元铭04', 'user4@example.com', '13800138004'],
        ['qi_user5', password, '齐元铭05', 'user5@example.com', '13800138005'],
        ['qi_user6', password, '齐元铭06', 'user6@example.com', '13800138006'],
        ['qi_user7', password, '齐元铭07', 'user7@example.com', '13800138007'],
      ];

      for (const user of testUsers) {
        await connection.query(
          'INSERT INTO qi_users (qi_username, qi_password, qi_nickname, qi_email, qi_phone) VALUES (?, ?, ?, ?, ?)',
          user
        );
      }
      console.log('测试用户数据插入成功。');
    } else {
      console.log('qi_users 已有数据，跳过插入。');
    }
  } catch (error) {
    console.error('初始化 qi_users 表失败:', error);
  } finally {
    connection.release();
    process.exit();
  }
}

initUsersTable();
