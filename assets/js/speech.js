(function (global) {
  'use strict';

  var Recognition = global.SpeechRecognition || global.webkitSpeechRecognition || null;
  var rec = null;
  var recording = false;
  var finalText = '';
  var interimText = '';
  var handlers = {};
  var restarts = 0;

  function supported() { return !!Recognition; }

  function notifyUpdate() {
    if (typeof handlers.onUpdate === 'function') {
      handlers.onUpdate(finalText, interimText);
    }
  }

  function build() {
    rec = new Recognition();
    rec.lang = 'zh-CN';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onresult = function (event) {
      interimText = '';
      for (var i = event.resultIndex; i < event.results.length; i++) {
        var result = event.results[i];
        var text = result[0].transcript;
        if (result.isFinal) {
          finalText += text;
          if (finalText && !/[。！？，,.!?；;]$/.test(finalText)) finalText += '。';
        } else {
          interimText += text;
        }
      }
      notifyUpdate();
    };

    rec.onerror = function (e) {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        recording = false;
        if (typeof handlers.onError === 'function') handlers.onError('麦克风权限被拒绝，可改用模拟课堂演示');
      } else if (e.error === 'no-speech') {
        /* keep listening */
      } else if (typeof handlers.onError === 'function') {
        handlers.onError('语音识别中断：' + e.error);
      }
    };

    rec.onend = function () {
      if (recording && restarts < 40) {
        restarts += 1;
        try { rec.start(); } catch (e) {
          recording = false;
          if (typeof handlers.onEnd === 'function') handlers.onEnd(finalText);
        }
      } else if (typeof handlers.onEnd === 'function') {
        recording = false;
        handlers.onEnd(finalText);
      }
    };
  }

  function start(opts) {
    handlers = opts || {};
    finalText = '';
    interimText = '';
    restarts = 0;
    if (!supported()) {
      if (typeof handlers.onError === 'function') {
        handlers.onError('当前浏览器不支持实时语音识别，请使用模拟课堂或 Chrome / Edge');
      }
      return false;
    }
    if (!rec) build();
    recording = true;
    try {
      rec.start();
      return true;
    } catch (e) {
      recording = false;
      if (typeof handlers.onError === 'function') handlers.onError('无法启动语音识别：' + e.message);
      return false;
    }
  }

  function stop() {
    recording = false;
    if (rec) {
      try { rec.stop(); } catch (e) { /* ignore */ }
    }
  }

  function isRecording() { return recording; }

  function current() { return { final: finalText, interim: interimText }; }

  global.Speech = {
    supported: supported,
    start: start,
    stop: stop,
    isRecording: isRecording,
    current: current
  };
})(window);