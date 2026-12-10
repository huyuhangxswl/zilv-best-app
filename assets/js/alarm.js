(function (global) {
  'use strict';

  var Store = global.Store;
  var virtual = Date.now();
  var lastReal = Date.now();
  var rate = 1;
  var timer = null;
  var audioCtx = null;
  var onAlarm = null;
  var ringing = false;
  var ringNodes = [];
  var snoozed = [];

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function bjShift() { return (480 + new Date().getTimezoneOffset()) * 60000; }
  function now() { return new Date(virtual + bjShift()); }

  function timeStr(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }

  function todayISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function minutesOf(d) { return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; }

  function ensureAudio() {
    if (!audioCtx) {
      var Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function tone(ctx, when, freq, dur, gain, type) {
    var osc = ctx.createOscillator();
    var amp = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, when);
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.exponentialRampToValueAtTime(gain, when + 0.03);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  function playBell(cycles) {
    var s = (Store.settings && Store.settings()) || {};
    if (!s.ringtoneData) return;
    try {
      var a = new global.Audio(s.ringtoneData);
      a.volume = 0.9;
      a.play().catch(function () {});
    } catch (e) { /* ignore */ }
  }

  var VOICE_STYLES = {
    native: { name: '原生AI播报音', desc: '系统默认中文语音', pitch: 1, rate: 1 },
    male: { name: '男生音', desc: '低沉稳重', pitch: 0.55, rate: 0.95, prefer: /male|男|Yunxi|Yunjian|Kangkang|Liang|Yunyang/i },
    female: { name: '女生音', desc: '清晰自然', pitch: 1.1, rate: 1, prefer: /female|女|Xiaoxiao|Xiaoyi|Huihui|Yaoyao|Tingting|Meijia/i },
    funny: { name: '搞怪音', desc: '夸张活泼', pitch: 1.75, rate: 1.3 },
    gentle: { name: '温柔音', desc: '轻声细语', pitch: 1.15, rate: 0.82 },
    queen: { name: '御姐音', desc: '成熟有气场', pitch: 0.8, rate: 0.95 },
    loli: { name: '萝莉音', desc: '甜萌高音', pitch: 1.85, rate: 1.08 },
    youth: { name: '青年音', desc: '阳光朝气', pitch: 1.05, rate: 1.08, prefer: /male|男|Yunxi|Yunjian|Kangkang|Liang/i }
  };

  function styleOf(key) {
    return VOICE_STYLES[key] || VOICE_STYLES.native;
  }

  function pickZhVoice(st) {
    try {
      var vs = global.speechSynthesis.getVoices() || [];
      if (st && st.prefer) {
        for (var p = 0; p < vs.length; p++) {
          if (st.prefer.test(vs[p].name || '')) return vs[p];
        }
      }
      for (var i = 0; i < vs.length; i++) {
        if (/zh|Chinese|中文/i.test(vs[i].lang || '') || /Chinese|中文|普通话/i.test(vs[i].name || '')) return vs[i];
      }
    } catch (e) {}
    return null;
  }

  function findVoiceByURI(uri) {
    if (!uri) return null;
    try {
      var vs = global.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) {
        if ((vs[i].voiceURI || vs[i].name) === uri) return vs[i];
      }
    } catch (e) {}
    return null;
  }

  function listZhVoices() {
    try {
      var vs = global.speechSynthesis.getVoices() || [];
      var out = []; var seen = {};
      for (var i = 0; i < vs.length; i++) {
        var v = vs[i]; var nm = v.name || ''; var lg = v.lang || '';
        if (/^zh/i.test(lg) || /chinese|中文|普通话|huihui|kangkang|yaoyao|xiaoxiao|xiaoyi|yunxi|yunjian|yunyang|tingting|meijia/i.test(nm)) {
          var key = v.voiceURI || nm;
          if (!seen[key]) { seen[key] = 1; out.push({ name: nm, lang: lg, voiceURI: key }); }
        }
      }
      return out;
    } catch (e) { return []; }
  }

  function speak(text, force, voiceURI) {
    if (!('speechSynthesis' in global)) return false;
    if (!force && !Store.settings().voice) return false;
    try {
      var syn = global.speechSynthesis;
      syn.cancel();
      var u = new global.SpeechSynthesisUtterance(String(text || ''));
      u.lang = 'zh-CN';
      u.rate = 1;
      u.pitch = 1;
      u.volume = 1;
      var uri = voiceURI || (Store.settings && Store.settings().voiceURI);
      var v = findVoiceByURI(uri) || pickZhVoice();
      if (v) { u.voice = v; if (v.lang) u.lang = v.lang; }
      if (syn.resume) syn.resume();
      setTimeout(function () { try { syn.speak(u); } catch (e) {} }, 60);
      return true;
    } catch (e) { return false; }
  }

  function previewVoice(voiceURI) {
    var sample = '同学你好，还有 20 分钟就要上课了，请收拾好随身物品，准备出发。';
    return speak(sample, true, voiceURI);
  }

  var audioUnlocked = false;
  function unlock() {
    try {
      var ctx = ensureAudio();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    } catch (e) {}
    try {
      if ('speechSynthesis' in global) {
        if (global.speechSynthesis.resume) global.speechSynthesis.resume();
        if (!audioUnlocked) {
          audioUnlocked = true;
          var u = new global.SpeechSynthesisUtterance(' ');
          u.volume = 0.01;
          global.speechSynthesis.speak(u);
        }
      }
    } catch (e) {}
  }

  function speakText(text) { return speak(text, true); }
  function testVoice() { return speak('同学你好，这是课前语音播报测试。', true, (Store.settings() || {}).voiceURI); }

  function notify(title, body) {
    if (!Store.settings().notify) return;
    try {
      if (!('Notification' in global)) return;
      if (Notification.permission === 'granted') {
        new Notification(title, { body: body, silent: false });
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(function (p) {
          if (p === 'granted') new Notification(title, { body: body });
        });
      }
    } catch (e) { /* ignore */ }
  }

  function minutesUntil(course, d) {
    var startMin = Store.parseTime(course.start);
    return startMin - minutesOf(d);
  }

  function check() {
    if (!Store) return;
    checkSnoozed();
    var d = now();
    var weekday = d.getDay() === 0 ? 7 : d.getDay();
    var courses = Store.activeCoursesOfDay(weekday, d);
    var dateKey = todayISO(d);
    courses.forEach(function (c) {
      var lead = Number(c.leadMinutes) || Number(Store.settings().leadMinutes) || 20;
      var left = minutesUntil(c, d);
      var key = dateKey + '|' + c.id + '|' + c.start;
      if (left > 0 && left <= lead && !Store.wasFired(key)) {
        Store.markFired(key);
        trigger(c, Math.max(1, Math.round(left)), false);
      }
    });
  }

  function snooze(course, minutes) {
    if (!course) return false;
    var m = Math.max(1, Number(minutes) || 5);
    snoozed = snoozed.filter(function (x) { return x.course.id !== course.id; });
    snoozed.push({ at: virtual + m * 60000, course: course, minutes: m });
    return true;
  }

  function clearSnooze() { snoozed = []; }

  function checkSnoozed() {
    if (!snoozed.length) return;
    var due = snoozed.filter(function (x) { return x.at <= virtual; });
    if (!due.length) return;
    snoozed = snoozed.filter(function (x) { return x.at > virtual; });
    due.forEach(function (x) { trigger(x.course, x.minutes, false); });
  }

  function trigger(course, minutesLeft, demo) {
    var settings = Store.settings();
    var wdNames = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    var wd = course.weekday ? wdNames[Number(course.weekday)] : '';
    var text = '同学你好，' + (wd ? wd + '的 ' : '') + (course.start || '') + ' 有《' + course.name +
      '》，还有 ' + minutesLeft + ' 分钟上课，地点在' + (course.location || '待定') +
      '，请收拾好随身物品，准备出发。';
    if (settings.vibrate && global.navigator && typeof global.navigator.vibrate === 'function') {
      try { global.navigator.vibrate([220, 120, 220, 120, 400]); } catch (e) {}
    }
    unlock();
    if (settings.voice) setTimeout(function () { speak(text); }, demo ? 300 : 1200);
    notify('课前提醒', text);
    Store.bump('alarmCount', 1);
    Store.save();
    if (typeof onAlarm === 'function') onAlarm(course, minutesLeft, text);
    return { course: course, minutesLeft: minutesLeft, text: text };
  }

  function tick() {
    var real = Date.now();
    var delta = real - lastReal;
    lastReal = real;
    virtual += delta * rate;
    check();
  }

  function start() {
    if (timer) return;
    lastReal = Date.now();
    virtual = Date.now();
    rate = Number(Store.settings().rate) || 1;
    timer = global.setInterval(tick, 700);
  }

  function stop() {
    if (timer) { global.clearInterval(timer); timer = null; }
  }

  function setRate(value) {
    rate = Number(value) || 1;
    lastReal = Date.now();
    Store.setSetting('rate', rate);
  }

  function shiftMinutes(minutes) {
    virtual += Number(minutes) * 60000;
    check();
  }

  function jumpTo(timeStr) {
    var d = now();
    var parts = (timeStr || '08:00').split(':');
    d.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), parseInt(parts[2] || 0, 10), 0);
    virtual = d.getTime() - bjShift();
    lastReal = Date.now();
  }

  function testAlarm() {
    var d = now();
    var weekday = d.getDay() === 0 ? 7 : d.getDay();
    var courses = Store.activeCoursesOfDay(weekday, d);
    var course = courses[0] || Store.activeCourses()[0];
    if (!course) return null;
    var lead = Number(Store.settings().leadMinutes) || 20;
    return trigger(course, lead, true);
  }

  function stopVoice() {
    try { if ('speechSynthesis' in global) global.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    ringing = false;
    ringNodes = [];
  }

  function previewRing() {
    playBell(1);
  }

  function requestNotify() {
    if (!('Notification' in global)) return Promise.resolve('unsupported');
    if (Notification.permission === 'granted') return Promise.resolve('granted');
    return Notification.requestPermission();
  }

  function setOnAlarm(fn) { onAlarm = fn; }

  global.Alarm = {
    start: start,
    stop: stop,
    now: now,
    timeStr: timeStr,
    setRate: setRate,
    getRate: function () { return rate; },
    shiftMinutes: shiftMinutes,
    jumpTo: jumpTo,
    test: testAlarm,
    snooze: snooze,
    clearSnooze: clearSnooze,
    previewRing: previewRing,
    stopVoice: stopVoice,
    unlock: unlock,
    speakText: speakText,
    testVoice: testVoice,
    previewVoice: previewVoice,
    listZhVoices: listZhVoices,
    VOICE_STYLES: VOICE_STYLES,
    styleOf: styleOf,
    requestNotify: requestNotify,
    setOnAlarm: setOnAlarm,
    check: check,
    isRinging: function () { return ringing; }
  };
})(window);