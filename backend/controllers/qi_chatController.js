/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-30 | 大模型：Copilot SDK
 *
 * AI 聊天控制器：验证登录会话并安全转发到 Supabase Edge Function
 */

const { qiSuccess, qiFail } = require('../utils/qi_response');

const qiChatController = {
  async qiSendMessage(req, res) {
    if (!req.session.qiUser) {
      return res.status(401).json(qiFail('请先登录后再使用 AI 聊天', 401));
    }

    const qiFunctionUrl = process.env.QI_CHAT_FUNCTION_URL;
    const qiProxyToken = process.env.QI_CHAT_PROXY_TOKEN;
    if (!qiFunctionUrl || !qiProxyToken) {
      console.error('[AI 聊天配置缺失] 请检查 backend/.env');
      return res.status(503).json(qiFail('AI 聊天服务尚未配置', 503));
    }

    const { messages } = req.body || {};
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 12) {
      return res.status(400).json(qiFail('对话消息数量必须为 1 至 12 条', 400));
    }

    let qiTotalLength = 0;
    const qiMessages = [];
    for (const qiMessage of messages) {
      if (
        !qiMessage ||
        !['user', 'assistant'].includes(qiMessage.role) ||
        typeof qiMessage.content !== 'string'
      ) {
        return res.status(400).json(qiFail('对话消息格式无效', 400));
      }

      const qiContent = qiMessage.content.trim();
      if (!qiContent || qiContent.length > 4000) {
        return res.status(400).json(qiFail('单条消息不能为空且不能超过 4000 个字符', 400));
      }

      qiTotalLength += qiContent.length;
      if (qiTotalLength > 16000) {
        return res.status(400).json(qiFail('对话内容总长度不能超过 16000 个字符', 400));
      }

      qiMessages.push({ role: qiMessage.role, content: qiContent });
    }

    try {
      const qiResponse = await fetch(qiFunctionUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${qiProxyToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ messages: qiMessages }),
        signal: AbortSignal.timeout(65000)
      });

      const qiResult = await qiResponse.json().catch(() => null);
      if (!qiResponse.ok || typeof qiResult?.reply !== 'string') {
        console.error('[AI 聊天上游请求失败]', qiResponse.status);
        return res.status(502).json(qiFail(qiResult?.error || 'AI 暂时无法回复，请稍后重试', 502));
      }

      return res.json(qiSuccess({ reply: qiResult.reply }, 'AI 回复成功'));
    } catch (qiError) {
      console.error('[AI 聊天请求异常]', qiError.message);
      return res.status(502).json(qiFail('AI 服务暂时不可用，请稍后重试', 502));
    }
  }
};

module.exports = qiChatController;
