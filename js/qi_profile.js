/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-12-11 | 大模型：deepseek-flash
 *
 * 爱奇艺个人中心（我的）：登录信息、收藏、观看历史与账号设置
 */

document.addEventListener('DOMContentLoaded', () => {
  const qiProfileQuery = (qiSelector) => document.querySelector(qiSelector);
  const qiProfileAll = (qiSelector) => [...document.querySelectorAll(qiSelector)];
  const qiProfileCatalog = window.qiCatalog;
  const qiProfileEscape = (qiValue) =>
    String(qiValue)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const qiProfilePanel = qiProfileQuery('#qi_profile_list');
  const qiProfileStats = qiProfileAll('.qi_iy__stat-value');
  const qiProfileActions = qiProfileQuery('#qi_profile_actions');
  const qiProfileTabs = qiProfileAll('.qi_iy__profile-tab');
  let qiProfileUser = null;
  let qiProfileTab = 'favorite';

  const qiProfileShowToast = (qiText) => {
    if (typeof window.qiIyShowToast === 'function') window.qiIyShowToast(qiText);
  };

  const qiProfileFavoriteCards = () => {
    if (!qiProfileCatalog) return '';
    const qiTitles = ['云初令', '疯狂动物城2', '狂飙', '莲花楼', '两京十五日', '奔跑吧·大湾区篇'];
    return qiTitles
      .map((qiTitle) => qiProfileCatalog.byTitle[qiTitle])
      .filter(Boolean)
      .map(
        (qiItem) => `
          <article class="qi_iy__card">
            <a class="qi_iy__card-link" href="./detail.html?title=${encodeURIComponent(qiItem.title)}" data-detail="true">
              <div class="qi_iy__card-media">
                <img src="./images/iqiyi/${qiProfileEscape(qiItem.image)}" alt="${qiProfileEscape(qiItem.title)}" width="525" height="294" loading="lazy" />
                ${qiItem.rating ? `<span class="qi_iy__rating">${qiProfileEscape(qiItem.rating)}</span>` : ''}
              </div>
              <h3 class="qi_iy__card-title">${qiProfileEscape(qiItem.title)}</h3>
              <p class="qi_iy__card-desc">${qiProfileEscape(qiItem.desc)}</p>
            </a>
          </article>`
      )
      .join('');
  };

  const qiProfileHistory = () => {
    const qiHistory = [
      ['云初令', 'card-026.jpg', '看到第 3 集 · 45 分钟前'],
      ['两京十五日', 'mini-017.jpg', '看到第 8 集 · 昨天'],
      ['疯狂动物城2', 'card-031.jpg', '看到 01:12:30 · 3 天前'],
      ['奔跑吧·大湾区篇', 'card-043.jpg', '看到 12-08 期 · 上周']
    ];
    return qiHistory
      .map(
        ([qiTitle, qiImage, qiMeta]) => `
          <a class="qi_iy__history-item" href="./detail.html?title=${encodeURIComponent(qiTitle)}">
            <img src="./images/iqiyi/${qiImage}" alt="${qiProfileEscape(qiTitle)}" loading="lazy" />
            <span>
              <p class="qi_iy__history-title">${qiProfileEscape(qiTitle)}</p>
              <p class="qi_iy__history-meta">${qiProfileEscape(qiMeta)}</p>
            </span>
          </a>`
      )
      .join('');
  };

  const qiProfileSettings = () => {
    if (!qiProfileUser) return '';
    return `
      <div class="qi_iy__profile-settings">
        <div class="qi_iy__settings-row"><span>用户名</span><span>${qiProfileEscape(qiProfileUser.qi_username || '')}</span></div>
        <div class="qi_iy__settings-row"><span>昵称</span><span>${qiProfileEscape(qiProfileUser.qi_nickname || '')}</span></div>
        <div class="qi_iy__settings-row"><span>账号角色</span><span>${qiProfileUser.qi_role === 'admin' ? '管理员' : '普通用户'}</span></div>
        <div class="qi_iy__settings-row"><span>用户 ID</span><span>${qiProfileEscape(qiProfileUser.qi_id || '')}</span></div>
        <div class="qi_iy__settings-row"><span>登录方式</span><span>Express Session</span></div>
        <div class="qi_iy__settings-row"><span>数据存储</span><span>MySQL · qi_users</span></div>
      </div>`;
  };

  const qiProfileRender = () => {
    if (!qiProfilePanel) return;
    if (!qiProfileUser) {
      qiProfilePanel.innerHTML = `
        <div class="qi_iy__profile-empty">
          <strong>登录后查看个人中心</strong>
          登录后可以查看收藏、观看历史和账号设置。
        </div>`;
      return;
    }
    if (qiProfileTab === 'favorite') {
      qiProfilePanel.innerHTML = `<div class="qi_iy__profile-cards">${qiProfileFavoriteCards()}</div>`;
    } else if (qiProfileTab === 'history') {
      qiProfilePanel.innerHTML = `<div class="qi_iy__history-list">${qiProfileHistory()}</div>`;
    } else {
      qiProfilePanel.innerHTML = qiProfileSettings();
    }
  };

  const qiProfileSetUser = (qiUser) => {
    qiProfileUser = qiUser;
    const qiAvatar = qiProfileQuery('#qi_profile_avatar');
    const qiName = qiProfileQuery('#qi_profile_name');
    const qiMeta = qiProfileQuery('#qi_profile_meta');
    const qiEyebrow = qiProfileQuery('#qi_profile_eyebrow');

    if (!qiUser) {
      if (qiEyebrow) qiEyebrow.textContent = 'PERSONAL CENTER';
      if (qiAvatar) qiAvatar.textContent = '游客';
      if (qiName) qiName.textContent = '请先登录';
      if (qiMeta) qiMeta.textContent = '登录爱奇艺账号后查看收藏、观看历史与账号设置';
      if (qiProfileActions) {
        qiProfileActions.innerHTML = '<a class="qi_iy__btn qi_iy__btn--primary" href="./qi_login.html">去登录</a><a class="qi_iy__btn qi_iy__btn--ghost" href="./qi_register.html">注册账号</a>';
      }
      qiProfileStats.forEach((qiElement) => {
        qiElement.textContent = '--';
      });
      qiProfileRender();
      return;
    }

    const qiNickname = qiUser.qi_nickname || qiUser.qi_username || '爱奇艺用户';
    if (qiEyebrow) qiEyebrow.textContent = 'PERSONAL CENTER';
    if (qiAvatar) qiAvatar.textContent = qiNickname.slice(0, 1);
    if (qiName) qiName.textContent = qiNickname;
    if (qiMeta) {
      qiMeta.textContent = `@${qiUser.qi_username || 'user'} · ${qiUser.qi_role === 'admin' ? '管理员' : '普通用户'} · 用户 ID ${qiUser.qi_id || ''}`;
    }
    if (qiProfileActions) {
      qiProfileActions.innerHTML = `<a class="qi_iy__btn qi_iy__btn--primary" href="./chat.html">AI 助手</a>${
        qiUser.qi_role === 'admin' ? '<a class="qi_iy__btn qi_iy__btn--ghost" href="./admin.html">管理后台</a>' : ''
      }<button class="qi_iy__btn qi_iy__btn--ghost" type="button" id="qi_profile_logout">退出登录</button>`;
      const qiLogout = qiProfileQuery('#qi_profile_logout');
      if (qiLogout) {
        qiLogout.addEventListener('click', async () => {
          try {
            const qiResponse = await fetch('/api/auth/logout', { method: 'POST' });
            const qiData = await qiResponse.json();
            console.log('[个人中心注销]', qiData);
            if (qiData.code === 0) {
              qiProfileShowToast('已退出登录');
              window.setTimeout(() => window.location.reload(), 400);
            } else {
              qiProfileShowToast(qiData.msg || '注销失败');
            }
          } catch (qiError) {
            console.error('[个人中心注销失败]', qiError);
            qiProfileShowToast('无法连接服务器');
          }
        });
      }
    }

    const qiStats = [12, 8, 5];
    qiProfileStats.forEach((qiElement, qiIndex) => {
      qiElement.textContent = String(qiStats[qiIndex]);
    });
    qiProfileRender();
  };

  qiProfileTabs.forEach((qiTab) => {
    qiTab.addEventListener('click', () => {
      qiProfileTab = qiTab.dataset.tab;
      qiProfileTabs.forEach((qiItem) => qiItem.classList.toggle('qi_iy__is-active', qiItem === qiTab));
      qiProfileRender();
    });
  });

  (async () => {
    try {
      const qiResponse = await fetch('/api/auth/status');
      const qiData = await qiResponse.json();
      console.log('[个人中心登录状态]', qiData);
      if (qiResponse.ok && qiData.code === 0 && qiData.data) {
        qiProfileSetUser(qiData.data);
      } else {
        qiProfileSetUser(null);
      }
    } catch (qiError) {
      console.error('[个人中心登录状态检查失败]', qiError);
      qiProfileSetUser(null);
    }
  })();
});
