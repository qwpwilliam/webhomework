/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-19 | 大模型：Gemini-3-Flash-Preview
 *
 * 认证控制器：处理用户注册、登录、注销及状态检查
 */

const bcrypt = require('bcryptjs');
const { qiPool } = require('../config/qi_db');
const { qiSuccess, qiFail } = require('../utils/qi_response');

const qiAuthController = {
  /**
   * 注册接口
   */
  async qiRegister(req, res) {
    const { qi_username, qi_password, qi_nickname, qi_email, qi_phone } = req.body;

    // 基本校验
    if (!qi_username || !qi_password) {
      return res.status(400).json(qiFail('用户名和密码不能为空', 1));
    }

    try {
      // 检查用户名是否已存在
      const [existingUsers] = await qiPool.query(
        'SELECT qi_id FROM qi_users WHERE qi_username = ?',
        [qi_username]
      );

      if (existingUsers.length > 0) {
        return res.status(400).json(qiFail('用户名已存在', 1));
      }

      // 密码加密存储（高阶功能：加密功能）
      const qiSalt = await bcrypt.genSalt(10);
      const qiHashedPassword = await bcrypt.hash(qi_password, qiSalt);

      // 插入新用户
      const [result] = await qiPool.query(
        'INSERT INTO qi_users (qi_username, qi_password, qi_nickname, qi_email, qi_phone) VALUES (?, ?, ?, ?, ?)',
        [qi_username, qiHashedPassword, qi_nickname || qi_username, qi_email || null, qi_phone || null]
      );

      return res.json(qiSuccess({ qi_id: result.insertId }, '注册成功'));
    } catch (error) {
      console.error('[注册异常]', error);
      return res.status(500).json(qiFail('注册失败，请稍后再试', 500));
    }
  },

  /**
   * 登录接口
   */
  async qiLogin(req, res) {
    const { qi_username, qi_password } = req.body;

    if (!qi_username || !qi_password) {
      return res.status(400).json(qiFail('用户名和密码不能为空', 1));
    }

    try {
      // 查找用户
      const [users] = await qiPool.query(
        'SELECT qi_id, qi_username, qi_password, qi_nickname, qi_avatar, qi_role FROM qi_users WHERE qi_username = ?',
        [qi_username]
      );

      if (users.length === 0) {
        return res.status(401).json(qiFail('用户名或密码错误', 1));
      }

      const qiUser = users[0];

      // 验证密码
      const qiIsMatch = await bcrypt.compare(qi_password, qiUser.qi_password);
      if (!qiIsMatch) {
        return res.status(401).json(qiFail('用户名或密码错误', 1));
      }

      // 登录状态保持：使用 Session
      return req.session.regenerate((qiError) => {
        if (qiError) {
          console.error('[登录会话创建失败]', qiError.message);
          return res.status(500).json(qiFail('登录会话创建失败，请稍后再试', 500));
        }
        req.session.qiUser = {
          qi_id: qiUser.qi_id,
          qi_username: qiUser.qi_username,
          qi_nickname: qiUser.qi_nickname,
          qi_avatar: qiUser.qi_avatar,
          qi_role: qiUser.qi_role
        };
        return req.session.save((qiSaveError) => {
          if (qiSaveError) {
            console.error('[登录会话保存失败]', qiSaveError.message);
            return res.status(500).json(qiFail('登录状态保存失败，请重试', 500));
          }
          return res.json(qiSuccess(req.session.qiUser, '登录成功'));
        });
      });
    } catch (error) {
      console.error('[登录异常]', error);
      return res.status(500).json(qiFail('登录失败，请稍后再试', 500));
    }
  },

  /**
   * 检查登录状态
   */
  async qiCheckStatus(req, res) {
    if (req.session.qiUser) {
      return res.json(qiSuccess(req.session.qiUser, '已登录'));
    } else {
      return res.status(401).json(qiFail('未登录', 401));
    }
  },

  /**
   * 注销接口
   */
  async qiLogout(req, res) {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json(qiFail('注销失败', 500));
      }
      res.clearCookie('qi.sid');
      return res.json(qiSuccess(null, '注销成功'));
    });
  }
};

module.exports = qiAuthController;
