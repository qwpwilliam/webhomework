/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-12-11 | 大模型：deepseek-flash
 *
 * 爱奇艺频道页：根据 type 参数渲染电视剧/电影/综艺等筛选与海报网格
 */

document.addEventListener('DOMContentLoaded', () => {
  const qiChannelCatalog = window.qiCatalog;
  if (!qiChannelCatalog) return;

  const qiChannelEscape = (qiValue) =>
    String(qiValue)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const qiChannelQuery = (qiSelector) => document.querySelector(qiSelector);
  const qiChannelAll = (qiSelector) => [...document.querySelectorAll(qiSelector)];

  const qiChannelParams = new URLSearchParams(window.location.search);
  const qiChannelRawType = (qiChannelParams.get('type') || 'tv').toLowerCase();
  const qiChannelAlias = { hot: 'tv', trailer: 'guess', series: 'tv', film: 'movie', cartoon: 'anime' };
  const qiChannelType = qiChannelCatalog.channels[qiChannelRawType]
    ? qiChannelRawType
    : qiChannelAlias[qiChannelRawType] || 'tv';
  const qiChannelMeta = qiChannelCatalog.channels[qiChannelType];

  const qiChannelState = {
    category: '全部',
    region: '全部',
    year: '全部',
    sort: 'heat'
  };

  const qiChannelSortLabels = { heat: '最热', new: '最新', rating: '评分' };

  const qiChannelBadgeClass = (qiBadgeType) => {
    if (qiBadgeType === 'vip') return 'qi_iy__poster-badge--vip';
    if (qiBadgeType === 'solo') return 'qi_iy__poster-badge--solo';
    if (qiBadgeType === 'new') return 'qi_iy__poster-badge--new';
    return '';
  };

  const qiChannelPoster = (qiItem) => `
    <article class="qi_iy__poster-card" data-title="${qiChannelEscape(qiItem.title)}">
      <a class="qi_iy__poster-link qi_iy__card-link" href="./detail.html?title=${encodeURIComponent(qiItem.title)}" data-detail="true" aria-label="${qiChannelEscape(qiItem.title)}">
        <div class="qi_iy__poster-media">
          <img src="./images/iqiyi/${qiChannelEscape(qiItem.image)}" alt="${qiChannelEscape(qiItem.title)}" width="300" height="400" loading="lazy" />
          ${qiItem.badge ? `<span class="qi_iy__poster-badge ${qiChannelBadgeClass(qiItem.badgeType)}">${qiChannelEscape(qiItem.badge)}</span>` : ''}
          ${qiItem.rating ? `<span class="qi_iy__poster-rating">${qiChannelEscape(qiItem.rating)}</span>` : ''}
          <span class="qi_iy__poster-hover"><svg class="qi_iy__icon" aria-hidden="true"><use href="#qi_i_play"></use></svg> 查看详情</span>
        </div>
        <h3 class="qi_iy__poster-title">${qiChannelEscape(qiItem.title)}</h3>
        <p class="qi_iy__poster-desc">${qiChannelEscape(qiItem.desc)}</p>
        <p class="qi_iy__poster-tags">${qiChannelEscape(qiItem.tags)}</p>
      </a>
    </article>`;

  const qiChannelUnique = (qiKey) => ['全部', ...new Set(qiChannelMeta.items.map((qiItem) => String(qiItem[qiKey])))];

  const qiChannelRenderFilters = () => {
    const qiFilterBox = qiChannelQuery('#qi_channel_filters');
    if (!qiFilterBox) return;

    const qiFilterRow = (qiLabel, qiKey, qiValues) => {
      const qiButtons = qiValues
        .map(
          (qiValue) =>
            `<button class="qi_iy__filter-btn${qiChannelState[qiKey] === qiValue ? ' qi_iy__is-active' : ''}" type="button" data-filter="${qiKey}" data-value="${qiChannelEscape(qiValue)}">${qiChannelEscape(qiValue)}</button>`
        )
        .join('');
      return `<div class="qi_iy__filter-row"><span class="qi_iy__filter-label">${qiLabel}</span><div class="qi_iy__filter-options">${qiButtons}</div></div>`;
    };

    const qiSortButtons = Object.entries(qiChannelSortLabels)
      .map(
        ([qiValue, qiLabel]) =>
          `<button class="qi_iy__filter-btn${qiChannelState.sort === qiValue ? ' qi_iy__is-active' : ''}" type="button" data-sort="${qiValue}">${qiLabel}</button>`
      )
      .join('');

    qiFilterBox.innerHTML = [
      qiFilterRow('类型', 'category', qiChannelUnique('category')),
      qiFilterRow('地区', 'region', qiChannelUnique('region')),
      qiFilterRow('年份', 'year', qiChannelUnique('year')),
      `<div class="qi_iy__filter-row"><span class="qi_iy__filter-label">排序</span><div class="qi_iy__filter-options">${qiSortButtons}</div></div>`
    ].join('');
  };

  const qiChannelRenderGrid = () => {
    const qiGrid = qiChannelQuery('#qi_channel_grid');
    const qiCount = qiChannelQuery('#qi_channel_count');
    if (!qiGrid) return;

    const qiFiltered = qiChannelMeta.items
      .filter((qiItem) => qiChannelState.category === '全部' || String(qiItem.category) === qiChannelState.category)
      .filter((qiItem) => qiChannelState.region === '全部' || String(qiItem.region) === qiChannelState.region)
      .filter((qiItem) => qiChannelState.year === '全部' || String(qiItem.year) === qiChannelState.year)
      .sort((qiA, qiB) => {
        if (qiChannelState.sort === 'rating') return Number(qiB.rating || 0) - Number(qiA.rating || 0);
        if (qiChannelState.sort === 'new') return Number(qiB.year || 0) - Number(qiA.year || 0);
        return Number(qiB.heat || 0) - Number(qiA.heat || 0);
      });

    qiGrid.innerHTML = qiFiltered.length
      ? qiFiltered.map(qiChannelPoster).join('')
      : '<div class="qi_iy__channel-empty"><strong>没有找到匹配内容</strong>换一个筛选条件试试</div>';

    if (qiCount) qiCount.textContent = `共 ${qiFiltered.length} 部`;
    console.log('[爱奇艺频道页] 筛选结果：', qiChannelType, qiChannelState, qiFiltered.length);
  };

  const qiChannelRenderHeader = () => {
    const qiTitle = qiChannelQuery('#qi_channel_title');
    const qiIntro = qiChannelQuery('#qi_channel_intro');
    const qiBreadcrumb = qiChannelQuery('#qi_channel_breadcrumb_name');
    const qiBg = qiChannelQuery('#qi_channel_bg');
    if (qiTitle) qiTitle.textContent = qiChannelMeta.name;
    if (qiIntro) qiIntro.textContent = qiChannelMeta.intro;
    if (qiBreadcrumb) qiBreadcrumb.textContent = qiChannelMeta.name;
    if (qiBg) {
      qiBg.src = `./images/iqiyi/${qiChannelMeta.hero || qiChannelMeta.items[0]?.image || qiChannelCatalog.fallbackImage}`;
      qiBg.alt = `${qiChannelMeta.name}频道`;
    }
    document.title = `${qiChannelMeta.name} - 爱奇艺 iQIYI`;
  };

  const qiChannelActiveLabels = {
    tv: '电视剧',
    movie: '电影',
    variety: '综艺',
    anime: '动漫',
    kids: '少儿',
    doc: '纪录片',
    guess: '剧好看'
  };

  const qiChannelSetActiveNav = () => {
    qiChannelAll('.qi_iy__nav-item').forEach((qiItem) => qiItem.classList.remove('qi_iy__is-active'));
    const qiLabel = qiChannelActiveLabels[qiChannelType];
    const qiActive = qiChannelAll('.qi_iy__nav-item').find(
      (qiItem) => qiItem.querySelector('.qi_iy__nav-label')?.textContent.trim() === qiLabel
    );
    if (qiActive) qiActive.classList.add('qi_iy__is-active');
  };

  const qiChannelBindFilters = () => {
    const qiFilterBox = qiChannelQuery('#qi_channel_filters');
    if (!qiFilterBox) return;
    qiFilterBox.addEventListener('click', (qiEvent) => {
      const qiButton = qiEvent.target.closest('.qi_iy__filter-btn');
      if (!qiButton) return;
      if (qiButton.dataset.sort) {
        qiChannelState.sort = qiButton.dataset.sort;
      } else if (qiButton.dataset.filter) {
        qiChannelState[qiButton.dataset.filter] = qiButton.dataset.value;
      }
      qiChannelRenderFilters();
      qiChannelRenderGrid();
    });
  };

  qiChannelRenderHeader();
  qiChannelRenderFilters();
  qiChannelRenderGrid();
  qiChannelBindFilters();
  qiChannelSetActiveNav();
});
