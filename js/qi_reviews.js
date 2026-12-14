/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-16 | 大模型：Copilot SDK
 *
 * 商业评论上传与评价结果展示
 */

(function qiInitReviewPage() {
  const qiForm = document.getElementById('qiReviewForm');
  const qiFileInput = document.getElementById('qiReviewFile');
  const qiFileName = document.getElementById('qiReviewFileName');
  const qiSubmit = document.getElementById('qiReviewSubmit');
  const qiStatus = document.getElementById('qiReviewStatus');
  const qiResults = document.getElementById('qiReviewResults');
  const qiDropZone = document.querySelector('.qi_reviews__drop');
  const qiSentimentOrder = ['好评', '中评', '差评'];

  qiFileInput.addEventListener('change', () => {
    qiFileName.textContent = qiFileInput.files.length ? qiFileInput.files[0].name : '选择 .xlsx 文件或拖放到此处';
  });
  qiDropZone.addEventListener('dragover', (qiEvent) => qiEvent.preventDefault());
  qiDropZone.addEventListener('drop', (qiEvent) => {
    qiEvent.preventDefault();
    const qiDroppedFile = qiEvent.dataTransfer.files[0];
    if (!qiDroppedFile) return;
    const qiTransfer = new DataTransfer();
    qiTransfer.items.add(qiDroppedFile);
    qiFileInput.files = qiTransfer.files;
    qiFileInput.dispatchEvent(new Event('change'));
  });

  qiForm.addEventListener('submit', async (qiEvent) => {
    qiEvent.preventDefault();
    const qiFile = qiFileInput.files[0];
    if (!qiFile) {
      qiSetStatus('请先选择 Excel 文件。', true);
      return;
    }
    if (!/\.xlsx$/i.test(qiFile.name)) {
      qiSetStatus('仅支持 .xlsx 格式的 Excel 文件。', true);
      return;
    }

    const qiFormData = new FormData();
    qiFormData.append('file', qiFile);
    qiResults.hidden = true;
    qiSubmit.disabled = true;
    qiSetStatus('正在读取评论并请求大模型分析，请稍候……');
    console.log('[商业评论] 提交分析请求：', { fileName: qiFile.name, size: qiFile.size });

    try {
      const qiResponse = await fetch('/api/reviews/analyze', { method: 'POST', body: qiFormData });
      const qiPayload = await qiResponse.json();
      console.log('[商业评论] 收到分析接口 JSON 响应：', qiPayload);
      if (!qiResponse.ok || qiPayload.code !== 0) {
        throw new Error(qiPayload.msg || `请求失败（HTTP ${qiResponse.status}）`);
      }
      qiRenderResults(qiPayload.data);
      qiSetStatus(qiPayload.msg);
    } catch (qiError) {
      console.error('[商业评论] 上传或分析失败：', qiError);
      qiSetStatus(qiError.message, true);
    } finally {
      qiSubmit.disabled = false;
    }
  });

  function qiSetStatus(qiMessage, qiIsError) {
    qiStatus.textContent = qiMessage;
    qiStatus.classList.toggle('qi_reviews__status--error', Boolean(qiIsError));
  }

  /**
   * 拼接 Token 用量说明，并输出到控制台
   * @param {object} qiData 接口返回的分析结果
   * @returns {string}
   */
  function qiFormatUsage(qiData) {
    const qiUsage = qiData.usage || {};
    if (!qiUsage.totalTokens) {
      return '';
    }
    console.log('[商业评论] 本次调用用量：', {
      模型: qiData.model,
      尝试次数: qiData.attempts,
      输入token: qiUsage.promptTokens,
      输出token: qiUsage.completionTokens,
      合计token: qiUsage.totalTokens
    });
    return ` · ${qiData.model} · 消耗 ${qiUsage.totalTokens} tokens（输入 ${qiUsage.promptTokens} / 输出 ${qiUsage.completionTokens}）`;
  }

  function qiRenderResults(qiData) {
    const qiCounts = qiData.sentimentCounts;
    const qiTotal = qiData.total;
    let qiCurrentPercent = 0;
    const qiStops = qiSentimentOrder.map((qiSentiment) => {
      const qiStart = qiCurrentPercent;
      qiCurrentPercent += (qiCounts[qiSentiment] / qiTotal) * 100;
      const qiColor = qiSentiment === '好评' ? 'var(--qi-green)' : qiSentiment === '中评' ? 'var(--qi-cyan)' : '#ff6b73';
      return `${qiColor} ${qiStart}% ${qiCurrentPercent}%`;
    });

    document.getElementById('qiReviewTotal').textContent = `共 ${qiTotal} 条评论${qiFormatUsage(qiData)}`;
    document.getElementById('qiReviewChartTotal').textContent = qiTotal;
    document.getElementById('qiReviewChart').style.setProperty('--qi-chart', `conic-gradient(${qiStops.join(', ')})`);

    const qiLegend = document.getElementById('qiReviewLegend');
    qiLegend.replaceChildren();
    qiSentimentOrder.forEach((qiSentiment, qiIndex) => {
      const qiItem = document.createElement('li');
      const qiDot = document.createElement('span');
      qiDot.className = `qi_reviews__dot qi_reviews__dot--${['good', 'neutral', 'bad'][qiIndex]}`;
      const qiLabel = document.createElement('span');
      qiLabel.textContent = qiSentiment;
      const qiValue = document.createElement('strong');
      qiValue.textContent = `${qiCounts[qiSentiment]} 条 · ${((qiCounts[qiSentiment] / qiTotal) * 100).toFixed(1)}%`;
      qiItem.append(qiDot, qiLabel, qiValue);
      qiLegend.append(qiItem);
    });

    const qiFeatured = document.getElementById('qiReviewFeatured');
    qiFeatured.replaceChildren();
    document.getElementById('qiReviewFeaturedCount').textContent = `${qiData.featuredComments.length} 条`;
    if (!qiData.featuredComments.length) {
      const qiEmpty = document.createElement('p');
      qiEmpty.className = 'qi_reviews__empty';
      qiEmpty.textContent = '本批评论暂无符合条件的精选内容。';
      qiFeatured.append(qiEmpty);
    } else {
      qiData.featuredComments.forEach((qiComment) => {
        const qiQuote = document.createElement('article');
        qiQuote.className = 'qi_reviews__quote';
        const qiContent = document.createElement('p');
        qiContent.textContent = qiComment.content;
        const qiMeta = document.createElement('span');
        qiMeta.textContent = `${qiComment.business || '未注明商家'} · ${qiComment.sentiment} · ${qiComment.reason}`;
        qiQuote.append(qiContent, qiMeta);
        qiFeatured.append(qiQuote);
      });
    }

    const qiRows = document.getElementById('qiReviewRows');
    qiRows.replaceChildren();
    qiData.comments.forEach((qiComment) => {
      const qiRow = document.createElement('tr');
      [qiComment.id, qiComment.business || '—', qiComment.content].forEach((qiText) => {
        const qiCell = document.createElement('td');
        qiCell.textContent = qiText;
        qiRow.append(qiCell);
      });
      const qiSentimentCell = document.createElement('td');
      const qiBadge = document.createElement('span');
      qiBadge.className = `qi_reviews__sentiment qi_reviews__sentiment--${qiComment.sentiment}`;
      qiBadge.textContent = qiComment.sentiment;
      qiSentimentCell.append(qiBadge);
      const qiReasonCell = document.createElement('td');
      qiReasonCell.textContent = qiComment.reason;
      qiRow.append(qiSentimentCell, qiReasonCell);
      qiRows.append(qiRow);
    });

    qiResults.hidden = false;
    qiResults.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
