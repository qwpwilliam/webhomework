/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-12-10 | 大模型：deepseek-flash
 *
 * AI 聊天 Edge Function：只接受后端代理请求，密钥仅保存在函数环境中
 */

const qiJson = (qiBody: unknown, qiStatus = 200) =>
  new Response(JSON.stringify(qiBody), {
    status: qiStatus,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });

const qiIsAuthorized = async (qiProvided: string, qiExpected: string) => {
  const qiEncoder = new TextEncoder();
  const qiProvidedHash = new Uint8Array(
    await crypto.subtle.digest('SHA-256', qiEncoder.encode(qiProvided))
  );
  const qiExpectedHash = new Uint8Array(
    await crypto.subtle.digest('SHA-256', qiEncoder.encode(qiExpected))
  );
  let qiDifference = 0;
  for (let qiIndex = 0; qiIndex < qiProvidedHash.length; qiIndex += 1) {
    qiDifference |= qiProvidedHash[qiIndex] ^ qiExpectedHash[qiIndex];
  }
  return qiDifference === 0;
};

export default {
  async fetch(qiRequest: Request) {
    if (qiRequest.method !== 'POST') {
      return qiJson({ error: '仅支持 POST 请求' }, 405);
    }

    const qiProxyToken = Deno.env.get('QI_CHAT_PROXY_TOKEN');
    const qiApiKey = Deno.env.get('SILICONFLOW_API_KEY');
    if (!qiProxyToken || !qiApiKey) {
      console.error('[ai-chat] Required function secrets are not configured');
      return qiJson({ error: 'AI 聊天服务尚未配置' }, 503);
    }

    const qiAuthorization = qiRequest.headers.get('Authorization') || '';
    const qiProvidedToken = qiAuthorization.startsWith('Bearer ')
      ? qiAuthorization.slice(7)
      : '';
    if (!(await qiIsAuthorized(qiProvidedToken, qiProxyToken))) {
      return qiJson({ error: '未授权的服务请求' }, 401);
    }

    let qiBody: { messages?: Array<{ role?: string; content?: string }> };
    try {
      qiBody = await qiRequest.json();
    } catch {
      return qiJson({ error: '请求内容必须为有效 JSON' }, 400);
    }

    if (!Array.isArray(qiBody?.messages) || qiBody.messages.length < 1 || qiBody.messages.length > 12) {
      return qiJson({ error: '对话消息数量必须为 1 至 12 条' }, 400);
    }

    let qiTotalLength = 0;
    const qiMessages: Array<{ role: 'user' | 'assistant'; content: string }> = [];
    for (const qiMessage of qiBody.messages) {
      const qiRole = qiMessage?.role;
      if (
        !qiMessage ||
        (qiRole !== 'user' && qiRole !== 'assistant') ||
        typeof qiMessage.content !== 'string'
      ) {
        return qiJson({ error: '对话消息格式无效' }, 400);
      }

      const qiContent = qiMessage.content.trim();
      if (!qiContent || qiContent.length > 4000) {
        return qiJson({ error: '单条消息不能为空且不能超过 4000 个字符' }, 400);
      }

      qiTotalLength += qiContent.length;
      if (qiTotalLength > 16000) {
        return qiJson({ error: '对话内容总长度不能超过 16000 个字符' }, 400);
      }

      qiMessages.push({
        role: qiRole,
        content: qiContent
      });
    }

    try {
      const qiResponse = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${qiApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'deepseek-ai/DeepSeek-V4-Flash',
          max_tokens: 1024,
          messages: [
            {
              role: 'system',
              content: '你是一名可靠、友善的中文 AI 助手。请直接、清晰地回答用户问题；不确定时如实说明。'
            },
            ...qiMessages
          ]
        }),
        signal: AbortSignal.timeout(60000)
      });

      if (!qiResponse.ok) {
        console.error('[ai-chat] SiliconFlow returned HTTP', qiResponse.status);
        return qiJson({ error: 'AI 服务暂时无法处理请求，请稍后重试' }, 502);
      }

      const qiResult = await qiResponse.json();
      const qiReply = qiResult?.choices?.[0]?.message?.content;
      if (typeof qiReply !== 'string' || !qiReply.trim()) {
        console.error('[ai-chat] SiliconFlow returned an invalid completion');
        return qiJson({ error: 'AI 服务返回了无效结果，请稍后重试' }, 502);
      }

      return qiJson({ reply: qiReply.trim() });
    } catch (qiError) {
      console.error(
        '[ai-chat] SiliconFlow request failed:',
        qiError instanceof Error ? qiError.message : 'Unknown error'
      );
      return qiJson({ error: 'AI 服务暂时不可用，请稍后重试' }, 502);
    }
  }
};
