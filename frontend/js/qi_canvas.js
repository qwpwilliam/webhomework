/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-09 | 大模型：deepseek-flash
 *
 * Canvas 背景动画：星点粒子 + 邻近连线 + 鼠标吸附
 * 纯原生实现，不依赖任何第三方库
 */

(function () {
  'use strict';

  var qiCanvas = document.getElementById('qiCanvas');
  if (!qiCanvas || !qiCanvas.getContext) {
    console.warn('[canvas] 浏览器不支持 canvas，背景动画已跳过');
    return;
  }

  var qiCtx = qiCanvas.getContext('2d');
  var qiDpr = Math.min(window.devicePixelRatio || 1, 2);
  var qiWidth = 0;
  var qiHeight = 0;
  var qiParticles = [];
  var qiMouse = { x: -9999, y: -9999 };
  var qiLinkDistance = 140;
  var qiColors = ['0, 193, 90', '53, 208, 224', '255, 255, 255'];

  /** 按窗口尺寸重建画布与粒子 */
  function qiResize() {
    qiWidth = window.innerWidth;
    qiHeight = window.innerHeight;
    qiCanvas.width = Math.floor(qiWidth * qiDpr);
    qiCanvas.height = Math.floor(qiHeight * qiDpr);
    qiCanvas.style.width = qiWidth + 'px';
    qiCanvas.style.height = qiHeight + 'px';
    qiCtx.setTransform(qiDpr, 0, 0, qiDpr, 0, 0);

    var qiCount = Math.min(110, Math.max(36, Math.round((qiWidth * qiHeight) / 16000)));
    qiParticles = [];
    for (var qiI = 0; qiI < qiCount; qiI++) {
      qiParticles.push({
        qiX: Math.random() * qiWidth,
        qiY: Math.random() * qiHeight,
        qiVx: (Math.random() - 0.5) * 0.35,
        qiVy: (Math.random() - 0.5) * 0.35,
        qiR: Math.random() * 1.8 + 0.7,
        qiColor: qiColors[Math.floor(Math.random() * qiColors.length)]
      });
    }
  }

  /** 单帧绘制 */
  function qiDraw() {
    qiCtx.clearRect(0, 0, qiWidth, qiHeight);

    for (var qiI = 0; qiI < qiParticles.length; qiI++) {
      var qiP = qiParticles[qiI];

      qiP.qiX += qiP.qiVx;
      qiP.qiY += qiP.qiVy;

      if (qiP.qiX < 0 || qiP.qiX > qiWidth) qiP.qiVx *= -1;
      if (qiP.qiY < 0 || qiP.qiY > qiHeight) qiP.qiVy *= -1;

      /* 鼠标附近的粒子被轻柔推开 */
      var qiDxMouse = qiP.qiX - qiMouse.x;
      var qiDyMouse = qiP.qiY - qiMouse.y;
      var qiDistMouse = Math.sqrt(qiDxMouse * qiDxMouse + qiDyMouse * qiDyMouse);
      if (qiDistMouse < 120 && qiDistMouse > 0.01) {
        qiP.qiX += (qiDxMouse / qiDistMouse) * 0.7;
        qiP.qiY += (qiDyMouse / qiDistMouse) * 0.7;
      }

      qiCtx.beginPath();
      qiCtx.arc(qiP.qiX, qiP.qiY, qiP.qiR, 0, Math.PI * 2);
      qiCtx.fillStyle = 'rgba(' + qiP.qiColor + ', 0.85)';
      qiCtx.fill();

      for (var qiJ = qiI + 1; qiJ < qiParticles.length; qiJ++) {
        var qiQ = qiParticles[qiJ];
        var qiDx = qiP.qiX - qiQ.qiX;
        var qiDy = qiP.qiY - qiQ.qiY;
        var qiDist = Math.sqrt(qiDx * qiDx + qiDy * qiDy);

        if (qiDist < qiLinkDistance) {
          qiCtx.beginPath();
          qiCtx.moveTo(qiP.qiX, qiP.qiY);
          qiCtx.lineTo(qiQ.qiX, qiQ.qiY);
          qiCtx.strokeStyle = 'rgba(0, 193, 90, ' + (0.16 * (1 - qiDist / qiLinkDistance)).toFixed(3) + ')';
          qiCtx.lineWidth = 0.6;
          qiCtx.stroke();
        }
      }
    }

    window.requestAnimationFrame(qiDraw);
  }

  window.addEventListener('resize', qiResize, { passive: true });
  window.addEventListener(
    'mousemove',
    function (qiEvent) {
      qiMouse.x = qiEvent.clientX;
      qiMouse.y = qiEvent.clientY;
    },
    { passive: true }
  );
  window.addEventListener(
    'mouseleave',
    function () {
      qiMouse.x = -9999;
      qiMouse.y = -9999;
    },
    { passive: true }
  );

  qiResize();
  window.requestAnimationFrame(qiDraw);
  console.log('[canvas] 背景粒子动画已启动，粒子数：' + qiParticles.length);
})();
