/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-16 | 大模型：Copilot SDK
 * 说明：2026-11-26 由 deepseek-flash 改用独立视觉模型与 SiliconFlow ASR 接口
 *
 * 视觉识别与语音转写服务
 */

const path = require('path');

function qiRecognitionError(qiMessage, qiStatusCode, qiErrorCode) {
  const qiError = new Error(qiMessage);
  qiError.statusCode = qiStatusCode;
  qiError.errorCode = qiErrorCode || qiStatusCode;
  return qiError;
}

function qiGetRecognitionConfig() {
  const qiApiKey = process.env.QI_LLM_API_KEY;
  if (!qiApiKey) {
    throw qiRecognitionError('请在 backend/.env 中配置 QI_LLM_API_KEY 后重启服务', 503);
  }
  const qiBaseUrl = (process.env.QI_LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
  return { qiApiKey, qiBaseUrl };
}

async function qiReadProviderResponse(qiResponse, qiLabel) {
  const qiBody = await qiResponse.text();
  if (!qiResponse.ok) {
    throw qiRecognitionError(`${qiLabel}服务返回 HTTP ${qiResponse.status}：${qiBody.slice(0, 500)}`, 502);
  }
  try {
    return JSON.parse(qiBody);
  } catch (qiError) {
    throw qiRecognitionError(`${qiLabel}服务返回的不是有效 JSON：${qiError.message}`, 502);
  }
}

function qiDecodeImageResult(qiContent) {
  let qiResult;
  try {
    qiResult = JSON.parse(qiContent);
  } catch (qiError) {
    throw qiRecognitionError(`图像模型未返回有效 JSON：${qiError.message}`, 502);
  }
  if (
    !qiResult ||
    typeof qiResult.description !== 'string' ||
    !Array.isArray(qiResult.objects) ||
    !qiResult.objects.every((qiObject) => typeof qiObject === 'string') ||
    !Array.isArray(qiResult.text) ||
    !qiResult.text.every((qiText) => typeof qiText === 'string')
  ) {
    throw qiRecognitionError('图像模型返回格式无效，须包含 description、objects、text 字段', 502);
  }
  return {
    description: qiResult.description,
    objects: qiResult.objects,
    text: qiResult.text
  };
}

async function qiAnalyzeImage(qiFile) {
  const qiConfig = qiGetRecognitionConfig();
  const qiModel = process.env.QI_VISION_MODEL || process.env.QI_LLM_MODEL;
  if (!qiModel) {
    throw qiRecognitionError('请在 backend/.env 中配置 QI_VISION_MODEL（视觉模型）', 503);
  }

  const qiImageData = `data:${qiFile.mimetype};base64,${qiFile.buffer.toString('base64')}`;
  const qiRequest = {
    model: qiModel,
    temperature: 0,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: '你是图像识别助手。用简体中文描述图片主要内容，列出可辨认的重要物体，并逐字转录图片中清晰可见的文字；看不清的内容不要猜测。只输出 JSON：{"description":"图片内容概述","objects":["物体一"],"text":["图片中的文字"]}。'
      },
      {
        role: 'user',
        content: [
          { type: 'text', text: '请识别这张图片，并按约定 JSON 格式返回。' },
          { type: 'image_url', image_url: { url: qiImageData, detail: 'auto' } }
        ]
      }
    ]
  };

  console.log('[图像识别] 发送到视觉模型：', {
    model: qiModel,
    mimeType: qiFile.mimetype,
    size: qiFile.size
  });
  let qiResponse;
  try {
    qiResponse = await fetch(`${qiConfig.qiBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${qiConfig.qiApiKey}` },
      body: JSON.stringify(qiRequest),
      signal: AbortSignal.timeout(90_000)
    });
  } catch (qiError) {
    throw qiRecognitionError(`连接图像识别服务失败：${qiError.message}`, 502);
  }

  const qiProviderResponse = await qiReadProviderResponse(qiResponse, '图像识别');
  const qiContent = qiProviderResponse.choices?.[0]?.message?.content;
  if (typeof qiContent !== 'string') {
    throw qiRecognitionError('视觉模型响应缺少 choices[0].message.content', 502);
  }
  return qiDecodeImageResult(qiContent);
}

async function qiTranscribeAudioFile(qiFile) {
  const qiConfig = qiGetRecognitionConfig();
  const qiModel = process.env.QI_ASR_MODEL || 'FunAudioLLM/SenseVoiceSmall';
  const qiForm = new FormData();
  qiForm.append('file', new Blob([qiFile.buffer], { type: qiFile.mimetype || 'application/octet-stream' }), path.basename(qiFile.originalname));
  qiForm.append('model', qiModel);

  console.log('[语音识别] 发送到转写模型：', {
    provider: 'SiliconFlow ASR',
    model: qiModel,
    mimeType: qiFile.mimetype,
    size: qiFile.size
  });
  let qiResponse;
  try {
    qiResponse = await fetch(`${qiConfig.qiBaseUrl}/audio/transcriptions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${qiConfig.qiApiKey}` },
      body: qiForm,
      signal: AbortSignal.timeout(600_000)
    });
  } catch (qiError) {
    throw qiRecognitionError(`连接语音识别服务失败：${qiError.message}`, 502);
  }

  const qiProviderResponse = await qiReadProviderResponse(qiResponse, '语音识别');
  if (typeof qiProviderResponse.text !== 'string' || !qiProviderResponse.text.trim()) {
    throw qiRecognitionError('语音识别服务未返回有效的 text 字段', 502);
  }
  return {
    text: qiProviderResponse.text.trim(),
    model: qiModel,
    requestId: typeof qiProviderResponse.request_id === 'string' ? qiProviderResponse.request_id : '',
    durationMs: Number.isFinite(qiProviderResponse.duration_ms) ? qiProviderResponse.duration_ms : null
  };
}

module.exports = { qiAnalyzeImage, qiTranscribeAudioFile };
