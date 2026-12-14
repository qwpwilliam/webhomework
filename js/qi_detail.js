/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-12-11 | 大模型：deepseek-flash
 *
 * 爱奇艺影视详情页：读取片名、渲染头图/选集/相关推荐
 */

document.addEventListener('DOMContentLoaded', () => {
  const qiDetailCatalog = window.qiCatalog;
  if (!qiDetailCatalog) return;

  const qiDetailEscape = (qiValue) =>
    String(qiValue)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const qiDetailQuery = (qiSelector) => document.querySelector(qiSelector);
  const qiDetailShowToast = (qiText) => {
    if (typeof window.qiIyShowToast === 'function') window.qiIyShowToast(qiText);
  };

  const qiDetailParams = new URLSearchParams(window.location.search);
  const qiDetailRequested = (qiDetailParams.get('title') || '').trim();
  const qiDetailFallback = qiDetailCatalog.byTitle['云初令'] || Object.values(qiDetailCatalog.byTitle)[0];
  const qiDetailItem = qiDetailCatalog.byTitle[qiDetailRequested] || qiDetailFallback;
  if (!qiDetailItem) return;

  const qiDetailImage = `./images/iqiyi/${qiDetailItem.image || qiDetailCatalog.fallbackImage}`;
  const qiDetailBackdrop = `./images/iqiyi/${
    qiDetailItem.title === '云初令' ? 'hero-game.jpg' : qiDetailItem.image || qiDetailCatalog.fallbackImage
  }`;
  document.title = `${qiDetailItem.title} - 爱奇艺 iQIYI`;

  const qiDetailSetText = (qiSelector, qiText) => {
    const qiElement = qiDetailQuery(qiSelector);
    if (qiElement) qiElement.textContent = qiText;
  };
  const qiDetailSetImage = (qiSelector, qiSrc, qiAlt) => {
    const qiElement = qiDetailQuery(qiSelector);
    if (qiElement) {
      qiElement.src = qiSrc;
      qiElement.alt = qiAlt;
    }
  };

  qiDetailSetImage('#qi_detail_bg', qiDetailBackdrop, qiDetailItem.title);
  qiDetailSetImage('#qi_detail_poster', qiDetailImage, qiDetailItem.title);
  qiDetailSetText('#qi_detail_breadcrumb_name', qiDetailItem.category || '影视');
  qiDetailSetText('#qi_detail_title', qiDetailItem.title);
  qiDetailSetText('#qi_detail_rating', qiDetailItem.rating || '8.0');
  qiDetailSetText('#qi_detail_desc', qiDetailItem.desc || '精彩内容持续更新');
  qiDetailSetText('#qi_detail_cast', qiDetailItem.cast || '爱奇艺精选');
  qiDetailSetText('#qi_detail_year', `${qiDetailItem.year || 2026}`);
  qiDetailSetText('#qi_detail_region', qiDetailItem.region || '大陆');
  qiDetailSetText('#qi_detail_category', qiDetailItem.category || '影视');
  qiDetailSetText('#qi_detail_episodes', `全 ${qiDetailItem.episodes || 1} 集`);
  qiDetailSetText('#qi_detail_episode_count', `全 ${qiDetailItem.episodes || 1} 集`);
  qiDetailSetText('#qi_detail_current', '第 1 集');

  const qiDetailTags = (qiDetailItem.tags || '').split('·').map((qiTag) => qiTag.trim()).filter(Boolean);
  const qiDetailTagsBox = qiDetailQuery('#qi_detail_tags');
  if (qiDetailTagsBox) {
    qiDetailTagsBox.innerHTML = qiDetailTags
      .map((qiTag) => `<span class="qi_iy__detail-tag">${qiDetailEscape(qiTag)}</span>`)
      .join('');
  }

  /* 选集 */
  const qiDetailEpisodeBox = qiDetailQuery('#qi_detail_episode_grid');
  if (qiDetailEpisodeBox) {
    const qiDetailEpisodeCount = Math.min(Number(qiDetailItem.episodes) || 1, 24);
    qiDetailEpisodeBox.innerHTML = Array.from(
      { length: qiDetailEpisodeCount },
      (qiValue, qiIndex) =>
        `<button class="qi_iy__episode-btn${qiIndex === 0 ? ' qi_iy__is-active' : ''}" type="button" data-episode="${qiIndex + 1}">第 ${qiIndex + 1} 集</button>`
    ).join('');

    qiDetailEpisodeBox.addEventListener('click', (qiEvent) => {
      const qiButton = qiEvent.target.closest('.qi_iy__episode-btn');
      if (!qiButton) return;
      qiDetailEpisodeBox.querySelectorAll('.qi_iy__episode-btn').forEach((qiItem) => {
        qiItem.classList.remove('qi_iy__is-active');
      });
      qiButton.classList.add('qi_iy__is-active');
      qiDetailSetText('#qi_detail_current', `第 ${qiButton.dataset.episode} 集`);
      qiDetailShowToast(`《${qiDetailItem.title}》第 ${qiButton.dataset.episode} 集为演示播放`);
    });
  }

  /* 相关推荐 */
  const qiDetailRelatedBox = qiDetailQuery('#qi_detail_related');
  if (qiDetailRelatedBox) {
    const qiDetailRelated = Object.values(qiDetailCatalog.byTitle)
      .filter((qiItem) => qiItem.title !== qiDetailItem.title)
      .slice(0, 6);
    qiDetailRelatedBox.innerHTML = qiDetailRelated
      .map(
        (qiItem) => `
          <article class="qi_iy__card">
            <a class="qi_iy__card-link" href="./detail.html?title=${encodeURIComponent(qiItem.title)}" data-detail="true" aria-label="${qiDetailEscape(qiItem.title)}">
              <div class="qi_iy__card-media">
                <img src="./images/iqiyi/${qiDetailEscape(qiItem.image)}" alt="${qiDetailEscape(qiItem.title)}" width="525" height="294" loading="lazy" />
                ${qiItem.rating ? `<span class="qi_iy__rating">${qiDetailEscape(qiItem.rating)}</span>` : ''}
              </div>
              <h3 class="qi_iy__card-title">${qiDetailEscape(qiItem.title)}</h3>
              <p class="qi_iy__card-desc">${qiDetailEscape(qiItem.desc)}</p>
            </a>
          </article>`
      )
      .join('');
  }

  /* 播放/收藏按钮 */
  document.querySelectorAll('[data-detail-play]').forEach((qiButton) => {
    qiButton.addEventListener('click', () => {
      qiDetailShowToast(`《${qiDetailItem.title}》播放器为课程演示，视频源尚未接入`);
    });
  });
  document.querySelectorAll('[data-detail-favorite]').forEach((qiButton) => {
    qiButton.addEventListener('click', () => {
      qiDetailShowToast(`已把《${qiDetailItem.title}》加入片单（演示）`);
    });
  });

  /* 侧栏高亮 */
  const qiDetailChannelMap = {
    古装: 'tv',
    悬疑: 'tv',
    都市: 'tv',
    喜剧: 'tv',
    历史: 'tv',
    动画: 'anime',
    真人秀: 'variety',
    纪录片: 'doc'
  };
  const qiDetailChannel = qiDetailChannelMap[qiDetailItem.category] || 'tv';
  const qiDetailActiveLabels = {
    tv: '电视剧',
    movie: '电影',
    variety: '综艺',
    anime: '动漫',
    kids: '少儿',
    doc: '纪录片'
  };
  const qiDetailActiveLabel = qiDetailActiveLabels[qiDetailChannel];
  const qiDetailChannelLink = document.querySelector('#qi_detail_channel_link');
  if (qiDetailChannelLink) {
    qiDetailChannelLink.href = `./channel.html?type=${qiDetailChannel}`;
    qiDetailChannelLink.textContent = qiDetailActiveLabel;
  }
  document.querySelectorAll('.qi_iy__nav-item').forEach((qiItem) => qiItem.classList.remove('qi_iy__is-active'));
  const qiDetailActive = [...document.querySelectorAll('.qi_iy__nav-item')].find(
    (qiItem) => qiItem.querySelector('.qi_iy__nav-label')?.textContent.trim() === qiDetailActiveLabel
  );
  if (qiDetailActive) qiDetailActive.classList.add('qi_iy__is-active');

  console.log('[爱奇艺详情页] 当前内容：', qiDetailItem);
});
