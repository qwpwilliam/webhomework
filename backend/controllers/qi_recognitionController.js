/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-16 | 大模型：Copilot SDK
 *
 * 图像识别与语音转写控制器
 */

const { qiSuccess, qiFail } = require('../utils/qi_response');
const { qiAnalyzeImage, qiTranscribeAudioFile } = require('../services/qi_recognitionService');

function qiRespondWithRecognitionError(qiRes, qiError, qiLabel) {
  const qiStatus = qiError.statusCode || 502;
  console.error(`[${qiLabel}失败]`, qiError.message);
  return qiRes.status(qiStatus).json(qiFail(qiError.message, qiError.errorCode || qiStatus));
}

async function qiRecognizeImage(qiReq, qiRes) {
  if (!qiReq.file) {
    return qiRes.status(400).json(qiFail('请先选择图片文件', 400));
  }

  try {
    console.log('[图像识别] 收到图片：', {
      name: qiReq.file.originalname,
      type: qiReq.file.mimetype,
      size: qiReq.file.size
    });
    const qiResult = await qiAnalyzeImage(qiReq.file);
    console.log('[图像识别] 返回结果：', JSON.stringify(qiResult));
    return qiRes.json(qiSuccess(qiResult, '图片识别完成'));
  } catch (qiError) {
    return qiRespondWithRecognitionError(qiRes, qiError, '图像识别');
  }
}

async function qiTranscribeAudio(qiReq, qiRes) {
  if (!qiReq.file) {
    return qiRes.status(400).json(qiFail('请先选择音频文件', 400));
  }

  try {
    console.log('[语音识别] 收到音频：', {
      name: qiReq.file.originalname,
      type: qiReq.file.mimetype,
      size: qiReq.file.size
    });
    const qiResult = await qiTranscribeAudioFile(qiReq.file);
    console.log('[语音识别] 返回结果：', JSON.stringify(qiResult));
    return qiRes.json(qiSuccess(qiResult, '语音转写完成'));
  } catch (qiError) {
    return qiRespondWithRecognitionError(qiRes, qiError, '语音识别');
  }
}

module.exports = { qiRecognizeImage, qiTranscribeAudio };
