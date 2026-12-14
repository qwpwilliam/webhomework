/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-30 | 大模型：Copilot SDK
 *
 * Supabase AI 聊天交互：通过登录保护的同源 API 发送对话
 */

document.addEventListener('DOMContentLoaded', () => {
  const qiForm = document.getElementById('qi_chat_form');
  const qiInput = document.getElementById('qi_chat_input');
  const qiSend = document.getElementById('qi_chat_send');
  const qiMessagesElement = document.getElementById('qi_chat_messages');
  const qiNotice = document.getElementById('qi_chat_notice');
  const qiSuggestionButtons = document.querySelectorAll('.qi_chat__suggestion');

  if (!qiForm || !qiInput || !qiSend || !qiMessagesElement || !qiNotice) return;

  const qiMessages = [];
  let qiIsSending = false;

  const qiAppendMessage = (qiRole, qiText, qiClass = '') => {
    const qiMessage = document.createElement('div');
    qiMessage.className = `qi_chat__message qi_chat__message--${qiRole}${qiClass ? ` ${qiClass}` : ''}`;

    if (qiRole === 'assistant') {
      const qiAvatar = document.createElement('span');
      qiAvatar.className = 'qi_chat__avatar';
      qiAvatar.setAttribute('aria-hidden', 'true');
      qiAvatar.textContent = 'AI';
      qiMessage.append(qiAvatar);
    }

    const qiBubble = document.createElement('p');
    qiBubble.className = 'qi_chat__bubble';
    qiBubble.textContent = qiText;
    qiMessage.append(qiBubble);
    qiMessagesElement.append(qiMessage);
    qiMessagesElement.scrollTop = qiMessagesElement.scrollHeight;
    return qiMessage;
  };

  const qiSetNotice = (qiText) => {
    qiNotice.textContent = qiText;
    qiNotice.hidden = !qiText;
  };

  const qiCheckLogin = async () => {
    try {
      const qiResponse = await fetch('/api/auth/status');
      const qiResult = await qiResponse.json();
      if (!qiResponse.ok || qiResult.code !== 0) {
        qiSetNotice('请先登录后使用 AI 聊天。');
        qiInput.disabled = true;
        qiSend.disabled = true;
        qiSend.textContent = '请登录';
        console.error('[AI 聊天登录状态]', qiResult);
        return false;
      }
      return true;
    } catch (qiError) {
      console.error('[AI 聊天登录状态检查失败]', qiError);
      qiSetNotice('无法连接服务器，请稍后刷新重试。');
      qiInput.disabled = true;
      qiSend.disabled = true;
      return false;
    }
  };

  qiSuggestionButtons.forEach((qiButton) => {
    qiButton.addEventListener('click', () => {
      if (qiInput.disabled || qiIsSending) return;
      qiInput.value = qiButton.textContent.trim();
      qiInput.focus();
    });
  });

  qiInput.addEventListener('keydown', (qiEvent) => {
    if (qiEvent.key === 'Enter' && !qiEvent.shiftKey) {
      qiEvent.preventDefault();
      qiForm.requestSubmit();
    }
  });

  qiForm.addEventListener('submit', async (qiEvent) => {
    qiEvent.preventDefault();
    const qiText = qiInput.value.trim();
    if (!qiText || qiIsSending || qiInput.disabled) return;

    qiIsSending = true;
    qiSetNotice('');
    qiMessages.push({ role: 'user', content: qiText });
    qiAppendMessage('user', qiText);
    qiInput.value = '';
    qiInput.disabled = true;
    qiSend.disabled = true;
    qiSend.textContent = '思考中…';
    const qiPendingMessage = qiAppendMessage('assistant', '正在思考…', 'qi_chat__message--pending');

    try {
      const qiResponse = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: qiMessages.slice(-12) })
      });
      const qiResult = await qiResponse.json();
      console.log('[AI 聊天响应]', qiResult);
      if (!qiResponse.ok || qiResult.code !== 0 || typeof qiResult.data?.reply !== 'string') {
        throw new Error(qiResult.msg || 'AI 回复失败，请稍后重试');
      }

      qiPendingMessage.remove();
      qiMessages.push({ role: 'assistant', content: qiResult.data.reply });
      qiAppendMessage('assistant', qiResult.data.reply);
    } catch (qiError) {
      qiPendingMessage.remove();
      qiMessages.pop();
      console.error('[AI 聊天请求失败]', qiError);
      qiSetNotice(qiError.message || 'AI 暂时无法回复，请稍后重试。');
      qiInput.value = qiText;
    } finally {
      qiIsSending = false;
      qiInput.disabled = false;
      qiSend.disabled = false;
      qiSend.textContent = '发送';
      qiInput.focus();
    }
  });

  qiCheckLogin();
});
