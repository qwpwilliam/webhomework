/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * 统一响应工具
 * 全站 JSON 格式：{ code: 0, msg: '提示信息', data: {...} }
 * code = 0 表示成功，非 0 表示失败
 */

/**
 * 构造成功响应
 * @param {*} qiData 返回数据
 * @param {string} [qiMsg] 提示信息
 * @returns {{code:number, msg:string, data:*}}
 */
function qiSuccess(qiData, qiMsg) {
  return {
    code: 0,
    msg: qiMsg || '操作成功',
    data: qiData === undefined || qiData === null ? {} : qiData
  };
}

/**
 * 构造失败响应
 * @param {string} qiMsg 错误提示
 * @param {number} [qiCode] 业务错误码，默认 1
 * @returns {{code:number, msg:string, data:object}}
 */
function qiFail(qiMsg, qiCode) {
  return {
    code: typeof qiCode === 'number' && qiCode !== 0 ? qiCode : 1,
    msg: qiMsg || '操作失败',
    data: {}
  };
}

module.exports = { qiSuccess, qiFail };
