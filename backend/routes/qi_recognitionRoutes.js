/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-16 | 大模型：Copilot SDK
 *
 * 图像与语音识别路由
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const {
  qiRecognizeImage,
  qiTranscribeAudio
} = require('../controllers/qi_recognitionController');

const qiRecognitionRouter = express.Router();
const qiImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const qiAudioExtensions = new Set(['.ogg', '.wav']);

function qiCreateUpload(qiFileSize, qiFileFilter) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: qiFileSize, files: 1 },
    fileFilter: qiFileFilter
  });
}

const qiImageUpload = qiCreateUpload(10 * 1024 * 1024, (qiReq, qiFile, qiCallback) => {
  if (!qiImageTypes.has(qiFile.mimetype)) {
    const qiError = new Error('仅支持 JPEG、PNG 和 WebP 格式的图片');
    qiError.code = 'QI_INVALID_IMAGE_TYPE';
    return qiCallback(qiError);
  }
  return qiCallback(null, true);
});

const qiAudioUpload = qiCreateUpload(8 * 1024 * 1024, (qiReq, qiFile, qiCallback) => {
  const qiExtension = path.extname(qiFile.originalname).toLowerCase();
  if (!qiAudioExtensions.has(qiExtension)) {
    const qiError = new Error('DeepSeek ASR 仅支持 16-bit PCM WAV 和 OGG Opus 音频');
    qiError.code = 'QI_INVALID_AUDIO_TYPE';
    return qiCallback(qiError);
  }
  return qiCallback(null, true);
});

qiRecognitionRouter.post('/image', qiImageUpload.single('file'), qiRecognizeImage);
qiRecognitionRouter.post('/audio', qiAudioUpload.single('file'), qiTranscribeAudio);

module.exports = qiRecognitionRouter;
