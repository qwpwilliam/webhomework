/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * 首页脚本：向服务器获取服务状态，结果输出到浏览器控制台
 */

(function () {
  'use strict';

  /* 服务器返回的数据统一输出到控制台 */
  function qiFetchHealth() {
    fetch('/api/health', { method: 'GET' })
      .then(function (qiResponse) {
        return qiResponse.json();
      })
      .then(function (qiResult) {
        console.log('[首页] /api/health 响应：', qiResult);
        if (qiResult.code === 0) {
          console.log('[首页] 后端服务正常，端口：', qiResult.data.port);
        } else {
          console.error('[首页] 后端服务异常：', qiResult.msg);
        }
      })
      .catch(function (qiError) {
        console.error('[首页] 请求 /api/health 失败：', qiError);
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var qiYearNode = document.querySelector('[data-qi-year]');
    if (qiYearNode) {
      qiYearNode.textContent = String(new Date().getFullYear());
    }
    qiFetchHealth();
  });
})();
