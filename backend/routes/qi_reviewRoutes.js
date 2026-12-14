/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-16 | 大模型：Copilot SDK
 *
 * 商业评论接口路由
 */

const express = require('express');
const multer = require('multer');
const { qiAnalyzeReviewUpload, qiDownloadReviewTemplate } = require('../controllers/qi_reviewController');

const qiReviewRouter = express.Router();
const qiUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    if (!/\.xlsx$/i.test(file.originalname)) {
      const qiError = new Error('仅支持 .xlsx 格式的 Excel 文件');
      qiError.code = 'QI_INVALID_FILE_TYPE';
      return callback(qiError);
    }
    return callback(null, true);
  }
});

qiReviewRouter.get('/template', qiDownloadReviewTemplate);
qiReviewRouter.post('/analyze', qiUpload.single('file'), qiAnalyzeReviewUpload);

module.exports = qiReviewRouter;
