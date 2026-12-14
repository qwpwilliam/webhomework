/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-12-11 | 大模型：deepseek-flash
 *
 * 爱奇艺风格首页交互：登录状态、搜索、榜单切换、全部频道弹层、移动端侧栏
 */

document.addEventListener('DOMContentLoaded', () => {
  const qiIy = (qiSelector, qiRoot = document) => qiRoot.querySelector(qiSelector);
  const qiIyAll = (qiSelector, qiRoot = document) => [...qiRoot.querySelectorAll(qiSelector)];
  let qiIyToastTimer = 0;

  const qiIyShowToast = (qiText) => {
    let qiToast = qiIy('#qi_iy_toast');
    if (!qiToast) {
      qiToast = document.createElement('div');
      qiToast.id = 'qi_iy_toast';
      qiToast.className = 'qi_iy__toast';
      qiToast.setAttribute('role', 'status');
      document.body.append(qiToast);
    }
    qiToast.textContent = qiText;
    qiToast.classList.add('qi_iy__is-show');
    window.clearTimeout(qiIyToastTimer);
    qiIyToastTimer = window.setTimeout(() => qiToast.classList.remove('qi_iy__is-show'), 2600);
  };
  window.qiIyShowToast = qiIyShowToast;

  /* ---------- 顶栏滚动状态 ---------- */
  const qiIyTopbar = qiIy('#qi_iy_topbar');
  const qiIyOnScroll = () => {
    if (!qiIyTopbar) return;
    qiIyTopbar.classList.toggle('qi_iy__is-scrolled', window.scrollY > 16);
  };
  qiIyOnScroll();
  window.addEventListener('scroll', qiIyOnScroll, { passive: true });

  /* ---------- 移动端侧栏 ---------- */
  const qiIyCloseSidebar = () => {
    document.body.classList.remove('qi_iy__sidebar-open');
  };

  qiIyAll('[data-action="toggle-sidebar"]').forEach((qiButton) => {
    qiButton.addEventListener('click', () => {
      document.body.classList.toggle('qi_iy__sidebar-open');
    });
  });

  const qiIyScrim = qiIy('.qi_iy__scrim');
  if (qiIyScrim) qiIyScrim.addEventListener('click', qiIyCloseSidebar);

  /* ---------- 全部频道 / 课程弹层 ---------- */
  const qiIyModal = qiIy('#qi_iy_channels');
  const qiIyOpenModal = () => {
    if (!qiIyModal) return;
    qiIyModal.hidden = false;
    document.body.classList.add('qi_iy__no-scroll');
    const qiIyClose = qiIy('.qi_iy__modal-close', qiIyModal);
    if (qiIyClose) qiIyClose.focus();
  };
  const qiIyCloseModal = () => {
    if (!qiIyModal) return;
    qiIyModal.hidden = true;
    document.body.classList.remove('qi_iy__no-scroll');
  };

  qiIyAll('[data-action="channels"]').forEach((qiButton) => {
    qiButton.addEventListener('click', (qiEvent) => {
      qiEvent.preventDefault();
      qiIyCloseSidebar();
      qiIyOpenModal();
    });
  });

  if (qiIyModal) {
    qiIyModal.addEventListener('click', (qiEvent) => {
      if (qiEvent.target === qiIyModal) qiIyCloseModal();
    });
    const qiIyCloseButton = qiIy('.qi_iy__modal-close', qiIyModal);
    if (qiIyCloseButton) qiIyCloseButton.addEventListener('click', qiIyCloseModal);
  }

  /* ---------- 导航点击与滚动高亮 ---------- */
  const qiIyNavItems = qiIyAll('.qi_iy__nav-item');
  const qiIySetActiveNav = (qiTarget) => {
    qiIyNavItems.forEach((qiItem) => {
      qiItem.classList.toggle('qi_iy__is-active', qiItem === qiTarget);
    });
  };

  qiIyNavItems.forEach((qiItem) => {
    qiItem.addEventListener('click', () => {
      qiIySetActiveNav(qiItem);
      qiIyCloseSidebar();
    });
  });

  const qiIySections = qiIyAll('.qi_iy__section[id]');
  if ('IntersectionObserver' in window && qiIySections.length) {
    const qiIyObserver = new IntersectionObserver(
      (qiEntries) => {
        const qiVisible = qiEntries
          .filter((qiEntry) => qiEntry.isIntersecting)
          .sort((qiA, qiB) => qiB.intersectionRatio - qiA.intersectionRatio)[0];
        if (!qiVisible) return;
        const qiLink = qiIy(`.qi_iy__nav-item[href="#${qiVisible.target.id}"]`);
        if (qiLink) qiIySetActiveNav(qiLink);
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: [0, 0.1, 0.4] }
    );
    qiIySections.forEach((qiSection) => qiIyObserver.observe(qiSection));
  }

  /* ---------- 通用演示按钮 ---------- */
  qiIyAll('[data-toast]').forEach((qiButton) => {
    qiButton.addEventListener('click', (qiEvent) => {
      qiEvent.preventDefault();
      qiIyShowToast(qiButton.dataset.toast || '演示功能尚未接入');
    });
  });

  /* ---------- 卡片点击（事件委托，兼容频道页动态卡片） ---------- */
  document.addEventListener('click', (qiEvent) => {
    const qiLink = qiEvent.target.closest('.qi_iy__card-link');
    if (!qiLink) return;
    const qiHref = qiLink.getAttribute('href') || '';
    if (qiHref.includes('detail.html')) return;
    qiEvent.preventDefault();
    const qiCard = qiLink.closest('.qi_iy__card');
    const qiTitle = qiCard ? qiCard.dataset.title || '该内容' : '该内容';
    console.log('[爱奇艺首页] 点击卡片：', qiTitle);
    qiIyShowToast(`《${qiTitle}》为演示内容，播放功能尚未接入`);
  });

  /* ---------- 正在热播切换 ---------- */
  const qiIyTabGroups = qiIyAll('[data-tabs]');
  qiIyTabGroups.forEach((qiGroup) => {
    const qiGridName = qiGroup.dataset.tabs;
    const qiGrid = qiIy(`[data-grid="${qiGridName}"]`);
    if (!qiGrid) return;
    const qiCards = qiIyAll('.qi_iy__card, .qi_iy__ad-card', qiGrid);
    qiCards.forEach((qiCard, qiIndex) => {
      qiCard.dataset.base = String(qiIndex);
    });

    qiGroup.addEventListener('click', (qiEvent) => {
      const qiButton = qiEvent.target.closest('.qi_iy__tab');
      if (!qiButton) return;
      qiGroup.querySelectorAll('.qi_iy__tab').forEach((qiTab) => {
        qiTab.classList.toggle('qi_iy__is-active', qiTab === qiButton);
      });

      const qiMode = qiButton.dataset.tab;
      const qiAd = qiCards.find((qiCard) => qiCard.classList.contains('qi_iy__ad-card'));
      const qiRest = qiCards.filter((qiCard) => qiCard !== qiAd);

      qiRest.sort((qiA, qiB) => {
        if (qiMode === 'hot') {
          return Number(qiB.dataset.heat || 0) - Number(qiA.dataset.heat || 0);
        }
        if (qiMode === 'new') {
          return Number(qiA.dataset.order || 0) - Number(qiB.dataset.order || 0);
        }
        return Number(qiA.dataset.base || 0) - Number(qiB.dataset.base || 0);
      });

      if (qiAd) qiGrid.append(qiAd);
      qiRest.forEach((qiCard) => qiGrid.append(qiCard));
    });
  });

  /* ---------- 搜索 ---------- */
  const qiIySearchInput = qiIy('#qi_iy_search_input');
  const qiIySearchSubmit = qiIy('#qi_iy_search_submit');
  const qiIyGetSearchCards = () =>
    qiIyAll('.qi_iy__card, .qi_iy__ad-card, .qi_iy__poster-card');

  const qiIyFilterCards = () => {
    const qiKeyword = (qiIySearchInput?.value || '').trim().toLowerCase();
    let qiCount = 0;
    qiIyGetSearchCards().forEach((qiCard) => {
      const qiMatch = !qiKeyword || qiCard.textContent.toLowerCase().includes(qiKeyword);
      qiCard.hidden = !qiMatch;
      if (qiMatch) qiCount += 1;
    });
    return { qiKeyword, qiCount };
  };

  if (qiIySearchInput) {
    qiIySearchInput.addEventListener('input', () => {
      const { qiKeyword, qiCount } = qiIyFilterCards();
      if (qiKeyword && qiCount === 0) qiIyShowToast('没有找到匹配的影视内容，换个关键词试试');
    });

    qiIySearchInput.addEventListener('keydown', (qiEvent) => {
      if (qiEvent.key === 'Enter') {
        qiEvent.preventDefault();
        qiIyRunSearch();
      }
    });
  }

  const qiIyRunSearch = () => {
    const { qiKeyword, qiCount } = qiIyFilterCards();
    if (!qiKeyword) {
      qiIyShowToast('请输入片名、演员或关键词');
      return;
    }
    qiIyShowToast(`找到 ${qiCount} 个与“${qiKeyword}”相关的内容`);
    const qiFirst = qiIyGetSearchCards().find((qiCard) => !qiCard.hidden);
    if (qiFirst) qiFirst.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (qiIySearchSubmit) {
    qiIySearchSubmit.addEventListener('click', qiIyRunSearch);
  }

  /* ---------- 登录状态 ---------- */
  const qiIyUserBox = qiIy('#qi_iy_user');
  const qiIyLogout = async () => {
    try {
      const qiResponse = await fetch('/api/auth/logout', { method: 'POST' });
      const qiData = await qiResponse.json();
      console.log('[爱奇艺首页注销响应]', qiData);
      if (qiData.code === 0) {
        qiIyShowToast('已退出登录');
        window.setTimeout(() => window.location.reload(), 400);
      } else {
        qiIyShowToast(qiData.msg || '注销失败');
      }
    } catch (qiError) {
      console.error('[爱奇艺首页注销失败]', qiError);
      qiIyShowToast('无法连接服务器，请稍后重试');
    }
  };

  const qiIyRenderGuest = () => {
    if (!qiIyUserBox) return;
    qiIyUserBox.replaceChildren();
    const qiLogin = document.createElement('a');
    qiLogin.className = 'qi_iy__login';
    qiLogin.href = './qi_login.html';
    qiLogin.textContent = '登录';
    const qiRegister = document.createElement('a');
    qiRegister.href = './qi_register.html';
    qiRegister.textContent = '注册';
    const qiLinks = document.createElement('span');
    qiLinks.className = 'qi_iy__user-links';
    qiLinks.append(qiRegister);
    qiIyUserBox.append(qiLogin, qiLinks);
  };

  const qiIyLoadUser = async () => {
    if (!qiIyUserBox) return;
    try {
      const qiResponse = await fetch('/api/auth/status');
      const qiData = await qiResponse.json();
      console.log('[爱奇艺首页登录状态]', qiData);
      if (!qiResponse.ok || qiData.code !== 0 || !qiData.data) {
        qiIyRenderGuest();
        return;
      }

      const qiUser = qiData.data;
      const qiNickname = qiUser.qi_nickname || qiUser.qi_username || '用户';
      qiIyUserBox.replaceChildren();

      const qiAvatar = document.createElement('span');
      qiAvatar.className = 'qi_iy__avatar';
      qiAvatar.textContent = qiNickname.slice(0, 1);

      const qiName = document.createElement('span');
      qiName.className = 'qi_iy__user-name';
      qiName.textContent = qiNickname;

      const qiLinks = document.createElement('span');
      qiLinks.className = 'qi_iy__user-links';
      const qiProfileLink = document.createElement('a');
      qiProfileLink.href = './profile.html';
      qiProfileLink.textContent = '个人中心';
      qiLinks.append(qiProfileLink);
      if (qiUser.qi_role === 'admin') {
        const qiAdmin = document.createElement('a');
        qiAdmin.href = './admin.html';
        qiAdmin.textContent = '管理后台';
        qiLinks.append(qiAdmin);
      }
      const qiChat = document.createElement('a');
      qiChat.href = './chat.html';
      qiChat.textContent = 'AI 助手';
      qiLinks.append(qiChat);

      const qiLogoutLink = document.createElement('a');
      qiLogoutLink.href = '#';
      qiLogoutLink.textContent = '注销';
      qiLogoutLink.addEventListener('click', (qiEvent) => {
        qiEvent.preventDefault();
        qiIyLogout();
      });
      qiLinks.append(qiLogoutLink);

      qiIyUserBox.append(qiAvatar, qiName, qiLinks);
    } catch (qiError) {
      console.error('[爱奇艺首页登录状态检查失败]', qiError);
      qiIyRenderGuest();
    }
  };

  qiIyLoadUser();

  /* ---------- 键盘 Esc ---------- */
  document.addEventListener('keydown', (qiEvent) => {
    if (qiEvent.key !== 'Escape') return;
    if (qiIyModal && !qiIyModal.hidden) qiIyCloseModal();
    qiIyCloseSidebar();
  });
});
