/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-19 | 大模型：Gemini-3-Flash-Preview
 *
 * 全局认证脚本：用于检查登录状态、更新 UI 和处理注销
 */

const qiAuth = {
  /**
   * 检查登录状态并更新 UI
   */
  async checkStatus() {
    try {
      const res = await fetch('/api/auth/status');
      const data = await res.json();
      
      const userBox = document.getElementById('qi_user_status_box');
      if (!userBox) return;
      userBox.replaceChildren();

      if (data.code === 0) {
        const user = data.data;
        const greeting = document.createElement('span');
        greeting.textContent = `欢迎您，${user.qi_nickname || user.qi_username}`;
        greeting.style.marginRight = '15px';
        userBox.append(greeting);
        if (user.qi_role === 'admin') {
          const adminLink = document.createElement('a');
          adminLink.href = './admin.html';
          adminLink.textContent = '管理后台';
          adminLink.style.marginRight = '15px';
          userBox.append(adminLink);
          const adminCard = document.getElementById('qi_admin_card');
          if (adminCard) adminCard.hidden = false;
        }
        const logoutLink = document.createElement('a');
        logoutLink.href = '#';
        logoutLink.textContent = '注销';
        logoutLink.addEventListener('click', (qiEvent) => {
          qiEvent.preventDefault();
          qiAuth.logout();
        });
        userBox.append(logoutLink);
      } else {
        const loginLink = document.createElement('a');
        loginLink.href = './qi_login.html';
        loginLink.textContent = '登录';
        loginLink.style.marginRight = '15px';
        const registerLink = document.createElement('a');
        registerLink.href = './qi_register.html';
        registerLink.textContent = '注册';
        userBox.append(loginLink, registerLink);
      }
    } catch (err) {
      console.error('检查登录状态失败:', err);
    }
  },

  /**
   * 注销登录
   */
  async logout() {
    if (!confirm('确定要退出登录吗？')) return;

    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      const data = await res.json();
      if (data.code === 0) {
        alert('已成功注销');
        window.location.reload();
      } else {
        alert('注销失败：' + data.msg);
      }
    } catch (err) {
      console.error('注销失败:', err);
    }
  }
};

// 页面加载完成后检查状态
document.addEventListener('DOMContentLoaded', () => {
  qiAuth.checkStatus();
});
