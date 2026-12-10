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

  function now() { return new Date(virtual); }

  function timeStr(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); }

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
    if (s.ringtoneData) {
      try {
        var a = new global.Audio(s.ringtoneData);
        a.volume = 0.9;
        a.play().catch(function () {});
        return;
      } catch (e) { /* fall through to default */ }
    }
    var ctx = ensureAudio();
    if (!ctx) return;
    var t = ctx.currentTime + 0.05;
    var notes = [880, 1174.66, 987.77, 1318.51];
    var loops = cycles || 3;
    for (var c = 0; c < loops; c++) {
      for (var i = 0; i < notes.length; i++) {
        tone(ctx, t, notes[i], 0.42, 0.22, i % 2 ? 'triangle' : 'sine');
        tone(ctx, t, notes[i] / 2, 0.42, 0.1, 'sine');
        t += 0.34;
      }
      t += 0.5;
    }
  }

  function speak(text) {
    if (!('speechSynthesis' in global) || !Store.settings().voice) return;
    try {
      global.speechSynthesis.cancel();
      var u = new global.SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = 1;
      u.pitch = 1;
      u.volume = 1;
      global.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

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
    var text = '同学你好，距离《' + course.name + '》上课还有 ' + minutesLeft +
      ' 分钟，地点在' + course.location + '，请收拾好随身物品，准备出发。';
    if (settings.ring) playBell(demo ? 2 : 3);
    if (settings.voice) setTimeout(function () { speak(text); }, demo ? 300 : 1200);
    if (demo) notify('课前提醒', text);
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
    d.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0, 0);
    virtual = d.getTime();
    lastReal = Date.now();
  }

  function testAlarm() {
    var d = now();
    var weekday = d.getDay() === 0 ? 7 : d.getDay();
    var courses = Store.activeCoursesOfDay(weekday, d);
    var course = courses[0] || Store.activeCourses()[0] || {
      name: '高等数学 A', location: '启明楼 A301', start: '08:00', color: '#0e7c66'
    };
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
    requestNotify: requestNotify,
    setOnAlarm: setOnAlarm,
    check: check,
    isRinging: function () { return ringing; }
  };
})(window);