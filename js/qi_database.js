/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * 数据库连接测试页脚本
 * 所有服务器返回的数据与错误信息都会输出到浏览器控制台
 */

(function () {
  'use strict';

  var qiForm = document.getElementById('qiDbForm');
  var qiInputUser = document.getElementById('qiInputUser');
  var qiInputPassword = document.getElementById('qiInputPassword');
  var qiInputHost = document.getElementById('qiInputHost');
  var qiInputPort = document.getElementById('qiInputPort');
  var qiInputDatabase = document.getElementById('qiInputDatabase');
  var qiBtnTest = document.getElementById('qiBtnTest');
  var qiBtnStatus = document.getElementById('qiBtnStatus');
  var qiBtnEye = document.getElementById('qiBtnEye');
  var qiStateBox = document.getElementById('qiState');
  var qiStateTitle = document.getElementById('qiStateTitle');
  var qiStateText = document.getElementById('qiStateText');
  var qiDetailBox = document.getElementById('qiDetail');

  /** 切换结果面板的四种状态：idle / loading / success / error */
  function qiSetState(qiType, qiTitle, qiText) {
    qiStateBox.className = 'qi_state' + (qiType === 'idle' ? '' : ' qi_state--' + qiType);
    qiStateTitle.textContent = qiTitle;
    qiStateText.textContent = qiText;
  }

  /** 渲染键值对明细 */
  function qiRenderDetail(qiData) {
    qiDetailBox.innerHTML = '';
    if (!qiData || typeof qiData !== 'object') {
      return;
    }

    var qiLabels = {
      host: '主机地址',
      port: '端口',
      user: '连接用户',
      database: '目标数据库',
      databaseExists: '数据库是否存在',
      version: 'MySQL 版本',
      tableCount: '数据表数量'
    };

    Object.keys(qiData).forEach(function (qiKey) {
      var qiValue = qiData[qiKey];
      if (qiValue === undefined || qiValue === null || qiValue === '') {
        return;
      }
      if (typeof qiValue === 'boolean') {
        qiValue = qiValue ? '是' : '否';
      }

      var qiRow = document.createElement('div');
      qiRow.className = 'qi_detail__row';

      var qiKeyNode = document.createElement('span');
      qiKeyNode.className = 'qi_detail__key';
      qiKeyNode.textContent = qiLabels[qiKey] || qiKey;

      var qiValNode = document.createElement('span');
      qiValNode.className = 'qi_detail__val';
      qiValNode.textContent = String(qiValue);

      qiRow.appendChild(qiKeyNode);
      qiRow.appendChild(qiValNode);
      qiDetailBox.appendChild(qiRow);
    });
  }

  /** 切换按钮忙碌状态 */
  function qiSetBusy(qiBusy) {
    qiBtnTest.disabled = qiBusy;
    qiBtnStatus.disabled = qiBusy;
    qiBtnTest.textContent = qiBusy ? '连接中…' : '测试连接';
  }

  /** 调用后端接口并统一处理响应 */
  function qiRequest(qiUrl, qiOptions, qiLabel) {
    qiSetBusy(true);
    qiSetState('loading', qiLabel, '正在等待服务器响应，请稍候…');
    qiDetailBox.innerHTML = '';
    console.log('[数据库] 请求 ' + qiUrl, qiOptions);

    return fetch(qiUrl, qiOptions)
      .then(function (qiResponse) {
        return qiResponse.json().then(function (qiBody) {
          console.log('[数据库] ' + qiLabel + ' 响应：', qiBody);
          return { qiOk: qiResponse.ok, qiBody: qiBody };
        });
      })
      .then(function (qiPack) {
        var qiBody = qiPack.qiBody;

        if (qiBody && qiBody.code === 0) {
          qiSetState('success', qiLabel + '成功', qiBody.msg);
          qiRenderDetail(qiBody.data);
        } else {
          var qiMsg = (qiBody && qiBody.msg) || '服务器返回了未知的失败信息';
          qiSetState('error', qiLabel + '失败', qiMsg);
          console.error('[数据库] ' + qiLabel + '失败：', qiBody);
        }
      })
      .catch(function (qiError) {
        qiSetState('error', '请求异常', '无法访问后端接口，请确认 Node 服务已在 8416 端口启动。原始错误：' + qiError.message);
        console.error('[数据库] 请求异常：', qiError);
      })
      .then(function () {
        qiSetBusy(false);
      });
  }

  /** 使用表单中的账号密码测试连接 */
  function qiSubmitForm(qiEvent) {
    if (qiEvent) {
      qiEvent.preventDefault();
    }

    var qiUser = qiInputUser.value.trim();
    var qiPassword = qiInputPassword.value;

    if (!qiUser) {
      qiSetState('error', '参数不完整', '请先填写数据库用户名');
      console.error('[数据库] 校验失败：用户名为空');
      qiInputUser.focus();
      return;
    }
    if (!qiPassword) {
      qiSetState('error', '参数不完整', '请先填写数据库密码');
      console.error('[数据库] 校验失败：密码为空');
      qiInputPassword.focus();
      return;
    }

    var qiPayload = {
      user: qiUser,
      password: qiPassword,
      host: qiInputHost.value.trim() || undefined,
      port: qiInputPort.value.trim() || undefined,
      database: qiInputDatabase.value.trim() || undefined
    };

    console.log('[数据库] 提交连接参数（密码已隐藏）：', {
      user: qiPayload.user,
      host: qiPayload.host,
      port: qiPayload.port,
      database: qiPayload.database
    });

    qiRequest(
      '/api/database/test',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(qiPayload)
      },
      '数据库连接'
    );
  }

  /** 用后端 .env 的默认配置检测一次 */
  function qiCheckDefaultStatus() {
    qiRequest('/api/database/status', { method: 'GET' }, '默认配置检测');
  }

  /** 密码可见性切换 */
  function qiTogglePassword() {
    var qiIsPassword = qiInputPassword.type === 'password';
    qiInputPassword.type = qiIsPassword ? 'text' : 'password';
    qiBtnEye.textContent = qiIsPassword ? '隐藏' : '显示';
  }

  document.addEventListener('DOMContentLoaded', function () {
    qiForm.addEventListener('submit', qiSubmitForm);
    qiBtnStatus.addEventListener('click', qiCheckDefaultStatus);
    qiBtnEye.addEventListener('click', qiTogglePassword);
    qiSetState('idle', '等待测试', '填写用户名与密码后点击「测试连接」，服务器会返回结果并记录到控制台。');
    console.log('[数据库] 页面已就绪，接口：POST /api/database/test、GET /api/database/status');
  });
})();
