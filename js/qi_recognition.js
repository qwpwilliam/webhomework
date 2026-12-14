/**
 * 姓名：齐元铭 | 学号：24001010416 |
 * 时间：2026-11-16 | 大模型：Copilot SDK
 *
 * 图像识别及语音转写交互
 */

(function qiInitRecognitionPage() {
  const qiImageForm = document.getElementById('qiImageForm');
  const qiImageFileInput = document.getElementById('qiImageFile');
  const qiImagePreview = document.getElementById('qiImagePreview');
  const qiImageFileName = document.getElementById('qiImageFileName');
  const qiImageSubmit = document.getElementById('qiImageSubmit');
  const qiImageStatus = document.getElementById('qiImageStatus');
  const qiImageResult = document.getElementById('qiImageResult');
  const qiAudioForm = document.getElementById('qiAudioForm');
  const qiAudioFileInput = document.getElementById('qiAudioFile');
  const qiAudioFileName = document.getElementById('qiAudioFileName');
  const qiAudioPreview = document.getElementById('qiAudioPreview');
  const qiAudioSubmit = document.getElementById('qiAudioSubmit');
  const qiAudioStatus = document.getElementById('qiAudioStatus');
  const qiAudioResult = document.getElementById('qiAudioResult');
  const qiRecordButton = document.getElementById('qiRecordButton');
  const qiRecordTimer = document.getElementById('qiRecordTimer');
  const qiMaxImageSize = 10 * 1024 * 1024;
  const qiMaxAudioSize = 8 * 1024 * 1024;
  let qiImageUrl = '';
  let qiAudioUrl = '';
  let qiRecorderStream;
  let qiRecordingChunks = [];
  let qiRecordingStartedAt = 0;
  let qiRecordingInterval;
  let qiAudioContext;
  let qiAudioSource;
  let qiAudioProcessor;

  qiImageFileInput.addEventListener('change', () => {
    const qiFile = qiImageFileInput.files[0];
    qiImageFileName.textContent = qiFile ? qiFile.name : '选择图片或拖放到此处';
    qiImageResult.hidden = true;
    if (qiImageUrl) URL.revokeObjectURL(qiImageUrl);
    qiImageUrl = '';
    qiImagePreview.hidden = !qiFile;
    if (qiFile) {
      qiImageUrl = URL.createObjectURL(qiFile);
      qiImagePreview.src = qiImageUrl;
    } else {
      qiImagePreview.removeAttribute('src');
    }
  });

  qiAudioFileInput.addEventListener('change', () => {
    const qiFile = qiAudioFileInput.files[0];
    qiAudioFileName.textContent = qiFile ? qiFile.name : '选择音频文件';
    qiAudioResult.hidden = true;
    if (qiFile && !/\.ogg$/i.test(qiFile.name) && !/\.wav$/i.test(qiFile.name)) {
      qiSetStatus(qiAudioStatus, '语音识别仅支持 WAV 或 OGG 音频。', true);
      return;
    }
    qiSetAudioPreview(qiFile);
  });

  qiSetupDropZone(document.querySelector('label[for="qiImageFile"]'), qiImageFileInput);
  qiSetupDropZone(document.querySelector('label[for="qiAudioFile"]'), qiAudioFileInput);

  qiImageForm.addEventListener('submit', async (qiEvent) => {
    qiEvent.preventDefault();
    const qiFile = qiImageFileInput.files[0];
    if (!qiFile) {
      qiSetStatus(qiImageStatus, '请先选择图片。', true);
      return;
    }
    if (!/^image\/(jpeg|png|webp)$/.test(qiFile.type)) {
      qiSetStatus(qiImageStatus, '仅支持 JPEG、PNG 和 WebP 格式的图片。', true);
      return;
    }
    if (qiFile.size > qiMaxImageSize) {
      qiSetStatus(qiImageStatus, '图片不能超过 10 MB。', true);
      return;
    }

    qiImageSubmit.disabled = true;
    qiImageResult.hidden = true;
    qiSetStatus(qiImageStatus, '正在识别图片，请稍候……');
    try {
      const qiPayload = await qiSubmitFile('/api/recognition/image', qiFile, '图像识别');
      qiRenderImageResult(qiPayload.data);
      qiSetStatus(qiImageStatus, qiPayload.msg);
    } catch (qiError) {
      console.error('[图像识别] 请求失败：', qiError);
      qiSetStatus(qiImageStatus, qiError.message, true);
    } finally {
      qiImageSubmit.disabled = false;
    }
  });

  qiAudioForm.addEventListener('submit', async (qiEvent) => {
    qiEvent.preventDefault();
    const qiFile = qiAudioFileInput.files[0];
    if (!qiFile) {
      qiSetStatus(qiAudioStatus, '请先选择音频文件或录制语音。', true);
      return;
    }
    if (!/\.ogg$/i.test(qiFile.name) && !/\.wav$/i.test(qiFile.name)) {
      qiSetStatus(qiAudioStatus, '语音识别仅支持 WAV 或 OGG 音频。', true);
      return;
    }
    if (qiFile.size > qiMaxAudioSize) {
      qiSetStatus(qiAudioStatus, '音频文件不能超过 8 MiB。', true);
      return;
    }

    qiAudioSubmit.disabled = true;
    qiRecordButton.disabled = true;
    qiAudioResult.hidden = true;
    qiSetStatus(qiAudioStatus, '正在识别音频，请稍候……');
    try {
      const qiPayload = await qiSubmitFile('/api/recognition/audio', qiFile, '语音识别');
      document.getElementById('qiTranscript').textContent = qiPayload.data.text;
      document.getElementById('qiAudioModel').textContent = qiPayload.data.durationMs === null
        ? '识别服务：' + (qiPayload.data.model || 'SenseVoice') + ' · 自动检测语言'
        : `识别服务：${qiPayload.data.model || 'SenseVoice'} · 自动检测语言 · 音频时长 ${(qiPayload.data.durationMs / 1000).toFixed(1)} 秒`;
      qiAudioResult.hidden = false;
      qiSetStatus(qiAudioStatus, qiPayload.msg);
    } catch (qiError) {
      console.error('[语音识别] 请求失败：', qiError);
      qiSetStatus(qiAudioStatus, qiError.message, true);
    } finally {
      qiAudioSubmit.disabled = false;
      qiRecordButton.disabled = false;
    }
  });

  qiRecordButton.addEventListener('click', async () => {
    if (qiAudioProcessor) {
      qiStopRecording();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof AudioContext === 'undefined') {
      qiSetStatus(qiAudioStatus, '当前浏览器不支持麦克风录音，请改为上传音频文件。', true);
      return;
    }

    try {
      qiRecorderStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      qiAudioContext = new AudioContext();
      qiAudioSource = qiAudioContext.createMediaStreamSource(qiRecorderStream);
      qiAudioProcessor = qiAudioContext.createScriptProcessor(4096, 1, 1);
      const qiSilentGain = qiAudioContext.createGain();
      qiSilentGain.gain.value = 0;
      qiRecordingChunks = [];
      qiAudioProcessor.onaudioprocess = (qiEvent) => {
        qiRecordingChunks.push(new Float32Array(qiEvent.inputBuffer.getChannelData(0)));
        if (Date.now() - qiRecordingStartedAt >= 120_000) qiStopRecording();
      };
      qiAudioSource.connect(qiAudioProcessor);
      qiAudioProcessor.connect(qiSilentGain);
      qiSilentGain.connect(qiAudioContext.destination);
      qiRecordingStartedAt = Date.now();
      qiRecordButton.textContent = '■ 停止录音';
      qiRecordButton.classList.add('qi_rec__secondary--recording');
      qiSetStatus(qiAudioStatus, '正在录制 16-bit PCM WAV……最长 120 秒，点击停止后可试听或转写。');
      qiUpdateRecordingTimer();
      qiRecordingInterval = window.setInterval(qiUpdateRecordingTimer, 1000);
    } catch (qiError) {
      console.error('[语音录音] 无法启动：', qiError);
      qiSetStatus(qiAudioStatus, `无法访问麦克风：${qiError.message}`, true);
      qiStopMicrophone();
    }
  });

  document.getElementById('qiCopyTranscript').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById('qiTranscript').textContent);
      qiSetStatus(qiAudioStatus, '识别文本已复制。');
    } catch (qiError) {
      console.error('[语音识别] 复制失败：', qiError);
      qiSetStatus(qiAudioStatus, `复制失败：${qiError.message}`, true);
    }
  });

  function qiSetupDropZone(qiDropZone, qiInput) {
    qiDropZone.addEventListener('dragover', (qiEvent) => {
      qiEvent.preventDefault();
      qiDropZone.classList.add('qi_rec__drop--active');
    });
    qiDropZone.addEventListener('dragleave', () => qiDropZone.classList.remove('qi_rec__drop--active'));
    qiDropZone.addEventListener('drop', (qiEvent) => {
      qiEvent.preventDefault();
      qiDropZone.classList.remove('qi_rec__drop--active');
      const qiFile = qiEvent.dataTransfer.files[0];
      if (!qiFile) return;
      const qiTransfer = new DataTransfer();
      qiTransfer.items.add(qiFile);
      qiInput.files = qiTransfer.files;
      qiInput.dispatchEvent(new Event('change'));
    });
  }

  async function qiSubmitFile(qiUrl, qiFile, qiLabel) {
    const qiFormData = new FormData();
    qiFormData.append('file', qiFile);
    console.log(`[${qiLabel}] 开始请求：`, { fileName: qiFile.name, size: qiFile.size, type: qiFile.type });
    const qiResponse = await fetch(qiUrl, { method: 'POST', body: qiFormData });
    const qiPayload = await qiResponse.json();
    console.log(`[${qiLabel}] 服务端 JSON 响应：`, qiPayload);
    if (!qiResponse.ok || qiPayload.code !== 0) {
      throw new Error(qiPayload.msg || `请求失败（HTTP ${qiResponse.status}）`);
    }
    return qiPayload;
  }

  function qiRenderImageResult(qiData) {
    document.getElementById('qiImageDescription').textContent = qiData.description;
    qiRenderList(document.getElementById('qiImageObjects'), qiData.objects, '未识别到明显物体');
    qiRenderList(document.getElementById('qiImageText'), qiData.text, '未识别到清晰文字');
    qiImageResult.hidden = false;
  }

  function qiRenderList(qiList, qiItems, qiEmptyText) {
    qiList.replaceChildren();
    const qiValues = qiItems.length ? qiItems : [qiEmptyText];
    qiValues.forEach((qiText) => {
      const qiItem = document.createElement('li');
      qiItem.textContent = qiText;
      qiList.append(qiItem);
    });
  }

  function qiSetAudioPreview(qiFile) {
    if (qiAudioUrl) URL.revokeObjectURL(qiAudioUrl);
    qiAudioUrl = '';
    qiAudioPreview.hidden = !qiFile;
    if (qiFile) {
      qiAudioUrl = URL.createObjectURL(qiFile);
      qiAudioPreview.src = qiAudioUrl;
    } else {
      qiAudioPreview.removeAttribute('src');
      qiAudioPreview.load();
    }
  }

  function qiStopRecording() {
    if (!qiAudioProcessor) return;
    qiAudioProcessor.disconnect();
    qiAudioSource.disconnect();
    qiAudioProcessor.onaudioprocess = null;
    const qiBlob = qiCreateWavBlob(qiRecordingChunks, qiAudioContext.sampleRate);
    const qiFile = new File([qiBlob], `qi-recording-${Date.now()}.wav`, { type: 'audio/wav' });
    const qiTransfer = new DataTransfer();
    qiTransfer.items.add(qiFile);
    qiAudioFileInput.files = qiTransfer.files;
    qiAudioFileInput.dispatchEvent(new Event('change'));
    qiRecordButton.textContent = '● 重新录音';
    qiRecordButton.classList.remove('qi_rec__secondary--recording');
    qiSetStatus(qiAudioStatus, '录音完成，可以试听或开始转写。');
    qiStopMicrophone();
  }

  function qiCreateWavBlob(qiChunks, qiSourceRate) {
    const qiSampleCount = qiChunks.reduce((qiCount, qiChunk) => qiCount + qiChunk.length, 0);
    const qiSource = new Float32Array(qiSampleCount);
    let qiOffset = 0;
    qiChunks.forEach((qiChunk) => {
      qiSource.set(qiChunk, qiOffset);
      qiOffset += qiChunk.length;
    });

    const qiTargetRate = 16000;
    const qiRatio = qiSourceRate / qiTargetRate;
    const qiTargetCount = Math.floor(qiSource.length / qiRatio);
    const qiWavBytes = new ArrayBuffer(44 + qiTargetCount * 2);
    const qiView = new DataView(qiWavBytes);
    qiWriteAscii(qiView, 0, 'RIFF');
    qiView.setUint32(4, 36 + qiTargetCount * 2, true);
    qiWriteAscii(qiView, 8, 'WAVE');
    qiWriteAscii(qiView, 12, 'fmt ');
    qiView.setUint32(16, 16, true);
    qiView.setUint16(20, 1, true);
    qiView.setUint16(22, 1, true);
    qiView.setUint32(24, qiTargetRate, true);
    qiView.setUint32(28, qiTargetRate * 2, true);
    qiView.setUint16(32, 2, true);
    qiView.setUint16(34, 16, true);
    qiWriteAscii(qiView, 36, 'data');
    qiView.setUint32(40, qiTargetCount * 2, true);

    for (let qiIndex = 0; qiIndex < qiTargetCount; qiIndex += 1) {
      const qiSourceIndex = Math.floor(qiIndex * qiRatio);
      const qiSample = Math.max(-1, Math.min(1, qiSource[qiSourceIndex]));
      qiView.setInt16(44 + qiIndex * 2, qiSample < 0 ? qiSample * 0x8000 : qiSample * 0x7fff, true);
    }
    return new Blob([qiWavBytes], { type: 'audio/wav' });
  }

  function qiWriteAscii(qiView, qiOffset, qiValue) {
    for (let qiIndex = 0; qiIndex < qiValue.length; qiIndex += 1) {
      qiView.setUint8(qiOffset + qiIndex, qiValue.charCodeAt(qiIndex));
    }
  }

  function qiUpdateRecordingTimer() {
    const qiSeconds = Math.floor((Date.now() - qiRecordingStartedAt) / 1000);
    const qiMinutesText = String(Math.floor(qiSeconds / 60)).padStart(2, '0');
    const qiSecondsText = String(qiSeconds % 60).padStart(2, '0');
    qiRecordTimer.textContent = `${qiMinutesText}:${qiSecondsText}`;
  }

  function qiStopMicrophone() {
    if (qiRecordingInterval) window.clearInterval(qiRecordingInterval);
    qiRecordingInterval = undefined;
    if (qiRecorderStream) qiRecorderStream.getTracks().forEach((qiTrack) => qiTrack.stop());
    qiRecorderStream = undefined;
    if (qiAudioContext) {
      qiAudioContext.close().catch((qiError) => console.error('[语音录音] 关闭音频设备失败：', qiError));
      qiAudioContext = undefined;
    }
    qiAudioSource = undefined;
    qiAudioProcessor = undefined;
  }

  function qiSetStatus(qiElement, qiMessage, qiIsError) {
    qiElement.textContent = qiMessage;
    qiElement.classList.toggle('qi_rec__status--error', Boolean(qiIsError));
  }
})();
