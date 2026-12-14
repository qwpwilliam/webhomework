/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * 科技新闻列表页脚本
 * 数据来源：GET /api/news（MySQL 表 qi_news）
 * 服务器返回的数据与错误信息全部输出到浏览器控制台
 */

(function () {
  'use strict';

  /** 页面状态 */
  var qiState = {
    page: 1,
    pageSize: 9,
    category: '全部',
    keyword: ''
  };

  var qiEls = {
    grid: document.getElementById('qiNewsGrid'),
    pager: document.getElementById('qiPager'),
    chips: document.getElementById('qiChips'),
    searchForm: document.getElementById('qiSearchForm'),
    keyword: document.getElementById('qiKeyword'),
    apiUrl: document.getElementById('qiApiUrl'),
    apiLink: document.getElementById('qiApiLink'),
    rawBody: document.getElementById('qiRawBody')
  };

  /** 数字格式化：12840 -> 1.3万 */
  function qiFormatViews(qiValue) {
    var qiNumber = Number(qiValue) || 0;
    if (qiNumber >= 10000) {
      return (qiNumber / 10000).toFixed(1) + '万';
    }
    return String(qiNumber);
  }

  /** 组装当前请求地址 */
  function qiBuildUrl() {
    var qiParts = ['page=' + qiState.page, 'pageSize=' + qiState.pageSize];
    if (qiState.category && qiState.category !== '全部') {
      qiParts.push('category=' + encodeURIComponent(qiState.category));
    }
    if (qiState.keyword) {
      qiParts.push('keyword=' + encodeURIComponent(qiState.keyword));
    }
    return '/api/news?' + qiParts.join('&');
  }

  /** 把接口地址同步到页面顶部，便于直接查看原始 JSON */
  function qiSyncApiBar(qiUrl) {
    qiEls.apiUrl.textContent = 'GET ' + decodeURI(qiUrl);
    qiEls.apiLink.setAttribute('href', qiUrl);
  }

  /** 骨架屏 */
  function qiRenderSkeleton() {
    qiEls.grid.innerHTML = '';
    for (var qiI = 0; qiI < qiState.pageSize; qiI++) {
      var qiBox = document.createElement('div');
      qiBox.className = 'qi_skeleton';

      var qiCover = document.createElement('div');
      qiCover.className = 'qi_skeleton__cover';

      var qiBody = document.createElement('div');
      qiBody.className = 'qi_skeleton__body';
      ['wide', 'mid', 'short'].forEach(function (qiSize) {
        var qiLine = document.createElement('div');
        qiLine.className = 'qi_skeleton__line qi_skeleton__line--' + qiSize;
        qiBody.appendChild(qiLine);
      });

      qiBox.appendChild(qiCover);
      qiBox.appendChild(qiBody);
      qiEls.grid.appendChild(qiBox);
    }
    qiEls.pager.innerHTML = '';
  }

  /** 统一的状态 / 错误提示 */
  function qiShowState(qiText, qiIsError) {
    qiEls.grid.innerHTML = '';
    var qiBox = document.createElement('div');
    qiBox.className = 'qi_state_line' + (qiIsError ? ' qi_state_line--error' : '');
    qiBox.textContent = qiText;
    qiEls.grid.appendChild(qiBox);
    qiEls.pager.innerHTML = '';
  }

  /** 渲染单张新闻卡片 */
  function qiCreateCard(qiNews) {
    var qiCard = document.createElement('article');
    qiCard.className = 'qi_news_card';

    /* 封面区 */
    var qiCoverBox = document.createElement('div');
    qiCoverBox.className = 'qi_news_card__cover-link';

    var qiImg = document.createElement('img');
    qiImg.className = 'qi_news_card__cover';
    qiImg.src = './' + qiNews.cover;
    qiImg.alt = qiNews.title;
    qiImg.loading = 'lazy';
    qiCoverBox.appendChild(qiImg);

    var qiBadge = document.createElement('span');
    qiBadge.className = 'qi_news_card__badge';
    qiBadge.textContent = qiNews.category;
    qiCoverBox.appendChild(qiBadge);

    if (Number(qiNews.isTop) === 1) {
      var qiTop = document.createElement('span');
      qiTop.className = 'qi_news_card__top';
      qiTop.textContent = '置顶';
      qiCoverBox.appendChild(qiTop);
    }

    /* 文字区 */
    var qiBody = document.createElement('div');
    qiBody.className = 'qi_news_card__body';

    var qiTitle = document.createElement('h3');
    qiTitle.className = 'qi_news_card__title';
    qiTitle.textContent = qiNews.title;

    var qiSummary = document.createElement('p');
    qiSummary.className = 'qi_news_card__summary';
    qiSummary.textContent = qiNews.summary;

    var qiMeta = document.createElement('div');
    qiMeta.className = 'qi_news_card__meta';

    [
      qiNews.source,
      qiNews.author,
      qiNews.publishTime,
      '阅读 ' + qiFormatViews(qiNews.viewCount)
    ].forEach(function (qiText) {
      if (!qiText) {
        return;
      }
      var qiSpan = document.createElement('span');
      qiSpan.textContent = qiText;
      qiMeta.appendChild(qiSpan);

      var qiDot = document.createElement('span');
      qiDot.className = 'qi_dot';
      qiMeta.appendChild(qiDot);
    });

    /* 每条数据对应一个后端接口链接 */
    var qiLink = document.createElement('a');
    qiLink.className = 'qi_api__link';
    qiLink.href = '/api/news/' + qiNews.id;
    qiLink.target = '_blank';
    qiLink.rel = 'noopener';
    qiLink.textContent = '接口数据 ↗';
    qiMeta.appendChild(qiLink);

    qiBody.appendChild(qiTitle);
    qiBody.appendChild(qiSummary);
    qiBody.appendChild(qiMeta);

    qiCard.appendChild(qiCoverBox);
    qiCard.appendChild(qiBody);
    return qiCard;
  }

  /** 渲染列表 */
  function qiRenderList(qiPayload) {
    qiEls.grid.innerHTML = '';
    qiPayload.list.forEach(function (qiNews) {
      qiEls.grid.appendChild(qiCreateCard(qiNews));
    });
  }

  /** 渲染分页按钮 */
  function qiRenderPager(qiPayload) {
    qiEls.pager.innerHTML = '';
    var qiTotalPage = qiPayload.totalPage || 1;
    var qiCurrent = qiPayload.page || 1;

    function qiAddBtn(qiText, qiPage, qiDisabled, qiActive) {
      var qiBtn = document.createElement('button');
      qiBtn.type = 'button';
      qiBtn.className = 'qi_pager__btn' + (qiActive ? ' qi_pager__btn--active' : '');
      qiBtn.textContent = qiText;
      qiBtn.disabled = Boolean(qiDisabled);
      if (!qiDisabled && !qiActive) {
        qiBtn.addEventListener('click', function () {
          qiState.page = qiPage;
          qiLoadNews();
        });
      }
      qiEls.pager.appendChild(qiBtn);
    }

    qiAddBtn('上一页', qiCurrent - 1, qiCurrent <= 1, false);

    var qiStart = Math.max(1, qiCurrent - 2);
    var qiEnd = Math.min(qiTotalPage, qiStart + 4);
    qiStart = Math.max(1, qiEnd - 4);

    for (var qiP = qiStart; qiP <= qiEnd; qiP++) {
      qiAddBtn(String(qiP), qiP, false, qiP === qiCurrent);
    }

    qiAddBtn('下一页', qiCurrent + 1, qiCurrent >= qiTotalPage, false);

    var qiInfo = document.createElement('span');
    qiInfo.className = 'qi_pager__info';
    qiInfo.textContent = '共 ' + qiPayload.total + ' 条 · 第 ' + qiCurrent + '/' + qiTotalPage + ' 页';
    qiEls.pager.appendChild(qiInfo);
  }

  /** 渲染原始 JSON */
  function qiRenderRaw(qiData) {
    qiEls.rawBody.textContent = JSON.stringify(qiData, null, 2);
  }

  /** 拉取新闻列表 */
  function qiLoadNews() {
    var qiUrl = qiBuildUrl();
    qiSyncApiBar(qiUrl);
    qiRenderSkeleton();
    console.log('[新闻] 请求接口：', qiUrl);

    fetch(qiUrl, { method: 'GET' })
      .then(function (qiResponse) {
        return qiResponse.json().then(function (qiBody) {
          return { qiOk: qiResponse.ok, qiBody: qiBody };
        });
      })
      .then(function (qiPack) {
        var qiBody = qiPack.qiBody;
        console.log('[新闻] 接口响应：', qiBody);

        if (!qiBody || qiBody.code !== 0) {
          qiShowState('接口返回失败：' + ((qiBody && qiBody.msg) || '未知错误'), true);
          console.error('[新闻] 接口返回失败：', qiBody);
          return;
        }

        var qiData = qiBody.data;
        qiRenderRaw(qiBody);

        if (!qiData.list || qiData.list.length === 0) {
          qiShowState('没有符合条件的新闻，试试更换分类或关键字');
          console.log('[新闻] 查询结果为空');
          return;
        }

        qiRenderList(qiData);
        qiRenderPager(qiData);
        console.log('[新闻] 已渲染 ' + qiData.list.length + ' 条，共 ' + qiData.total + ' 条记录');
      })
      .catch(function (qiError) {
        qiShowState('请求失败：无法访问后端接口，请确认服务已在 8416 端口启动', true);
        console.error('[新闻] 请求异常：', qiError);
      });
  }

  /** 拉取分类并渲染筛选按钮 */
  function qiLoadCategories() {
    fetch('/api/news/categories', { method: 'GET' })
      .then(function (qiResponse) {
        return qiResponse.json();
      })
      .then(function (qiBody) {
        console.log('[新闻] 分类接口响应：', qiBody);
        if (!qiBody || qiBody.code !== 0) {
          console.error('[新闻] 分类接口返回失败：', qiBody);
          return;
        }

        var qiAllCount = qiBody.data.list.reduce(function (qiSum, qiItem) {
          return qiSum + qiItem.count;
        }, 0);

        var qiAllBtn = qiEls.chips.querySelector('.qi_chip');
        qiAllBtn.dataset.qiCategory = '全部';
        qiAllBtn.innerHTML = '全部<span class="qi_chip__count">' + qiAllCount + '</span>';
        qiAllBtn.addEventListener('click', function () {
          qiState.category = '全部';
          qiState.page = 1;
          qiSyncChips();
          qiLoadNews();
        });

        qiBody.data.list.forEach(function (qiCategory) {
          var qiBtn = document.createElement('button');
          qiBtn.type = 'button';
          qiBtn.className = 'qi_chip';
          qiBtn.dataset.qiCategory = qiCategory.name;
          qiBtn.innerHTML =
            qiCategory.name + '<span class="qi_chip__count">' + qiCategory.count + '</span>';
          qiBtn.addEventListener('click', function () {
            qiState.category = qiCategory.name;
            qiState.page = 1;
            qiSyncChips();
            qiLoadNews();
          });
          qiEls.chips.appendChild(qiBtn);
        });
      })
      .catch(function (qiError) {
        console.error('[新闻] 分类接口请求异常：', qiError);
      });
  }

  /** 同步分类按钮的选中态 */
  function qiSyncChips() {
    var qiButtons = qiEls.chips.querySelectorAll('.qi_chip');
    for (var qiI = 0; qiI < qiButtons.length; qiI++) {
      var qiBtn = qiButtons[qiI];
      if (qiBtn.dataset.qiCategory === qiState.category) {
        qiBtn.classList.add('qi_chip--active');
      } else {
        qiBtn.classList.remove('qi_chip--active');
      }
    }
  }

  /** 搜索 */
  function qiHandleSearch(qiEvent) {
    qiEvent.preventDefault();
    qiState.keyword = qiEls.keyword.value.trim();
    qiState.page = 1;
    console.log('[新闻] 搜索关键字：', qiState.keyword || '(空)');
    qiLoadNews();
  }

  document.addEventListener('DOMContentLoaded', function () {
    qiEls.searchForm.addEventListener('submit', qiHandleSearch);
    qiLoadCategories();
    qiLoadNews();
    console.log('[新闻] 页面已就绪，数据表 qi_news，接口 /api/news');
  });
})();
