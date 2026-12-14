/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-19 | 大模型：Copilot SDK
 *
 * 管理仪表盘及新闻、视频、用户 CRUD
 */

(function qiInitAdmin() {
  const qiEntities = {
    news: {
      label: '新闻',
      fields: [
        { name: 'title', label: '新闻标题', type: 'text', required: true, wide: true },
        { name: 'category', label: '分类', type: 'text', required: true },
        { name: 'author', label: '作者', type: 'text' },
        { name: 'source', label: '来源', type: 'text' },
        { name: 'publishTime', label: '发布时间', type: 'datetime-local' },
        { name: 'viewCount', label: '阅读量', type: 'number', min: 0 },
        { name: 'isTop', label: '置顶新闻', type: 'checkbox' },
        { name: 'cover', label: '封面路径', type: 'text', wide: true },
        { name: 'summary', label: '摘要', type: 'textarea', wide: true },
        { name: 'content', label: '新闻正文', type: 'textarea', wide: true }
      ],
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'title', label: '标题' },
        { key: 'category', label: '分类' },
        { key: 'author', label: '作者' },
        { key: 'publishTime', label: '发布时间' },
        { key: 'viewCount', label: '阅读量' }
      ]
    },
    videos: {
      label: '视频',
      fields: [
        { name: 'title', label: '视频标题', type: 'text', required: true, wide: true },
        { name: 'category', label: '分类', type: 'text', required: true },
        { name: 'director', label: '导演', type: 'text' },
        { name: 'cast', label: '主演', type: 'text', wide: true },
        { name: 'duration', label: '时长（分钟）', type: 'number', min: 1, required: true },
        { name: 'releaseYear', label: '上映年份', type: 'number', min: 1888, required: true },
        {
          name: 'status',
          label: '状态',
          type: 'select',
          options: [
            { value: 'draft', label: '草稿' },
            { value: 'published', label: '已发布' },
            { value: 'offline', label: '已下架' }
          ]
        },
        { name: 'cover', label: '封面路径', type: 'text', wide: true },
        { name: 'description', label: '简介', type: 'textarea', wide: true }
      ],
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'title', label: '片名' },
        { key: 'category', label: '分类' },
        { key: 'director', label: '导演' },
        { key: 'releaseYear', label: '年份' },
        { key: 'status', label: '状态' }
      ]
    },
    users: {
      label: '用户',
      fields: [
        { name: 'username', label: '用户名', type: 'text', required: true, createOnly: true },
        { name: 'password', label: '初始密码', type: 'password', required: true, createOnly: true },
        { name: 'password', label: '设置新密码（留空不修改）', type: 'password', editOnly: true },
        { name: 'nickname', label: '昵称', type: 'text', wide: true },
        { name: 'email', label: '邮箱', type: 'email' },
        { name: 'phone', label: '手机号', type: 'tel' },
        { name: 'avatar', label: '头像路径', type: 'text', wide: true },
        {
          name: 'role',
          label: '角色',
          type: 'select',
          options: [
            { value: 'user', label: '普通用户' },
            { value: 'admin', label: '管理员' }
          ]
        }
      ],
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'username', label: '用户名' },
        { key: 'nickname', label: '昵称' },
        { key: 'email', label: '邮箱' },
        { key: 'phone', label: '手机号' },
        { key: 'role', label: '角色' }
      ]
    }
  };

  const qiPageSize = 10;
  let qiCurrentEntity = 'news';
  let qiCurrentPage = 1;
  let qiCurrentTotalPage = 1;
  let qiCurrentKeyword = '';
  let qiDialogMode = 'view';
  let qiEditingId = null;
  let qiCurrentRecords = [];
  let qiPageRequestId = 0;

  const qiEntityTabs = document.getElementById('qiEntityTabs');
  const qiAdminMessage = document.getElementById('qiAdminMessage');
  const qiDialog = document.getElementById('qiAdminDialog');
  const qiForm = document.getElementById('qiAdminRecordForm');

  qiStart();

  async function qiStart() {
    try {
      const qiResponse = await fetch('/api/auth/status');
      const qiPayload = await qiResponse.json();
      console.log('[管理后台] 管理员身份检查：', qiPayload);
      if (!qiResponse.ok || qiPayload.code !== 0 || qiPayload.data.qi_role !== 'admin') {
        window.location.replace('./qi_login.html');
        return;
      }
      document.getElementById('qiAdminIdentity').textContent =
        `${qiPayload.data.qi_nickname || qiPayload.data.qi_username} · 管理员`;
      await Promise.all([qiLoadDashboard(), qiLoadEntityList()]);
    } catch (qiError) {
      console.error('[管理后台] 登录状态检查失败：', qiError);
      window.location.replace('./qi_login.html');
    }
  }

  async function qiAdminRequest(qiUrl, qiOptions) {
    const qiResponse = await fetch(qiUrl, {
      ...qiOptions,
      headers: {
        ...(qiOptions?.body ? { 'Content-Type': 'application/json' } : {}),
        ...qiOptions?.headers
      }
    });
    const qiPayload = await qiResponse.json();
    console.log(`[管理后台] ${qiOptions?.method || 'GET'} ${qiUrl}：`, qiPayload);
    if (qiResponse.status === 401) {
      window.location.replace('./qi_login.html');
      throw new Error('登录已失效，请重新登录。');
    }
    if (qiResponse.status === 403) {
      throw new Error('当前账号没有管理权限。');
    }
    if (!qiResponse.ok || qiPayload.code !== 0) {
      throw new Error(qiPayload.msg || `请求失败（HTTP ${qiResponse.status}）`);
    }
    return qiPayload;
  }

  async function qiLoadDashboard() {
    try {
      const qiPayload = await qiAdminRequest('/api/admin/dashboard');
      qiRenderDashboard(qiPayload.data);
      document.getElementById('qiDashboardUpdated').textContent =
        `数据库实时统计 · 更新于 ${new Date().toLocaleTimeString('zh-CN')}`;
    } catch (qiError) {
      console.error('[管理后台] 仪表盘加载失败：', qiError);
      qiShowMessage(qiError.message, true);
    }
  }

  function qiRenderDashboard(qiData) {
    const qiMetrics = document.getElementById('qiAdminMetrics');
    qiMetrics.replaceChildren();
    [
      { label: '新闻总数', value: qiData.summary.news },
      { label: '视频总数', value: qiData.summary.videos },
      { label: '注册用户', value: qiData.summary.users }
    ].forEach((qiMetric) => {
      const qiCard = document.createElement('article');
      qiCard.className = 'qi_admin__metric';
      const qiLabel = document.createElement('span');
      qiLabel.className = 'qi_admin__metricLabel';
      qiLabel.textContent = qiMetric.label;
      const qiValue = document.createElement('strong');
      qiValue.className = 'qi_admin__metricValue';
      qiValue.textContent = Number(qiMetric.value).toLocaleString('zh-CN');
      qiCard.append(qiLabel, qiValue);
      qiMetrics.append(qiCard);
    });

    qiRenderCategoryChart('qiNewsChart', qiData.newsCategories);
    qiRenderCategoryChart('qiVideoChart', qiData.videoCategories);
    const qiLatestNews = document.getElementById('qiLatestNews');
    qiLatestNews.replaceChildren();
    qiData.latestNews.forEach((qiNews) => {
      const qiRow = document.createElement('tr');
      [qiNews.title, qiNews.category, qiNews.publishTime].forEach((qiValue) => {
        const qiCell = document.createElement('td');
        qiCell.textContent = qiValue || '—';
        qiRow.append(qiCell);
      });
      qiLatestNews.append(qiRow);
    });
    if (!qiData.latestNews.length) {
      qiLatestNews.append(qiMakeEmptyRow(3, '暂无新闻数据'));
    }
  }

  function qiRenderCategoryChart(qiTargetId, qiCategories) {
    const qiChart = document.getElementById(qiTargetId);
    qiChart.replaceChildren();
    const qiMaxCount = Math.max(1, ...qiCategories.map((qiCategory) => Number(qiCategory.count)));
    qiCategories.forEach((qiCategory) => {
      const qiRow = document.createElement('div');
      qiRow.className = 'qi_admin__barRow';
      const qiLabel = document.createElement('span');
      qiLabel.className = 'qi_admin__barLabel';
      qiLabel.title = qiCategory.name;
      qiLabel.textContent = qiCategory.name || '未分类';
      const qiTrack = document.createElement('div');
      qiTrack.className = 'qi_admin__barTrack';
      qiTrack.setAttribute('role', 'img');
      qiTrack.setAttribute('aria-label', `${qiCategory.name}：${qiCategory.count} 条`);
      const qiBar = document.createElement('div');
      qiBar.className = 'qi_admin__bar';
      qiBar.style.width = `${Math.max(1, Number(qiCategory.count) / qiMaxCount * 100)}%`;
      qiTrack.append(qiBar);
      const qiCount = document.createElement('span');
      qiCount.className = 'qi_admin__barCount';
      qiCount.textContent = String(qiCategory.count);
      qiRow.append(qiLabel, qiTrack, qiCount);
      qiChart.append(qiRow);
    });
    if (!qiCategories.length) {
      const qiEmpty = document.createElement('p');
      qiEmpty.className = 'qi_admin__muted';
      qiEmpty.textContent = '暂无分类数据';
      qiChart.append(qiEmpty);
    }
  }

  async function qiLoadEntityList() {
    const qiRequestId = ++qiPageRequestId;
    const qiConfig = qiEntities[qiCurrentEntity];
    document.getElementById('qiAdminListSummary').textContent = '正在加载...';
    try {
      const qiParams = new URLSearchParams({
        page: String(qiCurrentPage),
        pageSize: String(qiPageSize),
        keyword: qiCurrentKeyword
      });
      const qiPayload = await qiAdminRequest(`/api/admin/${qiCurrentEntity}?${qiParams}`);
      if (qiRequestId !== qiPageRequestId) return;
      qiCurrentRecords = qiPayload.data.list;
      qiCurrentTotalPage = qiPayload.data.totalPage;
      document.getElementById('qiAdminListSummary').textContent =
        `${qiConfig.label} · 共 ${qiPayload.data.total} 条记录 · 每页 ${qiPageSize} 条`;
      document.getElementById('qiAdminPageInfo').textContent =
        `第 ${qiPayload.data.page} / ${qiPayload.data.totalPage} 页`;
      document.getElementById('qiAdminPrevious').disabled = qiCurrentPage <= 1;
      document.getElementById('qiAdminNext').disabled = qiCurrentPage >= qiCurrentTotalPage;
      qiRenderEntityTable(qiConfig, qiCurrentRecords);
    } catch (qiError) {
      console.error('[管理后台] 列表加载失败：', qiError);
      document.getElementById('qiAdminListSummary').textContent = qiError.message;
      qiShowMessage(qiError.message, true);
    }
  }

  function qiRenderEntityTable(qiConfig, qiRecords) {
    const qiHead = document.getElementById('qiAdminTableHead');
    const qiHeaderRow = document.createElement('tr');
    qiConfig.columns.forEach((qiColumn) => {
      const qiCell = document.createElement('th');
      qiCell.scope = 'col';
      qiCell.textContent = qiColumn.label;
      qiHeaderRow.append(qiCell);
    });
    const qiActionHeader = document.createElement('th');
    qiActionHeader.scope = 'col';
    qiActionHeader.textContent = '操作';
    qiHeaderRow.append(qiActionHeader);
    qiHead.replaceChildren(qiHeaderRow);

    const qiBody = document.getElementById('qiAdminTableBody');
    qiBody.replaceChildren();
    if (!qiRecords.length) {
      qiBody.append(qiMakeEmptyRow(qiConfig.columns.length + 1, '没有符合条件的记录'));
      return;
    }

    qiRecords.forEach((qiRecord) => {
      const qiRow = document.createElement('tr');
      qiConfig.columns.forEach((qiColumn) => {
        const qiCell = document.createElement('td');
        const qiValue = qiRecord[qiColumn.key];
        qiCell.textContent = qiColumn.key === 'isTop'
          ? (qiValue ? '是' : '否')
          : qiColumn.key === 'role'
            ? qiValue === 'admin' ? '管理员' : '普通用户'
            : qiColumn.key === 'status'
              ? ({ draft: '草稿', published: '已发布', offline: '已下架' }[qiValue] || qiValue || '—')
              : qiValue === null || qiValue === undefined || qiValue === '' ? '—' : String(qiValue);
        qiRow.append(qiCell);
      });
      const qiActionCell = document.createElement('td');
      qiActionCell.className = 'qi_admin__actions';
      qiActionCell.append(
        qiCreateAction('查看', 'view', qiRecord.id),
        qiCreateAction('编辑', 'edit', qiRecord.id),
        qiCreateAction('删除', 'delete', qiRecord.id)
      );
      qiRow.append(qiActionCell);
      qiBody.append(qiRow);
    });
  }

  function qiMakeEmptyRow(qiColSpan, qiMessage) {
    const qiRow = document.createElement('tr');
    const qiCell = document.createElement('td');
    qiCell.className = 'qi_admin__empty';
    qiCell.colSpan = qiColSpan;
    qiCell.textContent = qiMessage;
    qiRow.append(qiCell);
    return qiRow;
  }

  function qiCreateAction(qiLabel, qiAction, qiId) {
    const qiButton = document.createElement('button');
    qiButton.type = 'button';
    qiButton.className = `qi_admin__action${qiAction === 'delete' ? ' qi_admin__action--delete' : ''}`;
    qiButton.dataset.action = qiAction;
    qiButton.dataset.id = String(qiId);
    qiButton.textContent = qiLabel;
    return qiButton;
  }

  qiEntityTabs.addEventListener('click', (qiEvent) => {
    const qiButton = qiEvent.target.closest('[data-entity]');
    if (!qiButton || !qiEntities[qiButton.dataset.entity]) return;
    qiCurrentEntity = qiButton.dataset.entity;
    qiCurrentPage = 1;
    qiEntityTabs.querySelectorAll('[data-entity]').forEach((qiTab) => {
      const qiIsActive = qiTab === qiButton;
      qiTab.classList.toggle('qi_admin__tab--active', qiIsActive);
      qiTab.setAttribute('aria-selected', String(qiIsActive));
    });
    document.getElementById('qiAdminCreate').textContent = `＋ 新建${qiEntities[qiCurrentEntity].label}`;
    qiLoadEntityList();
  });

  document.getElementById('qiAdminSearchForm').addEventListener('submit', (qiEvent) => {
    qiEvent.preventDefault();
    qiCurrentKeyword = document.getElementById('qiAdminKeyword').value.trim();
    qiCurrentPage = 1;
    qiLoadEntityList();
  });

  document.getElementById('qiAdminClearSearch').addEventListener('click', () => {
    document.getElementById('qiAdminKeyword').value = '';
    qiCurrentKeyword = '';
    qiCurrentPage = 1;
    qiLoadEntityList();
  });

  document.getElementById('qiAdminPrevious').addEventListener('click', () => {
    if (qiCurrentPage > 1) {
      qiCurrentPage -= 1;
      qiLoadEntityList();
    }
  });

  document.getElementById('qiAdminNext').addEventListener('click', () => {
    if (qiCurrentPage < qiCurrentTotalPage) {
      qiCurrentPage += 1;
      qiLoadEntityList();
    }
  });

  document.getElementById('qiAdminRefresh').addEventListener('click', () => {
    Promise.all([qiLoadDashboard(), qiLoadEntityList()]);
  });

  document.getElementById('qiAdminCreate').addEventListener('click', () => qiOpenEditor('create'));

  document.getElementById('qiAdminTableBody').addEventListener('click', async (qiEvent) => {
    const qiButton = qiEvent.target.closest('[data-action]');
    if (!qiButton) return;
    const qiId = Number(qiButton.dataset.id);
    if (qiButton.dataset.action === 'delete') {
      const qiRecord = qiCurrentRecords.find((qiItem) => qiItem.id === qiId);
      if (!window.confirm(`确定删除${qiEntities[qiCurrentEntity].label}「${qiRecord?.title || qiRecord?.username || qiId}」吗？此操作不可撤销。`)) return;
      try {
        await qiAdminRequest(`/api/admin/${qiCurrentEntity}/${qiId}`, { method: 'DELETE' });
        qiShowMessage('记录已删除。');
        await Promise.all([qiLoadEntityList(), qiLoadDashboard()]);
      } catch (qiError) {
        console.error('[管理后台] 删除失败：', qiError);
        qiShowMessage(qiError.message, true);
      }
      return;
    }
    try {
      const qiPayload = await qiAdminRequest(`/api/admin/${qiCurrentEntity}/${qiId}`);
      qiOpenEditor(qiButton.dataset.action, qiPayload.data);
    } catch (qiError) {
      console.error('[管理后台] 详情读取失败：', qiError);
      qiShowMessage(qiError.message, true);
    }
  });

  function qiOpenEditor(qiMode, qiRecord) {
    qiDialogMode = qiMode;
    qiEditingId = qiRecord?.id || null;
    const qiConfig = qiEntities[qiCurrentEntity];
    const qiTitle = qiMode === 'create'
      ? `新建${qiConfig.label}`
      : qiMode === 'edit' ? `编辑${qiConfig.label} · #${qiEditingId}` : `${qiConfig.label}详情 · #${qiEditingId}`;
    document.getElementById('qiAdminDialogTitle').textContent = qiTitle;
    document.getElementById('qiAdminDialogEyebrow').textContent =
      qiMode === 'create' ? 'CREATE RECORD' : qiMode === 'edit' ? 'EDIT RECORD' : 'RECORD DETAIL';
    document.getElementById('qiAdminFormError').textContent = '';
    document.getElementById('qiAdminSave').hidden = qiMode === 'view';
    const qiActions = document.querySelector('.qi_admin__dialogActions');
    qiActions.hidden = qiMode === 'view';
    qiRenderFields(qiConfig, qiMode, qiRecord);
    qiDialog.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('qiAdminDialogClose').focus();
  }

  function qiRenderFields(qiConfig, qiMode, qiRecord) {
    const qiFieldsContainer = document.getElementById('qiAdminFields');
    qiFieldsContainer.replaceChildren();
    if (qiMode !== 'create' && qiRecord?.id !== undefined) {
      qiAddDetailField(qiFieldsContainer, '记录 ID', qiRecord.id);
    }

    qiConfig.fields
      .filter((qiField) => !(qiField.createOnly && qiMode !== 'create') && !(qiField.editOnly && qiMode !== 'edit'))
      .forEach((qiField) => {
        const qiLabel = document.createElement('label');
        qiLabel.className = `qi_admin__field${qiField.wide ? ' qi_admin__field--wide' : ''}`;
        qiLabel.append(document.createTextNode(qiField.label));
        const qiCurrentValue = qiRecord?.[qiField.name];
        let qiInput;

        if (qiField.type === 'textarea') {
          qiInput = document.createElement('textarea');
          qiInput.rows = qiField.name === 'content' || qiField.name === 'description' ? 7 : 3;
          qiInput.value = qiCurrentValue || '';
        } else if (qiField.type === 'select') {
          qiInput = document.createElement('select');
          qiField.options.forEach((qiOption) => {
            const qiOptionNode = document.createElement('option');
            qiOptionNode.value = qiOption.value;
            qiOptionNode.textContent = qiOption.label;
            qiInput.append(qiOptionNode);
          });
          qiInput.value = qiCurrentValue || qiField.options[0].value;
        } else {
          qiInput = document.createElement('input');
          qiInput.type = qiField.type;
          if (qiField.type === 'checkbox') {
            qiInput.checked = Boolean(qiCurrentValue);
          } else if (qiField.type === 'datetime-local') {
            qiInput.value = qiCurrentValue ? String(qiCurrentValue).replace(' ', 'T').slice(0, 16) : '';
          } else {
            qiInput.value = qiField.name === 'password' ? '' : qiCurrentValue ?? '';
          }
          if (qiField.min !== undefined) qiInput.min = String(qiField.min);
        }
        qiInput.name = qiField.name;
        qiInput.required = Boolean(qiField.required && qiMode !== 'view');
        qiInput.disabled = qiMode === 'view';
        if (qiMode === 'edit' && qiField.name === 'password') qiInput.required = false;
        qiLabel.append(qiInput);
        qiFieldsContainer.append(qiLabel);
      });

    for (const [qiKey, qiValue] of Object.entries(qiRecord || {})) {
      if (['id', ...qiConfig.fields.map((qiField) => qiField.name)].includes(qiKey)) continue;
      qiAddDetailField(qiFieldsContainer, qiKey, qiValue);
    }
  }

  function qiAddDetailField(qiContainer, qiLabel, qiValue) {
    const qiField = document.createElement('div');
    qiField.className = 'qi_admin__field';
    const qiTitle = document.createElement('span');
    qiTitle.textContent = qiLabel;
    const qiValueNode = document.createElement('span');
    qiValueNode.textContent = qiValue === null || qiValue === undefined || qiValue === '' ? '—' : String(qiValue);
    qiField.append(qiTitle, qiValueNode);
    qiContainer.append(qiField);
  }

  qiForm.addEventListener('submit', async (qiEvent) => {
    qiEvent.preventDefault();
    const qiFormData = new FormData(qiForm);
    const qiData = {};
    for (const qiField of qiEntities[qiCurrentEntity].fields) {
      if (qiField.createOnly && qiDialogMode !== 'create') continue;
      if (qiField.editOnly && qiDialogMode !== 'edit') continue;
      const qiInput = qiForm.elements.namedItem(qiField.name);
      if (!qiInput || Object.hasOwn(qiData, qiField.name)) continue;
      qiData[qiField.name] = qiField.type === 'checkbox' ? qiInput.checked : qiFormData.get(qiField.name) || '';
    }
    if (qiCurrentEntity === 'news') {
      qiData.viewCount = Number(qiData.viewCount || 0);
      qiData.isTop = Boolean(qiForm.elements.namedItem('isTop')?.checked);
    }
    if (qiCurrentEntity === 'videos') {
      qiData.duration = Number(qiData.duration);
      qiData.releaseYear = Number(qiData.releaseYear);
    }
    document.getElementById('qiAdminFormError').textContent = '';
    const qiSaveButton = document.getElementById('qiAdminSave');
    qiSaveButton.disabled = true;
    try {
      const qiIsCreate = qiDialogMode === 'create';
      const qiUrl = qiIsCreate ? `/api/admin/${qiCurrentEntity}` : `/api/admin/${qiCurrentEntity}/${qiEditingId}`;
      const qiPayload = await qiAdminRequest(qiUrl, {
        method: qiIsCreate ? 'POST' : 'PUT',
        body: JSON.stringify(qiData)
      });
      qiCloseDialog();
      qiShowMessage(qiPayload.msg);
      await Promise.all([qiLoadEntityList(), qiLoadDashboard()]);
    } catch (qiError) {
      console.error('[管理后台] 保存失败：', qiError);
      document.getElementById('qiAdminFormError').textContent = qiError.message;
    } finally {
      qiSaveButton.disabled = false;
    }
  });

  function qiCloseDialog() {
    qiDialog.hidden = true;
    document.body.style.overflow = '';
  }

  document.getElementById('qiAdminDialogClose').addEventListener('click', qiCloseDialog);
  qiDialog.addEventListener('click', (qiEvent) => {
    if (qiEvent.target.hasAttribute('data-close-dialog')) qiCloseDialog();
  });
  document.addEventListener('keydown', (qiEvent) => {
    if (qiEvent.key === 'Escape' && !qiDialog.hidden) qiCloseDialog();
  });

  document.getElementById('qiAdminLogout').addEventListener('click', async () => {
    try {
      const qiResponse = await fetch('/api/auth/logout', { method: 'POST' });
      const qiPayload = await qiResponse.json();
      console.log('[管理后台] 退出登录：', qiPayload);
      window.location.replace('./qi_login.html');
    } catch (qiError) {
      console.error('[管理后台] 退出登录失败：', qiError);
      qiShowMessage(qiError.message, true);
    }
  });

  function qiShowMessage(qiMessage, qiIsError) {
    qiAdminMessage.textContent = qiMessage;
    qiAdminMessage.classList.toggle('qi_admin__message--error', Boolean(qiIsError));
    window.clearTimeout(qiShowMessage.qiTimer);
    qiShowMessage.qiTimer = window.setTimeout(() => {
      qiAdminMessage.textContent = '';
    }, 5000);
  }
})();
