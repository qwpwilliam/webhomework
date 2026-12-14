/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-16 | 大模型：Copilot SDK
 *
 * 商业评论分析控制器
 */

const ExcelJS = require('exceljs');
const { qiSuccess, qiFail } = require('../utils/qi_response');
const { qiAnalyzeReviewWorkbook } = require('../services/qi_reviewService');

async function qiDownloadReviewTemplate(req, res) {
  const qiWorkbook = new ExcelJS.Workbook();
  const qiWorksheet = qiWorkbook.addWorksheet('商业评论');
  qiWorksheet.columns = [
    { header: '评论ID', key: 'id', width: 18 },
    { header: '商家名称', key: 'business', width: 24 },
    { header: '评论内容', key: 'content', width: 60 }
  ];
  qiWorksheet.getRow(1).font = { bold: true };

  const qiBuffer = await qiWorkbook.xlsx.writeBuffer();
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', "attachment; filename*=UTF-8''business-review-template.xlsx");
  return res.send(Buffer.from(qiBuffer));
}

async function qiAnalyzeReviewUpload(req, res) {
  if (!req.file) {
    return res.status(400).json(qiFail('请先选择 .xlsx 格式的 Excel 文件', 400));
  }

  try {
    const qiResult = await qiAnalyzeReviewWorkbook(req.file.buffer);
    console.log('[商业评论] 返回前端的分析结果：', JSON.stringify(qiResult));
    return res.json(qiSuccess(qiResult, `已完成 ${qiResult.total} 条商业评论评价`));
  } catch (qiError) {
    const qiStatus = qiError.statusCode || 502;
    console.error('[商业评论分析失败]', qiError.message);
    return res.status(qiStatus).json(qiFail(qiError.message, qiError.errorCode || qiStatus));
  }
}

module.exports = { qiDownloadReviewTemplate, qiAnalyzeReviewUpload };
