(function (global) {
  'use strict';

  var Store = global.Store;
  var AI = global.AI;
  var Alarm = global.Alarm;
  var Speech = global.Speech;
  var Qwen = global.Qwen || { hasKey: function () { return false; }, canUse: function () { return false; } };

  var ICONS = {
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.1 2"/>',
    pin: '<path d="M12 21s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10Z"/><circle cx="12" cy="11" r="2.2"/>',
    user: '<circle cx="12" cy="8" r="3.4"/><path d="M5.5 19.5c.8-3.4 3.4-5.1 6.5-5.1s6.2 1.7 6.5 5.1"/>',
    bell: '<path d="M18 8.5a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6"/><path d="M10.3 19a2 2 0 0 0 3.4 0"/>',
    book: '<path d="M4 6.5c2.5-1 5-1 8 .5 3-1.5 5.5-1.5 8-.5V19c-2.5-1-5-1-8 .5-3-1.5-5.5-1.5-8-.5z"/><path d="M12 7v12.5"/>',
    square: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/>',
    spark: '<path d="M12 3.6l1.7 4.9 4.9 1.7-4.9 1.7L12 16.8l-1.7-4.9-4.9-1.7 4.9-1.7z"/><path d="M18.5 16.4l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z"/>',
    check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="M13.5 6.5l3 3"/>',
    trash: '<path d="M4.5 7h15M9.5 7V5h5v2M7 7l.8 12h8.4L17 7"/><path d="M10.2 10.5v5M13.8 10.5v5"/>',
    upload: '<path d="M12 16V4M7.5 8.5L12 4l4.5 4.5"/><path d="M4.5 16.5V19h15v-2.5"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4.5 17l4.6-4.6 3.4 3.4 2.5-2.5 4 4"/>',
    camera: '<path d="M4.5 8h3l1.4-2h6.2L16.5 8h3v10.5h-15z"/><circle cx="12" cy="12.8" r="3.2"/>',
    download: '<path d="M12 4v12M7.5 11.5L12 16l4.5-4.5"/><path d="M4.5 16.5V19h15v-2.5"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4.2h-4.2"/>',
    shield: '<path d="M12 3.5l7 2.6v5.2c0 4.4-3 7.4-7 9.2-4-1.8-7-4.8-7-9.2V6.1z"/><path d="M9 12l2.1 2.1L15.2 10"/>',
    info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.2M12 7.8v.2"/>',
    exam: '<path d="M6 4h9l4 4v12H6z"/><path d="M14.5 4v4.5H19"/><path d="M8.8 13h6.4M8.8 16.2h4.4"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 9.5h16M9 3v4M15 3v4"/>',
    note: '<path d="M5 5.5h14v9l-4.5 4.5H5z"/><path d="M14.5 19v-4.5H19"/><path d="M8.5 9h7M8.5 12h4.5"/>',
    mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    alert: '<path d="M12 4.5l8.5 15h-17z"/><path d="M12 10v4.2M12 17.2v.2"/>',
    timer: '<circle cx="12" cy="13" r="7.3"/><path d="M12 9.5V13l2.4 1.6M9.5 3.5h5"/>',
    wifi: '<path d="M4 9.5a12 12 0 0 1 16 0M7 12.5a8 8 0 0 1 10 0M10 15.5a4 4 0 0 1 4 0"/><circle cx="12" cy="18.5" r="1" fill="currentColor" stroke="none"/>',
    search: '<circle cx="11" cy="11" r="6.4"/><path d="M15.8 15.8L20 20"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1" fill="currentColor" stroke="none"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
    flame: '<path d="M12 3.5c2.4 3.2 5 5.6 5 9a5 5 0 0 1-10 0c0-2.2 1.4-3.4 2.4-5.1.4 1.2 1.2 2 2.3 2.4-.2-2.5-.5-4.3 .3-6.3Z"/>',
    chart: '<path d="M4 19.5h16"/><path d="M7 19.5v-5M12 19.5V8M17 19.5v-8.5"/>',
    target: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
    cloud: '<path d="M7 18h9.5a3.5 3.5 0 0 0 .3-7A5 5 0 0 0 7.2 9.6 4.2 4.2 0 0 0 7 18Z"/>'
  };

  function icon(name, size) {
    var s = size || 16;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function weekdayName(n) { return ['', '一', '二', '三', '四', '五', '六', '日'][n] || ''; }
  function weekdayNum(ch) { return ({ '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '日': 7, '天': 7 })[ch] || 0; }
  function fmtDateCN(iso) {
    var d = Store.parseDate(iso);
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  }
  function todayISO(d) { return Store.toISO(d || new Date()); }
  function nowDate() { return Alarm.now(); }
  function nowWeekday() { return Store.weekdayOf(nowDate()); }
  function currentWeek() { return Store.currentWeek(nowDate()); }
  function termWeekText(w) { return '第 ' + w + ' 教学周 · ' + (w > 0 && w % 2 === 1 ? '单周' : w > 0 ? '双周' : '未开学'); }

  var currentTab = 'today';
  var selectedDay = 1;
  var selectedWeek = 1;
  var studyTab = 'listen';
  var studyScene = '上课';
  var noteAttachBuf = [];
  var sceneGroups = {};
  ['开会', '班会', '团会', '其他'].forEach(function (nm) {
    sceneGroups['scene-' + nm] = { id: 'scene-' + nm, name: nm, teacher: '', color: '#5b73e8' };
  });
  var IDB_NAME = 'zhishiFiles', IDB_STORE = 'blobs';
  function idbOpen() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(IDB_NAME, 1);
      r.onupgradeneeded = function () {
        if (!r.result.objectStoreNames.contains(IDB_STORE)) r.result.createObjectStore(IDB_STORE);
      };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function idbPut(id, blob) {
    return idbOpen().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(blob, id);
        tx.oncomplete = function () { res(); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }
  function idbGet(id) {
    return idbOpen().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(IDB_STORE, 'readonly');
        var req = tx.objectStore(IDB_STORE).get(id);
        req.onsuccess = function () { res(req.result); };
        req.onerror = function () { rej(req.error); };
      });
    });
  }
  function idbDel(id) {
    return idbOpen().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(id);
        tx.oncomplete = function () { res(); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }
  var listenCourseId = '';
  var summaryCourseId = '';
  var editingCourseId = null;
  var editingColor = Store.PALETTE[0];
  var editingExamId = null;
  var editingNoteId = null;
  var editingOriginalSummary = '';
  var noteQuery = '';
  var noteFilterCourseId = '';
  var todaySigCache = '';
  var pendingImports = [];
  var lectureStartAt = 0;
  var lectureTimer = null;
  var simulating = false;
  var simTimer = null;
  var simText = '';
  var lectureFinalized = false;
  var lastTriggered = null;
  var lastBucket = -1;
  var toastTimer = null;
  var waveTimer = null;
  var deferredPrompt = null;

  global.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
  });

  function courseGroups() {
    var map = {};
    var out = [];
    Store.activeCourses().forEach(function (c) {
      var key = c.name + '|' + (c.teacher || '');
      if (!map[key]) {
        map[key] = { id: c.id, name: c.name, teacher: c.teacher || '', color: c.color, courses: [] };
        out.push(map[key]);
      }
      map[key].courses.push(c);
    });
    return out;
  }

  function groupOf(course) {
    if (!course) return null;
    var g = courseGroups().filter(function (x) {
      return x.name === course.name && x.teacher === (course.teacher || '');
    })[0];
    return g || { id: course.id, name: course.name, teacher: course.teacher || '', courses: [course] };
  }

  function groupById(id) {
    var c = Store.courseById(id);
    if (c) return groupOf(c);
    if (sceneGroups[id]) return sceneGroups[id];
    return courseGroups().filter(function (g) { return g.id === id; })[0] || null;
  }

  function courseActiveInWeek(c, week) {
    var ws = Number(c.weekStart) || 1;
    var we = Number(c.weekEnd) || Store.totalWeeks();
    if (week < ws || week > we) return false;
    if (c.parity === 'odd' && week % 2 === 0) return false;
    if (c.parity === 'even' && week % 2 === 1) return false;
    return true;
  }

  function weekDate(week, weekday) {
    var d = Store.parseDate(Store.get().term.start);
    d.setDate(d.getDate() + (week - 1) * 7 + (weekday - 1));
    return d;
  }

  function coursesForWeekDay(week, weekday) {
    return Store.coursesOfDay(weekday).filter(function (c) { return courseActiveInWeek(c, week); });
  }

  function nextClass(now) {
    var wd = Store.weekdayOf(now);
    var nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    var today = Store.activeCoursesOfDay(wd, now);
    var i;
    for (i = 0; i < today.length; i++) {
      var c = today[i];
      var s = Store.parseTime(c.start);
      var e = Store.parseTime(c.end);
      if (nowMin < e) {
        if (nowMin < s) return { course: c, group: groupOf(c), state: 'before', minutes: s - nowMin, dayLabel: '今天', week: currentWeek() };
        return { course: c, group: groupOf(c), state: 'ongoing', minutes: e - nowMin, dayLabel: '今天', week: currentWeek() };
      }
    }
    for (var d = 1; d <= 14; d++) {
      var dt = new Date(now.getTime() + d * 86400000);
      var list = Store.activeCoursesOfDay(Store.weekdayOf(dt), dt);
      if (list.length) {
        var first = list[0];
        var parts = first.start.split(':');
        var startDt = new Date(dt.getTime());
        startDt.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0, 0);
        return {
          course: first,
          group: groupOf(first),
          state: 'future',
          minutes: (startDt.getTime() - now.getTime()) / 60000,
          dayLabel: d === 1 ? '明天' : ('周' + weekdayName(Store.weekdayOf(dt))),
          week: Store.currentWeek(dt)
        };
      }
    }
    return null;
  }

  function nearestExam() {
    var now = nowDate();
    var today = todayISO(now);
    var exams = Store.examsSorted().filter(function (e) { return e.date >= today; });
    var exam = exams[0] || null;
    if (!exam) return null;
    var days = Math.ceil((Store.parseDate(exam.date) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
    return { exam: exam, days: Math.max(0, days) };
  }

  function overdueText(iso) {
    if (!iso) return '尚未复习';
    var today = todayISO(nowDate());
    if (iso > today) return fmtDateCN(iso) + ' 到期';
    var days = Math.floor((Store.parseDate(today) - Store.parseDate(iso)) / 86400000);
    return days > 0 ? ('逾期 ' + days + ' 天') : '今天到期';
  }

  function reviewState(courseId) {
    var r = Store.reviewOf(courseId);
    var today = todayISO(nowDate());
    if (!r) return { text: '尚未复习', due: true, next: '', stage: 0 };
    var due = !r.nextReviewAt || r.nextReviewAt <= today;
    return { text: due ? overdueText(r.nextReviewAt || today) : (fmtDateCN(r.nextReviewAt) + ' 到期'), due: due, next: r.nextReviewAt, stage: r.stage || 0 };
  }

  function setHeader(tab) {
    var w = currentWeek();
    var map = {
      today: ['TODAY', '今天', '月' + (nowDate().getMonth() + 1) + '日 · 周' + weekdayName(nowWeekday()) + ' · 第' + w + '周'],
      schedule: ['SCHEDULE', '课表', termWeekText(selectedWeek)],
      study: ['STUDY', '学习', '课堂 · 笔记 · 期末'],
      alarm: ['REMINDER', '提醒', '课前呼叫与离开页面'],
      me: ['PROFILE', '我的', '学习节律与数据']
    };
    var m = map[tab] || map.today;
    document.getElementById('topEyebrow').textContent = m[0];
    if (tab === 'today') {
      var metaToday = '第' + w + '周 · 周' + weekdayName(nowWeekday()) +
        ' · <span id="topClock">' + Alarm.timeStr(nowDate()) + '</span>';
      document.getElementById('topTitle').innerHTML = esc(m[1]) + '<small>' + metaToday + '</small>';
    } else {
      document.getElementById('topTitle').innerHTML = esc(m[1]) + '<small>' + esc(m[2]) + '</small>';
    }
    var _p = Store.get().profile;
    var _av = document.getElementById('topAvatar');
    if (_av) _av.innerHTML = avatarHTML(_p.avatar, _p.name);
  }

  function applyTheme() {
    var theme = Store.settings().theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#151714' : '#f8f8f4');
  }

  function setTab(tab) {
    currentTab = tab;
    var buttons = document.querySelectorAll('#tabbar button');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].classList.toggle('is-on', buttons[i].getAttribute('data-tab') === tab);
    }
  }

  function render(animate) {
    setHeader(currentTab);
    var view = document.getElementById('view');
    var scroll = view.scrollTop;
    var html = '';
    if (currentTab === 'today') html = renderToday();
    else if (currentTab === 'schedule') html = renderSchedule();
    else if (currentTab === 'study') html = renderStudy();
    else if (currentTab === 'alarm') html = renderAlarm();
    else html = renderMe();
    view.innerHTML = html;
    if (animate) {
      view.classList.remove('enter');
      void view.offsetWidth;
      view.classList.add('enter');
    }
    view.scrollTop = scroll;
    if (currentTab === 'today') todaySigCache = todaySignature();
    updateLive();
  }

  function switchTab(tab) {
    if (!tab) return;
    if (tab === currentTab) { document.getElementById('view').scrollTop = 0; return; }
    setTab(tab);
    document.getElementById('view').scrollTop = 0;
    render(true);
  }

  function sec(title, hint) {
    return '<div class="section-head"><h3>' + title + '</h3><span class="hint">' + (hint || '') + '</span></div>';
  }

  function emptyState(ic, title, desc) {
    return '<div class="empty-state"><div class="big">' + icon(ic, 20) + '</div><h4>' + esc(title) + '</h4><p>' + esc(desc) + '</p></div>';
  }

  function demoBanner() {
    return '';
  }

  function heroBlock() {
    var n = nextClass(nowDate());
    if (!n) {
      return '' +
        '<div class="hero reset">' +
        '<div class="hero-top"><span class="hero-label">SEMESTER</span><span class="hero-badge">第 ' + currentWeek() + ' 周</span></div>' +
        '<h3>本周没有后续课程</h3>' +
        '<div class="hero-meta">' + icon('info', 13) + '<span>可能是课程周次已结束，或课表为空</span></div>' +
        '<div class="countdown"><strong>—</strong><small>等待课程</small></div>' +
        '<div class="hero-actions"><button class="btn btn-light" data-action="goto-schedule">' + icon('calendar', 16) + '查看课表</button></div>' +
        '</div>';
    }
    var lead = Number(n.course.leadMinutes) || Number(Store.settings().leadMinutes) || 20;
    var unit = n.state === 'ongoing' ? '分钟后下课' : (n.minutes >= 120 && n.state === 'future' ? '小时后上课' : '分钟后上课');
    var big = n.state === 'future' && n.minutes >= 120 ? Math.round(n.minutes / 60) : Math.max(1, Math.round(n.minutes));
    var label = n.state === 'ongoing' ? 'ON CLASS' : 'NEXT CLASS';
    var badge = n.state === 'ongoing' ? '正在上课' : (n.state === 'before' && n.minutes <= lead ? '呼叫窗口' : n.dayLabel);
    var actions = '<button class="btn btn-light" data-action="test-alarm">' + icon('bell', 16) + '测试呼叫</button>' +
      '<button class="btn btn-ghost-light" data-action="start-review" data-course-id="' + esc(n.group.id) + '">' + icon('book', 16) + '课前复习</button>';
    var foot = n.state === 'before' && n.minutes <= lead
      ? '<span class="ring-note">' + icon('bell', 13) + '提醒将在 ' + Math.max(1, Math.round(n.minutes)) + ' 分钟后到达</span><span>提前 ' + lead + ' 分钟</span>'
      : '<span class="ring-note">' + icon('timer', 13) + '第 ' + n.week + ' 周 · 课后复习已排期</span><span>' + esc(n.group.teacher) + '</span>';
    return '' +
      '<div class="hero">' +
      '<div class="hero-top"><span class="hero-label">' + label + '</span><span class="hero-badge">' + esc(badge) + '</span></div>' +
      '<h3>' + esc(n.course.name) + '</h3>' +
      '<div class="hero-meta">' +
      '<span>' + icon('clock', 13) + esc(n.course.start + '–' + n.course.end) + '</span>' +
      '<span>' + icon('pin', 13) + esc(n.course.location) + '</span>' +
      '<span>' + icon('user', 13) + esc(n.course.teacher || '待定') + '</span>' +
      '</div>' +
      '<div class="countdown"><strong id="heroMinutes" data-value="' + big + '">' + big + '</strong><small>' + unit + '</small></div>' +
      '<div class="hero-actions">' + actions + '</div>' +
      '<div class="hero-foot">' + foot + '</div>' +
      '</div>';
  }

  function statBox(label, val) {
    return '<div class="ck-box"><b>' + esc(val) + '</b><span>' + esc(label) + '</span></div>';
  }

  var checkinYm = '';
  function checkinStatsSheet(ymArg) {
    var set = {};
    Store.checkins().forEach(function (k) { set[k] = 1; });
    var bj = new Date(Date.now() + (480 + new Date().getTimezoneOffset()) * 60000);
    var p = function (n) { return n < 10 ? '0' + n : '' + n; };
    var keyOf = function (d) { return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
    var todayKey = keyOf(bj);
    var ym = ymArg || checkinYm || (bj.getFullYear() + '-' + p(bj.getMonth() + 1));
    checkinYm = ym;
    var y = parseInt(ym.slice(0, 4), 10), m = parseInt(ym.slice(5, 7), 10);
    var startWd = new Date(y, m - 1, 1).getDay();
    var daysInMonth = new Date(y, m, 0).getDate();
    var prefix = y + '-' + p(m);
    var monthCnt = 0, yearCnt = 0;
    Store.checkins().forEach(function (k) {
      if (k.indexOf(prefix) === 0) monthCnt++;
      if (k.indexOf(String(y)) === 0) yearCnt++;
    });
    var cells = '';
    for (var i = 0; i < startWd; i++) cells += '<span class="cal-day empty"></span>';
    for (var d = 1; d <= daysInMonth; d++) {
      var key = y + '-' + p(m) + '-' + p(d);
      var cls = 'cal-day' + (set[key] ? ' on' : '') + (key === todayKey ? ' today' : '');
      cells += '<span class="' + cls + '">' + d + '</span>';
    }
    var body = '<div class="cal-stats">' +
      statBox('本月', monthCnt + ' 次') + statBox('今年', yearCnt + ' 次') +
      statBox('连续', Store.checkinStreak() + ' 天') + statBox('总计', Store.checkins().length + ' 次') +
      '</div>' +
      '<div class="cal-head"><button class="mini-btn quiet" data-action="ck-prev">‹</button>' +
      '<b>' + y + ' 年 ' + m + ' 月</b>' +
      '<button class="mini-btn quiet" data-action="ck-next">›</button></div>' +
      '<div class="cal-week"><span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span></div>' +
      '<div class="cal-grid">' + cells + '</div>' +
      '<div class="tip" style="margin-top:10px">' + icon('info', 13) + '<span>按北京时间统计，绿色为已打卡；用左右箭头切换月份（可跨年查看）。</span></div>' +
      '<div style="margin-top:10px"><button class="btn btn-quiet btn-block" data-action="ck-today">回到本月</button></div>';
    openSheet('打卡统计', body);
  }

  function checkinBlock() {
    var set = {};
    Store.checkins().forEach(function (k) { set[k] = 1; });
    var done = set[Store.todayKeyBJ()] === 1;
    var streak = Store.checkinStreak();
    var pad2 = function (n) { return n < 10 ? '0' + n : '' + n; };
    var bj = new Date(Date.now() + (480 + new Date().getTimezoneOffset()) * 60000);
    var dots = '';
    for (var i = 6; i >= 0; i--) {
      var dd = new Date(bj.getTime());
      dd.setDate(dd.getDate() - i);
      var key = dd.getFullYear() + '-' + pad2(dd.getMonth() + 1) + '-' + pad2(dd.getDate());
      dots += '<span class="ck-dot' + (set[key] ? ' on' : '') + '"></span>';
    }
    return '<div class="checkin-card"><div class="ck-left">' +
      '<div class="ck-streak"><b>' + streak + '</b><span>天连续打卡</span></div>' +
      '<div class="ck-dots">' + dots + '</div></div>' +
      (done ? '<div class="ck-done">' + icon('check', 15) + '今日已打卡</div>' :
        '<button class="btn btn-primary" data-action="checkin">' + icon('check', 15) + '今日打卡</button>') +
      '</div>';
  }

  function renderToday() {
    var now = nowDate();
    var w = currentWeek();
    var todayCourses = Store.activeCoursesOfDay(nowWeekday(), now);
    var lead = Number(Store.settings().leadMinutes) || 20;
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var exam = nearestExam();
    var due = Store.dueReviews();
    var pending = Store.pendingTasks();
    var notes = Store.get().notes;
    var n = nextClass(now);

    var timeline = todayCourses.map(function (c) {
      var s = Store.parseTime(c.start);
      var e = Store.parseTime(c.end);
      var tag = '待上课', cls = '';
      if (nowMin > e) { tag = '已结束'; cls = 'done'; }
      else if (nowMin >= s && nowMin <= e) { tag = '上课中'; cls = 'now'; }
      else if (s - nowMin <= (Number(c.leadMinutes) || lead)) { tag = '即将上课'; cls = 'soon'; }
      return '' +
        '<div class="tl-item' + (cls === 'now' ? ' is-now' : '') + '" data-action="open-course" data-id="' + esc(c.id) + '">' +
        '<div class="tl-time"><div class="s">' + esc(c.start) + '</div><div class="e">' + esc(c.end) + '</div></div>' +
        '<div class="tl-bar" style="background:' + esc(c.color) + '"></div>' +
        '<div class="tl-body"><div class="name">' + esc(c.name) + '</div>' +
        '<div class="meta"><span>' + icon('pin', 11) + esc(c.location) + '</span><span>' + icon('user', 11) + esc(c.teacher || '待定') + '</span></div></div>' +
        '<span class="tl-tag ' + cls + '">' + tag + '</span>' +
        '</div>';
    }).join('');

    var pushCards = '';
    if (due.length) {
      var dueRows = due.slice(0, 2).map(function (x) {
        return '<div class="due-row"><span class="dot"></span><span class="due-name">' + esc(x.courseName) + '</span><span class="due-time">' + esc(reviewState(x.courseId).text) + '</span></div>';
      }).join('');
      pushCards += '' +
        '<div class="push-card">' +
        '<div class="push-icon warn">' + icon('refresh', 18) + '</div>' +
        '<div class="push-body"><div class="kicker">间隔复习 · REVIEW</div>' +
        '<h4>' + due.length + ' 门课到了复习节点</h4>' + dueRows +
        '<div class="push-actions"><button class="mini-btn" data-action="start-review" data-course-id="' + esc(due[0].courseId) + '">开始复习' + icon('chevron', 12) + '</button>' +
        '<button class="mini-btn quiet" data-action="goto-study-notes">查看复习状态</button></div></div></div>';
    }

    if (pending.length) {
      pushCards += '' +
        '<div class="push-card">' +
        '<div class="push-icon warn">' + icon('list', 18) + '</div>' +
        '<div class="push-body"><div class="kicker">作业 DDL · TODO</div>' +
        '<h4>' + pending.length + ' 项作业待完成</h4>' +
        '<p>' + esc(pending[0].title) + (pending[0].dueDate ? '（' + fmtDateCN(pending[0].dueDate) + ' 截止）' : '') + '</p>' +
        '<div class="push-actions"><button class="mini-btn" data-action="goto-schedule">查看全部待办' + icon('chevron', 12) + '</button></div></div></div>';
    }

    if (notes.length) {
      var note = notes[0];
      pushCards += '' +
        '<div class="push-card">' +
        '<div class="push-icon">' + icon('note', 18) + '</div>' +
        '<div class="push-body"><div class="kicker">课后重温 · REVIEW</div>' +
        '<h4>《' + esc(note.courseName) + '》上次课笔记已整理</h4>' +
        '<p>' + esc(note.summary || note.text || '') + '</p>' +
        '<div class="push-actions"><button class="mini-btn" data-action="open-note" data-id="' + esc(note.id) + '">打开重温卡' + icon('chevron', 12) + '</button></div></div></div>';
    }

    if (n) {
      var gid = n.group.id;
      var prev = Store.notesOfCourse(gid, n.group.name);
      if (prev.length) {
        pushCards += '' +
          '<div class="push-card">' +
          '<div class="push-icon warn">' + icon('book', 18) + '</div>' +
          '<div class="push-body"><div class="kicker">课前复习 · PREPARE</div>' +
          '<h4>' + esc(n.dayLabel + ' ' + n.course.start) + '《' + esc(n.group.name) + '》</h4>' +
          '<p>上次课重点 + 3 道挖空小测，4 分钟把记忆接回来。</p>' +
          '<div class="push-actions"><button class="mini-btn" data-action="start-review" data-course-id="' + esc(gid) + '">开始 4 分钟复习' + icon('chevron', 12) + '</button></div></div></div>';
      }
    }

    if (exam) {
      pushCards += '' +
        '<div class="push-card">' +
        '<div class="push-icon neutral">' + icon('exam', 18) + '</div>' +
        '<div class="push-body"><div class="kicker">期末总结 · FINAL</div>' +
        '<h4>' + esc(exam.exam.course) + ' 距考试 ' + exam.days + ' 天</h4>' +
        '<p>' + esc(fmtDateCN(exam.exam.date) + ' ' + exam.exam.time + ' · ' + exam.exam.location) + '。可一键汇总重点与可勾选的复习清单。</p>' +
        '<div class="push-actions"><button class="mini-btn" data-action="go-summary" data-course-name="' + esc(exam.exam.course) + '">生成期末总结' + icon('chevron', 12) + '</button></div></div></div>';
    }

    var todoRows = pending.slice(0, 5).map(function (t) {
      var overdue = t.dueDate && t.dueDate < todayISO(now);
      return '<div class="todo-item' + (overdue ? ' overdue' : '') + '">' +
        '<button class="todo-check" data-action="toggle-task" data-id="' + esc(t.id) + '" aria-label="完成">' + icon('check', 12) + '</button>' +
        '<div class="todo-body"><div class="todo-title">' + esc(t.title) + '</div>' +
        '<div class="todo-meta">' + esc(t.courseName) + (t.dueDate ? ' · ' + fmtDateCN(t.dueDate) + (overdue ? ' · 已逾期' : '') : '') + '</div></div>' +
        '<button class="todo-del" data-action="delete-task" data-id="' + esc(t.id) + '" aria-label="删除">' + icon('close', 13) + '</button>' +
        '</div>';
    }).join('');

    return '' +
      demoBanner() +
      heroBlock() +
      sec('每日打卡', '<span class="link" data-action="checkin-stats">坚持记录 ›</span>') + checkinBlock() +
      '<div class="quick-grid">' +
      '<div class="stat-card"><div class="label">第 ' + w + ' 教学周 · 今日课程</div><div class="value">' + todayCourses.length + '<small>节</small></div><div class="sub">' + (todayCourses.length ? todayCourses[0].start + ' 第一节' : '今天休息') + '</div></div>' +
      '<div class="stat-card"><div class="label">最近考试</div><div class="value">' + (exam ? exam.days : '—') + '<small>' + (exam ? '天' : '') + '</small></div><div class="sub">' + (due.length ? ('待复习 ' + due.length + ' 门') : '复习节奏正常') + '</div></div>' +
      '</div>' +
      (todoRows ? '<div class="section-head"><h3>作业待办 · ' + pending.length + ' 项</h3><span class="link" data-action="add-task">' + icon('plus', 13) + '添加作业</span></div>' + '<div class="todo-list">' + todoRows + '</div>' : '') +
      sec('智能推送', '按课表与复习间隔生成') +
      (pushCards || emptyState('spark', '还没有可推送的内容', '先去「学习 · 课堂」听一节课，自律我最棒会自动生成重温卡。')) +
      sec('今日节奏', '<span id="todayNow">' + Alarm.timeStr(now) + ' · 周' + weekdayName(nowWeekday()) + '</span>') +
      (timeline || emptyState('calendar', '今天没有课', '可能是课程周次已结束，或今天本来没有安排。')) +
      '<div class="tip" style="margin-top:14px">' + icon('info', 13) + '<span>提醒会按每门课的周次与提前量计算；关闭页面后请使用「系统日历」导出，才能由手机系统保证响铃。</span></div>';
  }

  function timetableBar() {
    var list = Store.timetables();
    var activeId = Store.activeTimetableId();
    var active = Store.activeTimetable();
    var count = Store.activeCourses().length;
    var tabs = list.map(function (t) {
      return '<button class="tt-tab' + (t.id === activeId ? ' is-on' : '') + '" data-action="switch-timetable" data-id="' + esc(t.id) + '">' + esc(t.name) + '</button>';
    }).join('');
    return '' +
      '<div class="tt-bar"><div class="tt-list">' + tabs +
      '<button class="tt-add" data-action="new-timetable">' + icon('plus', 13) + '新建课表</button></div></div>' +
      '<div class="tt-manage"><span class="tt-cur">当前：<b>' + esc(active ? active.name : '我的课表') + '</b> · ' + count + ' 门课程</span>' +
      '<div class="tt-btns">' +
      '<button class="mini-btn quiet" data-action="rename-timetable">重命名</button>' +
      '<button class="mini-btn quiet danger" data-action="clear-timetable">一键清空</button>' +
      (list.length > 1 ? '<button class="mini-btn quiet danger" data-action="delete-timetable">删除课表</button>' : '') +
      '</div></div>';
  }

  var LECTURE_MAP = [
    { keys: ['高等数学', '高数', '微积分'], recs: [{ blogger: '宋浩老师', u: 1 }, { blogger: '框框老师', u: 1 }] },
    { keys: ['线性代数', '线代'], recs: [{ blogger: '宋浩老师', u: 1 }] },
    { keys: ['概率论', '数理统计'], recs: [{ blogger: '宋浩老师', u: 1 }] },
    { keys: ['数学分析'], recs: [{ blogger: '宋浩老师', u: 1 }] },
    { keys: ['复变函数', '复分析'], recs: [{ blogger: '复变函数系统课', kw: '复变函数 系统课' }] },
    { keys: ['实变函数'], recs: [{ blogger: '实变函数系统课', kw: '实变函数 系统课' }] },
    { keys: ['常微分方程', '微分方程'], recs: [{ blogger: '微分方程系统课', kw: '常微分方程 系统课' }] },
    { keys: ['偏微分方程'], recs: [{ blogger: '偏微分方程系统课', kw: '偏微分方程 系统课' }] },
    { keys: ['数值分析', '计算方法'], recs: [{ blogger: '数值分析系统课', kw: '数值分析 系统课' }] },
    { keys: ['离散数学'], recs: [{ blogger: '离散数学系统课', kw: '离散数学 系统课' }] },
    { keys: ['运筹学'], recs: [{ blogger: '运筹学系统课', kw: '运筹学 系统课' }] },
    { keys: ['拓扑学'], recs: [{ blogger: '拓扑学系统课', kw: '拓扑学 系统课' }] },
    { keys: ['泛函分析'], recs: [{ blogger: '泛函分析系统课', kw: '泛函分析 系统课' }] },
    { keys: ['大学物理', '大物', '普通物理'], recs: [{ blogger: '大学物理系统课', kw: '大学物理 系统课' }] },
    { keys: ['理论力学'], recs: [{ blogger: '理论力学系统课', kw: '理论力学 系统课' }] },
    { keys: ['电动力学'], recs: [{ blogger: '电动力学系统课', kw: '电动力学 系统课' }] },
    { keys: ['量子力学'], recs: [{ blogger: '量子力学系统课', kw: '量子力学 系统课' }] },
    { keys: ['统计物理', '热力学'], recs: [{ blogger: '热力学统计物理', kw: '热力学与统计物理 系统课' }] },
    { keys: ['固体物理'], recs: [{ blogger: '固体物理系统课', kw: '固体物理 系统课' }] },
    { keys: ['无机化学'], recs: [{ blogger: '无机化学系统课', kw: '无机化学 系统课' }] },
    { keys: ['有机化学'], recs: [{ blogger: '有机化学系统课', kw: '有机化学 系统课' }] },
    { keys: ['分析化学'], recs: [{ blogger: '分析化学系统课', kw: '分析化学 系统课' }] },
    { keys: ['物理化学'], recs: [{ blogger: '物理化学系统课', kw: '物理化学 系统课' }] },
    { keys: ['高分子'], recs: [{ blogger: '高分子系统课', kw: '高分子化学 系统课' }] },
    { keys: ['生物化学'], recs: [{ blogger: '生物化学系统课', kw: '生物化学 系统课' }] },
    { keys: ['细胞生物学'], recs: [{ blogger: '细胞生物学系统课', kw: '细胞生物学 系统课' }] },
    { keys: ['遗传学'], recs: [{ blogger: '遗传学系统课', kw: '遗传学 系统课' }] },
    { keys: ['微生物学'], recs: [{ blogger: '微生物学系统课', kw: '微生物学 系统课' }] },
    { keys: ['分子生物学'], recs: [{ blogger: '分子生物学系统课', kw: '分子生物学 系统课' }] },
    { keys: ['生理学'], recs: [{ blogger: '生理学系统课', kw: '生理学 系统课' }] },
    { keys: ['生态学'], recs: [{ blogger: '生态学系统课', kw: '生态学 系统课' }] },
    { keys: ['普通生物学', '生物学'], recs: [{ blogger: '普通生物学系统课', kw: '普通生物学 系统课' }] },
    { keys: ['c语言', 'c 语言', '程序设计基础', '程序设计'], recs: [{ blogger: '翁恺', u: 1 }, { blogger: '小甲鱼', u: 1 }] },
    { keys: ['c++', 'c＋＋'], recs: [{ blogger: '黑马程序员', u: 1 }] },
    { keys: ['java'], recs: [{ blogger: '黑马程序员', u: 1 }, { blogger: '尚硅谷', u: 1 }] },
    { keys: ['python'], recs: [{ blogger: '黑马程序员', u: 1 }, { blogger: '小甲鱼', u: 1 }] },
    { keys: ['数据结构'], recs: [{ blogger: '王道', u: 1 }, { blogger: '郝斌', u: 1 }] },
    { keys: ['算法'], recs: [{ blogger: '王道', u: 1 }, { blogger: '算法系统课', kw: '算法 数据结构 系统课' }] },
    { keys: ['计算机组成', '计组', '组成原理'], recs: [{ blogger: '王道', u: 1 }] },
    { keys: ['操作系统'], recs: [{ blogger: '王道', u: 1 }] },
    { keys: ['计算机网络', '计网'], recs: [{ blogger: '王道', u: 1 }, { blogger: '湖科大教书匠', u: 1 }] },
    { keys: ['数据库'], recs: [{ blogger: '尚硅谷', u: 1 }, { blogger: '黑马程序员', u: 1 }] },
    { keys: ['编译原理'], recs: [{ blogger: '编译原理系统课', kw: '编译原理 系统课' }] },
    { keys: ['软件工程'], recs: [{ blogger: '软件工程系统课', kw: '软件工程 系统课' }] },
    { keys: ['人工智能'], recs: [{ blogger: '人工智能系统课', kw: '人工智能 系统课' }] },
    { keys: ['机器学习'], recs: [{ blogger: '机器学习系统课', kw: '机器学习 系统课' }] },
    { keys: ['深度学习'], recs: [{ blogger: '深度学习系统课', kw: '深度学习 系统课' }] },
    { keys: ['网络安全', '信息安全'], recs: [{ blogger: '网络安全系统课', kw: '网络安全 系统课' }] },
    { keys: ['前端', 'web', '网页', 'html', 'css', 'javascript'], recs: [{ blogger: '黑马程序员', u: 1 }, { blogger: '尚硅谷', u: 1 }] },
    { keys: ['电路', '电工'], recs: [{ blogger: '电路系统课', kw: '电路 系统课' }] },
    { keys: ['模拟电子', '模电'], recs: [{ blogger: '模拟电子技术', kw: '模拟电子技术 系统课' }] },
    { keys: ['数字电子', '数电'], recs: [{ blogger: '数字电子技术', kw: '数字电子技术 系统课' }] },
    { keys: ['信号与系统'], recs: [{ blogger: '信号与系统', kw: '信号与系统 系统课' }] },
    { keys: ['数字信号处理', 'dsp'], recs: [{ blogger: '数字信号处理', kw: '数字信号处理 系统课' }] },
    { keys: ['通信原理'], recs: [{ blogger: '通信原理', kw: '通信原理 系统课' }] },
    { keys: ['电磁场'], recs: [{ blogger: '电磁场与电磁波', kw: '电磁场与电磁波 系统课' }] },
    { keys: ['电机学', '电机'], recs: [{ blogger: '电机学系统课', kw: '电机学 系统课' }] },
    { keys: ['电力系统'], recs: [{ blogger: '电力系统分析', kw: '电力系统分析 系统课' }] },
    { keys: ['自动控制', '控制理论'], recs: [{ blogger: '自动控制原理', kw: '自动控制原理 系统课' }] },
    { keys: ['单片机'], recs: [{ blogger: '单片机系统课', kw: '单片机 系统课' }] },
    { keys: ['嵌入式'], recs: [{ blogger: '嵌入式系统课', kw: '嵌入式 系统课' }] },
    { keys: ['工程制图', '机械制图'], recs: [{ blogger: '工程制图系统课', kw: '工程制图 系统课' }] },
    { keys: ['机械原理'], recs: [{ blogger: '机械原理系统课', kw: '机械原理 系统课' }] },
    { keys: ['机械设计'], recs: [{ blogger: '机械设计系统课', kw: '机械设计 系统课' }] },
    { keys: ['材料力学'], recs: [{ blogger: '材料力学系统课', kw: '材料力学 系统课' }] },
    { keys: ['流体力学'], recs: [{ blogger: '流体力学系统课', kw: '流体力学 系统课' }] },
    { keys: ['液压'], recs: [{ blogger: '液压传动系统课', kw: '液压传动 系统课' }] },
    { keys: ['机械制造'], recs: [{ blogger: '机械制造系统课', kw: '机械制造技术 系统课' }] },
    { keys: ['结构力学'], recs: [{ blogger: '结构力学系统课', kw: '结构力学 系统课' }] },
    { keys: ['土力学'], recs: [{ blogger: '土力学系统课', kw: '土力学 系统课' }] },
    { keys: ['混凝土'], recs: [{ blogger: '混凝土结构', kw: '混凝土结构 系统课' }] },
    { keys: ['钢结构'], recs: [{ blogger: '钢结构系统课', kw: '钢结构 系统课' }] },
    { keys: ['建筑设计', '建筑史'], recs: [{ blogger: '建筑系统课', kw: '建筑设计 系统课' }] },
    { keys: ['工程测量'], recs: [{ blogger: '工程测量系统课', kw: '工程测量 系统课' }] },
    { keys: ['微观经济'], recs: [{ blogger: '微观经济学', kw: '微观经济学 系统课' }] },
    { keys: ['宏观经济'], recs: [{ blogger: '宏观经济学', kw: '宏观经济学 系统课' }] },
    { keys: ['会计学', '会计'], recs: [{ blogger: '会计学系统课', kw: '会计学 系统课' }] },
    { keys: ['财务管理'], recs: [{ blogger: '财务管理', kw: '财务管理 系统课' }] },
    { keys: ['管理学'], recs: [{ blogger: '管理学系统课', kw: '管理学 系统课' }] },
    { keys: ['市场营销'], recs: [{ blogger: '市场营销', kw: '市场营销 系统课' }] },
    { keys: ['金融学', '货币银行'], recs: [{ blogger: '金融学系统课', kw: '金融学 系统课' }] },
    { keys: ['统计学'], recs: [{ blogger: '统计学系统课', kw: '统计学 系统课' }] },
    { keys: ['计量经济'], recs: [{ blogger: '计量经济学', kw: '计量经济学 系统课' }] },
    { keys: ['国际贸易'], recs: [{ blogger: '国际贸易', kw: '国际贸易 系统课' }] },
    { keys: ['审计学'], recs: [{ blogger: '审计学系统课', kw: '审计学 系统课' }] },
    { keys: ['税法'], recs: [{ blogger: '税法系统课', kw: '税法 系统课' }] },
    { keys: ['民法'], recs: [{ blogger: '民法系统课', kw: '民法 系统课' }] },
    { keys: ['刑法'], recs: [{ blogger: '刑法系统课', kw: '刑法 系统课' }] },
    { keys: ['宪法'], recs: [{ blogger: '宪法学系统课', kw: '宪法学 系统课' }] },
    { keys: ['法理学'], recs: [{ blogger: '法理学系统课', kw: '法理学 系统课' }] },
    { keys: ['行政法'], recs: [{ blogger: '行政法系统课', kw: '行政法 系统课' }] },
    { keys: ['诉讼法'], recs: [{ blogger: '诉讼法系统课', kw: '民事诉讼法 系统课' }] },
    { keys: ['国际法'], recs: [{ blogger: '国际法系统课', kw: '国际法 系统课' }] },
    { keys: ['知识产权'], recs: [{ blogger: '知识产权法', kw: '知识产权法 系统课' }] },
    { keys: ['解剖学', '系统解剖'], recs: [{ blogger: '系统解剖学', kw: '系统解剖学 系统课' }] },
    { keys: ['病理学'], recs: [{ blogger: '病理学系统课', kw: '病理学 系统课' }] },
    { keys: ['药理学'], recs: [{ blogger: '药理学系统课', kw: '药理学 系统课' }] },
    { keys: ['诊断学'], recs: [{ blogger: '诊断学系统课', kw: '诊断学 系统课' }] },
    { keys: ['内科学'], recs: [{ blogger: '内科学系统课', kw: '内科学 系统课' }] },
    { keys: ['外科学'], recs: [{ blogger: '外科学系统课', kw: '外科学 系统课' }] },
    { keys: ['组织胚胎', '组胚'], recs: [{ blogger: '组织胚胎学', kw: '组织胚胎学 系统课' }] },
    { keys: ['免疫学'], recs: [{ blogger: '免疫学系统课', kw: '免疫学 系统课' }] },
    { keys: ['大学语文'], recs: [{ blogger: '大学语文', kw: '大学语文 系统课' }] },
    { keys: ['心理学'], recs: [{ blogger: '心理学系统课', kw: '心理学 系统课' }] },
    { keys: ['社会学'], recs: [{ blogger: '社会学系统课', kw: '社会学 系统课' }] },
    { keys: ['教育学'], recs: [{ blogger: '教育学系统课', kw: '教育学 系统课' }] },
    { keys: ['哲学'], recs: [{ blogger: '哲学系统课', kw: '哲学 系统课' }] },
    { keys: ['逻辑学'], recs: [{ blogger: '逻辑学系统课', kw: '逻辑学 系统课' }] },
    { keys: ['伦理学'], recs: [{ blogger: '伦理学系统课', kw: '伦理学 系统课' }] },
    { keys: ['美学'], recs: [{ blogger: '美学系统课', kw: '美学 系统课' }] },
    { keys: ['新闻', '传播'], recs: [{ blogger: '新闻传播系统课', kw: '新闻传播学 系统课' }] },
    { keys: ['历史'], recs: [{ blogger: '历史系统课', kw: '中国近现代史 系统课' }] },
    { keys: ['马克思主义', '马原', '毛概', '毛泽东思想', '思想道德', '史纲', '近现代史', '形势与政策', '大学政治', '政治'], recs: [{ blogger: '徐涛', u: 1 }, { blogger: '腿姐', u: 1 }] },
    { keys: ['军事理论'], recs: [{ blogger: '军事理论', kw: '军事理论 系统课' }] },
    { keys: ['职业规划', '创新创业'], recs: [{ blogger: '职业规划', kw: '大学生职业规划 系统课' }] },
    { keys: ['素描', '色彩'], recs: [{ blogger: '素描基础', kw: '素描基础 教程' }] },
    { keys: ['平面构成', '设计基础'], recs: [{ blogger: '设计基础', kw: '设计基础 平面构成' }] },
    { keys: ['音乐'], recs: [{ blogger: '音乐鉴赏', kw: '音乐鉴赏 系统课' }] },
    { keys: ['美术史'], recs: [{ blogger: '中外美术史', kw: '中外美术史 系统课' }] },
    { keys: ['摄影'], recs: [{ blogger: '摄影教程', kw: '摄影 教程' }] },
    { keys: ['影视'], recs: [{ blogger: '影视鉴赏', kw: '影视鉴赏 系统课' }] },
    { keys: ['日语'], recs: [{ blogger: '日语入门', kw: '日语 入门 系统课' }] },
    { keys: ['法语'], recs: [{ blogger: '法语入门', kw: '法语 入门 系统课' }] },
    { keys: ['大学英语', '专业英语', '综合英语', '英语'], recs: [{ blogger: '大学英语系统课', kw: '大学英语 系统课' }] },
    { keys: ['体育', '运动解剖'], recs: [{ blogger: '大学体育', kw: '大学体育 教程' }] },
    { keys: ['大学化学', '无机化学', '有机化学', '分析化学', '物理化学', '化学'], recs: [{ blogger: '大学化学系统课', kw: '大学化学 系统课' }] },
    { keys: ['数据结构'], recs: [{ blogger: '数据结构系统课', kw: '数据结构 系统课' }] }
  ];

  function lectureRecsFor(courseName) {
    var name = String(courseName || '').toLowerCase();
    var recs = null;
    for (var i = 0; i < LECTURE_MAP.length; i++) {
      var m = LECTURE_MAP[i];
      for (var j = 0; j < m.keys.length; j++) {
        if (name.indexOf(m.keys[j].toLowerCase()) >= 0) { recs = m.recs; break; }
      }
      if (recs) break;
    }
    if (!recs || !recs.length) recs = [{ blogger: 'B站搜索「' + courseName + '」', kw: courseName + ' 大学 教程' }];
    return recs.map(function (r) {
      var url;
      if (r.u) url = 'https://search.bilibili.com/upuser?keyword=' + encodeURIComponent(r.blogger);
      else url = 'https://search.bilibili.com/all?keyword=' + encodeURIComponent(r.kw || (r.blogger + ' ' + courseName));
      return { blogger: r.blogger, url: url };
    });
  }

  function lectureBlockHTML() {
    var all = (Store.activeCourses ? Store.activeCourses() : []) || [];
    var seen = {}; var rows = [];
    all.forEach(function (c) {
      var name = c && c.name ? c.name : '';
      if (!name || seen[name]) return;
      seen[name] = 1;
      var rs = lectureRecsFor(name);
      var links = rs.map(function (r) {
        return '<a class="lecture-link" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.blogger) + '</a>' +
          '<button class="lecture-copy" data-action="copy-link" data-url="' + esc(r.url) + '">复制</button>';
      }).join('');
      rows.push('<div class="lecture-row"><div class="lecture-name">' + esc(name) + '</div><div class="lecture-links">' + links + '</div></div>');
    });
    if (!rows.length) return '';
    var rowsH = rows.map(function (r, i) {
      return i < 2 ? r : r.replace('class="lecture-row"', 'class="lecture-row lecture-extra" style="display:none"');
    });
    var more = rows.length > 2 ? '<button class="lecture-more-btn" data-action="toggle-lecture" id="lectureMoreBtn">展开全部 ' + rows.length + ' 门</button>' : '';
    return '<div class="section-head lecture-toggle" data-action="toggle-lecture"><h3>课程讲解博主</h3>' +
      '<span class="muted-text" id="lectureToggleTip">共 ' + rows.length + ' 门' + (rows.length > 2 ? ' · 点击展开' : '') + '</span></div>' +
      '<div id="lecturePanel" class="lecture-list">' + rowsH.join('') + more +
      '<div class="lecture-hint">点链接去 B 站找博主；手机 App 若点击无反应，可点「复制」把链接粘贴到浏览器打开。</div></div>';
  }

  var afterClassShown = {};
  function loadAfterClassShown() {
    try { var raw = localStorage.getItem('zl_afterClass'); if (raw) afterClassShown = JSON.parse(raw) || {}; } catch (e) { afterClassShown = {}; }
    var today = todayISO(nowDate());
    Object.keys(afterClassShown).forEach(function (k) { if (k !== today) delete afterClassShown[k]; });
  }
  function saveAfterClassShown() { try { localStorage.setItem('zl_afterClass', JSON.stringify(afterClassShown)); } catch (e) {} }

  function showAfterClassRec(c) {
    var rs = lectureRecsFor(c.name);
    var links = rs.map(function (r) {
      return '<div class="after-link-row"><a class="btn btn-secondary" style="flex:1" href="' + esc(r.url) + '" target="_blank" rel="noopener">去看 · ' + esc(r.blogger) + '</a>' +
        '<button class="after-copy" data-action="copy-link" data-url="' + esc(r.url) + '">复制</button></div>';
    }).join('');
    openSheet('下课啦 · 去看讲解',
      '<div class="after-hero"><div class="kicker">AFTER CLASS</div><h3>' + esc(c.name) + '</h3>' +
      '<p>这节课刚下课，去 B 站跟着博主再巩固一下：</p></div>' + links +
      '<div class="lecture-hint">手机 App 若点击无反应，可点「复制」后粘贴到浏览器打开。</div>' +
      '<button class="btn btn-quiet btn-block" style="margin-top:12px" data-action="close-sheet">知道了</button>');
  }

  function checkAfterClass() {
    try {
      var sheet = document.getElementById('sheet');
      if (sheet && sheet.classList.contains('open')) return;
      var now = nowDate();
      var today = todayISO(now);
      var nowMin = now.getHours() * 60 + now.getMinutes();
      var list = Store.activeCoursesOfDay(nowWeekday(), now) || [];
      var shown = afterClassShown[today] || {};
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        var endMin = Store.parseTime(c.end);
        if (!endMin || nowMin < endMin) continue;
        if (nowMin - endMin > 30) continue;
        if (shown[c.id]) continue;
        shown[c.id] = 1; afterClassShown[today] = shown; saveAfterClassShown();
        showAfterClassRec(c);
        break;
      }
    } catch (e) {}
  }

  function renderSchedule() {
    var nowWd = nowWeekday();
    var curW = currentWeek();
    var maxW = Store.totalWeeks();
    var days = '';
    for (var d = 1; d <= 7; d++) {
      var cls = 'day-pill';
      if (d === nowWd && selectedWeek === curW) cls += ' is-today';
      if (d === selectedDay) cls += ' is-active';
      days += '<button class="' + cls + '" data-action="select-day" data-day="' + d + '"><div class="d">周' + weekdayName(d) + '</div><div class="n">' + d + '</div></button>';
    }

    var courses = coursesForWeekDay(selectedWeek, selectedDay);
    var list = courses.map(function (c) {
      var g = groupOf(c);
      var notes = Store.notesOfCourse(g.id, g.name).length;
      var conflicts = Store.courseConflicts(c);
      var weekTag = '第' + (c.weekStart || 1) + '-' + (c.weekEnd || maxW) + '周' + (c.parity === 'odd' ? ' · 单周' : c.parity === 'even' ? ' · 双周' : '');
      return '' +
        '<div class="class-card" data-action="open-course" data-id="' + esc(c.id) + '">' +
        '<div class="accent-line" style="background:' + esc(c.color) + '"></div>' +
        '<div class="c-main"><div class="c-name">' + esc(c.name) +
        (conflicts.length ? '<span class="tag warn-tag">冲突</span>' : '') +
        (notes ? '<span class="tag">' + notes + ' 篇笔记</span>' : '') + '</div>' +
        '<div class="c-meta"><span>' + icon('pin', 11) + esc(c.location) + '</span><span>' + icon('user', 11) + esc(c.teacher || '待定') + '</span></div>' +
        '<div class="c-meta"><span>' + icon('calendar', 11) + esc(weekTag) + '</span><span>' + icon('bell', 11) + '提前 ' + (Number(c.leadMinutes) || Number(Store.settings().leadMinutes)) + ' 分钟</span></div>' +
        '<div class="c-actions"><button class="mini-btn" data-action="goto-listen" data-course-id="' + esc(g.id) + '">' + icon('mic', 12) + '课堂听取</button>' +
        '<button class="mini-btn quiet" data-action="open-course" data-id="' + esc(c.id) + '">课程详情</button></div></div>' +
        '<div class="c-time"><div class="s">' + esc(c.start) + '</div><div class="e">' + esc(c.end) + '</div></div>' +
        '</div>';
    }).join('');

    var exams = Store.examsSorted();
    var examRows = exams.map(function (e) {
      var daysLeft = Math.ceil((Store.parseDate(e.date) - new Date(nowDate().getFullYear(), nowDate().getMonth(), nowDate().getDate())) / 86400000);
      var dt = Store.parseDate(e.date);
      return '' +
        '<div class="exam-row" data-action="open-exam" data-id="' + esc(e.id) + '">' +
        '<div class="exam-date"><div class="m">' + (dt.getMonth() + 1) + '月</div><div class="d">' + dt.getDate() + '</div></div>' +
        '<div class="exam-body"><div class="e-course">' + esc(e.course) + '</div><div class="e-meta">' + esc(e.time + ' · ' + e.location + ' · ' + e.type) + '</div></div>' +
        '<span class="exam-left">' + (daysLeft < 0 ? '已结束' : daysLeft === 0 ? '今天' : daysLeft + ' 天') + '</span>' +
        '</div>';
    }).join('');

    var todos = Store.pendingTasks();
    var todoRows = todos.map(function (t) {
      var overdue = t.dueDate && t.dueDate < todayISO(nowDate());
      return '<div class="todo-item' + (overdue ? ' overdue' : '') + '">' +
        '<button class="todo-check" data-action="toggle-task" data-id="' + esc(t.id) + '">' + icon('check', 12) + '</button>' +
        '<div class="todo-body"><div class="todo-title">' + esc(t.title) + '</div><div class="todo-meta">' + esc(t.courseName) + (t.dueDate ? ' · ' + fmtDateCN(t.dueDate) + (overdue ? ' · 已逾期' : '') : '') + '</div></div>' +
        '<button class="todo-del" data-action="delete-task" data-id="' + esc(t.id) + '">' + icon('close', 13) + '</button></div>';
    }).join('');

    return '' +
      timetableBar() +
      '<div class="week-nav">' +
      '<button class="week-btn" data-action="week-prev" aria-label="上一周">' + icon('chevron', 15) + '</button>' +
      '<div class="week-current"><b>第 ' + selectedWeek + ' 周</b><span>' + (selectedWeek % 2 === 1 ? '单周' : '双周') + ' · 共 ' + maxW + ' 周</span></div>' +
      '<button class="week-btn next" data-action="week-next" aria-label="下一周">' + icon('chevron', 15) + '</button>' +
      (selectedWeek !== curW ? '<button class="week-today" data-action="week-current">回到本周</button>' : '') +
      '</div>' +
      '<div class="week-strip">' + days + '</div>' +
      '<div class="section-head" style="margin-top:4px"><h3>周' + weekdayName(selectedDay) + '课程</h3><span class="link" data-action="open-add-course">' + icon('plus', 13) + '添加</span></div>' +
      (list || emptyState('calendar', '这一天没有课', '可能是该课程本周未开课，或点击右上角添加一门课程。')) +
      lectureBlockHTML() +
      '<div class="import-box" style="margin-top:14px">' +
      '<h4>批量导入整周课表</h4>' +
      '<p>支持粘贴文本、导入 TXT / CSV / ICS 文件，或上传课表照片识别；导入前先预览新增、重复与冲突。</p>' +
      '<div class="row"><button class="btn btn-secondary btn-block" data-action="open-import">' + icon('upload', 15) + '文件 / 照片导入</button></div>' +
      '</div>' +
      '<div class="section-head"><h3>作业待办 · ' + todos.length + ' 项</h3><span class="link" data-action="add-task">' + icon('plus', 13) + '添加作业</span></div>' +
      (todoRows ? '<div class="todo-list">' + todoRows + '</div>' : emptyState('list', '作业都完成了', '课堂笔记里识别到的作业会自动变成待办，也可以点右上角手动添加。')) +
      '<div class="section-head"><h3>考试安排</h3><span class="link" data-action="open-add-exam">' + icon('plus', 13) + '添加考试</span></div>' +
      (examRows || emptyState('exam', '还没有考试安排', '添加考试后，期末总结与倒计时复习清单会自动排期。'));
  }

  function lectureChars() {
    try {
      if (simulating) return simText.length;
      if (Speech.isRecording()) {
        var c = Speech.current() || {};
        return ((c.final || '') + (c.interim || '')).length;
      }
    } catch (e) {}
    return 0;
  }

  function lectureLiveText(g, rec) {
    var notes = Store.get().notes;
    var last = notes.length ? notes[notes.length - 1] : null;
    return (rec ? '● 正在记录' : '○ 未开始') + ' · ' + (g ? g.name : '未选课程') +
      ' · 已转写 ' + lectureChars() + ' 字 · 本机笔记 ' + notes.length + ' 条' +
      (last ? '（最近：' + (last.courseName || '未归档') + ' ' + (last.date || '') + '）' : '');
  }

  function lectureStageHTML() {
    var isClass = studyScene === '上课';
    var groups = isClass ? courseGroups() : [sceneGroups['scene-' + studyScene]];
    if (isClass) {
      if (!listenCourseId && groups.length) listenCourseId = groups[0].id;
    } else {
      listenCourseId = 'scene-' + studyScene;
    }
    var g = groupById(listenCourseId) || groups[0] || null;
    var sceneChips = ['上课', '开会', '班会', '团会', '其他'].map(function (x) {
      return '<button class="chip' + (studyScene === x ? ' is-on' : '') + '" data-action="set-scene" data-value="' + esc(x) + '">' + esc(x) + '</button>';
    }).join('');
    var options = isClass ? groups.map(function (x) {
      return '<button class="cs-item' + (x.id === listenCourseId ? ' is-on' : '') + '" data-action="select-course" data-course-id="' + esc(x.id) + '">' + esc(x.name) + '</button>';
    }).join('') : '';
    var rec = Speech.isRecording() || simulating;
    var text = '';
    if (simulating) text = simText;
    else if (Speech.isRecording()) {
      var cur = Speech.current();
      text = esc(cur.final) + (cur.interim ? '<span class="interim">' + esc(cur.interim) + '</span>' : '');
    }
    if (!text) {
      text = isClass
        ? '<span class="placeholder">上课板块用于查看课程与记笔记；如需录音转写，请切到「开会 / 班会 / 团会」。</span>'
        : '<span class="placeholder">点「开始记录」后，' + esc(studyScene) + '的语音会实时转写并生成笔记。<br />没有麦克风权限时，可点「模拟记录」体验。</span>';
    }
    var actions;
    if (isClass) {
      actions = '<button class="btn btn-quiet" data-action="new-manual-note">' + icon('edit', 16) + '手写笔记</button>';
    } else {
      actions = rec
        ? '<button class="btn btn-primary btn-block" data-action="stop-lecture">' + icon('square', 15) + '结束记录并生成笔记</button>'
        : '<button class="btn btn-primary" data-action="start-lecture">' + icon('mic', 16) + '开始记录</button>' +
          '<button class="btn btn-quiet" data-action="simulate-lecture">' + icon('spark', 16) + '模拟记录</button>' +
          '<button class="btn btn-quiet" data-action="new-manual-note">' + icon('edit', 16) + '手写笔记</button>';
    }
    var medias = (Store.media() || []).filter(function (m) { return m.scene === studyScene; });
    var mediaRows = medias.map(function (m) {
      return '<div class="media-row"><div class="media-name">' +
        icon(m.type && m.type.indexOf('video') === 0 ? 'play' : 'note', 15) +
        '<span>' + esc(m.name) + '</span></div><div class="media-actions">' +
        '<button class="mini-btn quiet" data-action="play-media" data-id="' + esc(m.id) + '">播放</button>' +
        '<button class="mini-btn quiet danger" data-action="delete-media" data-id="' + esc(m.id) + '">删除</button></div></div>';
    }).join('');
    var mediaCard = '' +
      '<div class="section-head" style="margin-top:14px"><h3>本板块音视频</h3>' +
      '<span class="link" data-action="pick-media">' + icon('upload', 13) + '上传</span></div>' +
      '<div class="settings-card">' + (mediaRows || '<div class="muted-text" style="padding:6px 0">还没有音视频；可上传手机里的音频/视频，在本机回放。</div>') + '</div>' +
      '<input type="file" id="mediaFile" accept="audio/*,video/*" hidden />';

    return '' +
      '<div class="scene-bar chip-row">' + sceneChips + '</div>' +
      (options ? '<div class="course-select">' + options + '</div>' : '') +
      '<div class="lecture-stage">' +
      '<div class="lecture-head"><div><div class="l-title">' + esc(g ? g.name : (isClass ? '未选择课程' : studyScene)) + '</div>' +
      '<div class="l-sub">' + esc(isClass ? (g ? (g.teacher || '') + ' · 第 ' + currentWeek() + ' 周' : '先在课表中添加课程') : studyScene + ' · ' + todayISO(nowDate())) + '</div></div>' +
      '<div class="rec-timer" id="recTimer">' + (rec ? '<span></span>' : '') + '00:00</div></div>' +
      '<div class="lecture-live" id="lectureLive">' + esc(lectureLiveText(g, rec)) + '</div>' +
      '<div class="wave' + (rec ? '' : ' idle') + '" id="wave">' + (function () { var s = ''; for (var i = 0; i < 26; i++) s += '<i style="height:' + (rec ? (18 + Math.random() * 70) : 8) + '%"></i>'; return s; })() + '</div>' +
      '<div class="transcript" id="transcript">' + text + '</div>' +
      '<div class="lecture-actions">' + actions + '</div>' +
      '</div>' +
      '<div class="tip" style="margin-top:12px">' + icon('shield', 13) + '<span>转写内容与音视频都只写入本机；音视频仅用于回放。</span></div>' +
      mediaCard;
  }

  function noteMatchesCourse(n) {
    if (!noteFilterCourseId) return true;
    var g = groupById(noteFilterCourseId);
    if (!g) return n.courseId === noteFilterCourseId;
    return n.courseId === g.id || n.courseName === g.name;
  }

  function notesListHTML() {
    var q = noteQuery.toLowerCase();
    var list = Store.get().notes.filter(function (n) {
      if (n.semester && n.semester !== Store.activeSemester()) return false;
      if (!noteMatchesCourse(n)) return false;
      if (!q) return true;
      var hay = (n.courseName + ' ' + (n.text || '') + ' ' + ((n.keywords || []).join(' ')) + ' ' + (n.summary || '')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    if (!list.length) {
      return emptyState('note', q ? '没有匹配的笔记' : (noteFilterCourseId ? '这门课还没有笔记' : '还没有课堂笔记'), q ? '换个关键词，或清空搜索。' : '去「课堂」听一节课，或点「手写笔记」。');
    }
    return list.map(function (n) {
      var kws = (n.keywords || []).slice(0, 4).map(function (k) { return '<span class="kw">' + esc(k) + '</span>'; }).join('');
var rs = reviewState(n.courseId);
    var attachBlock = '';
    if (n.attachments && n.attachments.length) {
      attachBlock = '<div class="detail-block"><div class="lbl">附件</div><div class="attach-list">' +
        n.attachments.map(function (a) {
          return '<div class="attach-row"><span>' + esc(a.name) + '</span>' +
            '<button class="mini-btn quiet" data-action="open-attachment" data-id="' + esc(a.id) + '" data-name="' + esc(a.name) + '">打开/下载</button></div>';
        }).join('') + '</div></div>';
    }
      return '' +
        '<div class="note-card" data-action="open-note" data-id="' + esc(n.id) + '">' +
        '<div class="note-head"><div class="n-course">' + esc(n.courseName) + (n.manual ? '<span class="tag">手写</span>' : '') + '</div><div class="n-date">' + esc(n.date) + '</div></div>' +
        '<p class="summary">' + esc(n.summary || n.text || '') + '</p>' +
        '<div class="kw-row">' + kws + '<span class="kw neutral">' + esc(rs.text) + '</span></div>' +
        '</div>';
    }).join('');
  }

  function renderNotes() {
    var groups = courseGroups().filter(function (g) { return Store.notesOfCourse(g.id, g.name).length > 0; });
    var chips = groups.map(function (g) {
      return '<button class="chip' + (g.id === noteFilterCourseId ? ' is-on' : '') + '" data-action="filter-notes" data-course-id="' + esc(g.id) + '">' + esc(g.name) + '</button>';
    }).join('');
    var filterRow = groups.length
      ? '<div class="chip-row" style="margin-bottom:10px"><button class="chip' + (!noteFilterCourseId ? ' is-on' : '') + '" data-action="filter-notes" data-course-id="">全部</button>' + chips + '</div>'
      : '';
    return '' +
      '<div class="search-box">' + icon('search', 15) + '<input id="noteSearch" type="search" placeholder="搜索课程、笔记或关键词" value="' + esc(noteQuery) + '" /></div>' +
      filterRow +
      '<div class="note-toolbar"><button class="btn btn-secondary" data-action="new-manual-note">' + icon('plus', 15) + '手写笔记</button>' +
      '<span class="hint">共 ' + Store.get().notes.length + ' 篇 · 可编辑</span></div>' +
      '<div id="noteList">' + notesListHTML() + '</div>';
  }

  function reportHTML(courseId, courseName) {
    var notes = Store.notesOfCourse(courseId, courseName);
    if (!notes.length) {
      return emptyState('spark', '《' + courseName + '》还没有笔记', '先在「课堂」听取至少一节课，期末总结会按笔记自动汇总。');
    }
    var report = AI.courseReport(courseName, notes);
    var exams = Store.get().exams.filter(function (e) { return e.course === courseName; });
    var plan = AI.studyPlan(exams, nowDate());
    var outline = report.outline.map(function (o) {
      return '<div class="outline-item"><div class="idx">' + o.index + '</div><div class="o-body"><div class="o-title">' + esc(o.title) + '</div><div class="o-topics">' + esc(o.date + ' · ' + o.topics.join(' / ')) + '</div></div></div>';
    }).join('');
    var keyRow = report.keypoints.map(function (k) { return '<span class="kw">' + esc(k) + '</span>'; }).join('');
    var focus = report.examFocus.map(function (s, i) {
      return '<div class="point-item warn"><i>' + (i + 1) + '</i><span>' + esc(s) + '</span></div>';
    }).join('') || '<p class="muted-text">暂未识别到明确的考点句，建议补充课堂笔记。</p>';

    var doneCount = 0;
    var planRows = plan.map(function (p, i) {
      var exam = Store.get().exams.filter(function (e) { return e.course === p.course && e.date === p.date; })[0];
      var prep = exam ? Store.getPrep(exam.id) : { done: [] };
      var done = prep.done.indexOf(i) !== -1;
      if (done) doneCount += 1;
      return '<div class="plan-row">' +
        (exam ? '<button class="prep-check' + (done ? ' on' : '') + '" data-action="toggle-prep" data-exam-id="' + esc(exam.id) + '" data-index="' + i + '">' + (done ? icon('check', 12) : '') + '</button>' : '<span class="prep-check disabled"></span>') +
        '<div class="days"><b>' + (p.days < 0 ? '—' : p.days) + '</b><small>' + (p.days < 0 ? '结束' : '天') + '</small></div>' +
        '<div class="p-body"><div class="p-course">' + esc(p.course) + ' · ' + esc(fmtDateCN(p.date)) + '</div><div class="p-advice">' + esc(p.advice) + '</div></div></div>';
    }).join('') || '<p class="muted-text">该课程尚未添加考试，可在课表页补充考试安排。</p>';
    var progress = plan.length ? Math.round(doneCount / plan.length * 100) : 0;

    return '' +
      '<div class="report" id="reportCard" data-course-id="' + esc(courseId) + '">' +
      '<div class="report-head"><div class="r-kicker">FINAL SUMMARY</div><h3>' + esc(courseName) + ' · 期末重点</h3>' +
      '<div class="r-meta">基于 ' + report.noteCount + ' 篇笔记 · ' + esc(todayISO(nowDate())) + ' · 复习清单完成 ' + progress + '%</div>' +
      (plan.length ? '<div class="prep-progress"><i style="width:' + progress + '%"></i></div>' : '') +
      '</div>' +
      '<div class="report-body">' +
      '<div class="detail-block"><div class="lbl">章节提纲</div>' + outline + '</div>' +
      '<div class="detail-block"><div class="lbl">高频关键词</div><div class="kw-row">' + keyRow + '</div></div>' +
      '<div class="detail-block"><div class="lbl">重点与考点</div><div class="point-list">' + focus + '</div></div>' +
      '<div class="detail-block"><div class="lbl">倒计时复习清单（可勾选）</div>' + planRows + '</div>' +
      '<div class="lecture-actions"><button class="btn btn-secondary btn-block" data-action="export-report" data-course-id="' + esc(courseId) + '">' + icon('download', 15) + '复制总结文本</button>' +
      '<button class="btn btn-secondary btn-block" style="margin-top:8px" data-action="ai-report" data-course-id="' + esc(courseId) + '">' + icon('spark', 15) + 'AI 生成提纲 / 模拟卷</button></div>' +
      '</div></div>';
  }

  function renderStudy() {
    var body = '';
    if (studyTab === 'listen') body = lectureStageHTML();
    else if (studyTab === 'notes') body = renderNotes();
    else {
      var groups = courseGroups();
      var ids = groups.map(function (g) { return g.id; });
      if (!summaryCourseId || ids.indexOf(summaryCourseId) === -1) summaryCourseId = groups[0] ? groups[0].id : '';
      var g = groupById(summaryCourseId);
      var chips = groups.map(function (x) {
        return '<button class="cs-item' + (x.id === summaryCourseId ? ' is-on' : '') + '" data-action="select-summary-course" data-course-id="' + esc(x.id) + '">' + esc(x.name) + '</button>';
      }).join('');
      body = '<div class="course-select">' + chips + '</div>' + (g ? reportHTML(g.id, g.name) : emptyState('book', '还没有课程', '先在课表里添加课程，再回来生成期末总结。'));
    }
    var semBar = '<div class="sem-bar chip-row">' + Store.semesters().map(function (x) {
      return '<button class="chip' + (x === Store.activeSemester() ? ' is-on' : '') + '" data-action="set-semester" data-value="' + esc(x) + '">' + esc(x) + '</button>';
    }).join('') + '</div>';
    return '' +
      semBar +
      '<div class="segmented">' +
      '<button class="' + (studyTab === 'listen' ? 'is-on' : '') + '" data-study-tab="listen">课堂</button>' +
      '<button class="' + (studyTab === 'notes' ? 'is-on' : '') + '" data-study-tab="notes">笔记</button>' +
      '<button class="' + (studyTab === 'summary' ? 'is-on' : '') + '" data-study-tab="summary">期末总结</button>' +
      '</div>' + body;
  }

  function isIOSDevice() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function isStandaloneMode() {
    return (navigator.standalone === true) || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  }
  function isWeChatBrowser() {
    return /MicroMessenger/i.test(navigator.userAgent);
  }
  function openInstallGuide() {
    if (isStandaloneMode()) {
      openSheet('已安装',
        '<div class="tip">' + icon('check', 13) + '<span>你已经把「自律我最棒」装到主屏幕了，直接点桌面图标即可全屏打开。</span></div>' +
        '<button class="btn btn-primary btn-block" data-action="close-sheet">好的</button>');
      return;
    }
    var body = '';
    if (isWeChatBrowser()) {
      body = '<div class="step-list">' +
        '<div class="step"><b>1</b><span>点右上角「···」，选「在浏览器打开」</span></div>' +
        '<div class="step"><b>2</b><span>选择 Safari 打开本页</span></div>' +
        '<div class="step"><b>3</b><span>点 Safari 底部「分享」，选「添加到主屏幕」→「添加」</span></div>' +
        '</div>';
    } else if (isIOSDevice()) {
      body = '<div class="step-list">' +
        '<div class="step"><b>1</b><span>点 Safari 底部中间的「分享」按钮（方框向上箭头）</span></div>' +
        '<div class="step"><b>2</b><span>在弹出的菜单里选「添加到主屏幕」</span></div>' +
        '<div class="step"><b>3</b><span>确认名称后点右上角「添加」</span></div>' +
        '</div>';
    } else if (/Android/i.test(navigator.userAgent)) {
      body = '<div class="step-list">' +
        '<div class="step"><b>1</b><span>用 Chrome 打开本页，点右上角「⋮」</span></div>' +
        '<div class="step"><b>2</b><span>选「安装应用」或「添加到主屏幕」</span></div>' +
        '</div>' +
        '<a class="btn btn-secondary btn-block" style="margin-top:10px" href="zilv-best-v1.10.5.apk" download>下载安卓 APK</a>';
    } else {
      body = '<div class="step-list">' +
        '<div class="step"><b>1</b><span>用 Chrome / Edge 打开本页</span></div>' +
        '<div class="step"><b>2</b><span>点地址栏右侧的安装图标，或菜单里的「安装应用」</span></div>' +
        '</div>';
    }
    body += '<div class="tip" style="margin-top:12px">' + icon('info', 13) +
      '<span>安装后会像 App 一样全屏打开，课表与笔记离线也能看。</span></div>' +
      '<button class="btn btn-quiet btn-block" style="margin-top:8px" data-action="copy-link">' + icon('link', 15) + '复制本页链接</button>' +
      '<button class="btn btn-primary btn-block" style="margin-top:8px" data-action="close-sheet">知道了</button>';
    openSheet('把「自律我最棒」装到手机', body);
  }

  function openBackgroundHelp() {
    var body = '' +
      '<div class="tip">' + icon('info', 13) + '<span>「语音播报 / 振动」只在 App 打开、保持前台时生效。退出或锁屏后，网页/安装壳会被系统冻结，无法主动播放语音或振动——这是手机系统的限制。</span></div>' +
      '<div class="tip" style="margin-top:10px">' + icon('calendar', 13) + '<span>要「退出后也能被提醒」：导出到系统日历。系统会在每节课前按你设置的「提前量」弹通知并响铃/振动，锁屏也有效。</span></div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:12px" data-action="export-ics">' + icon('calendar', 15) + '导出到系统日历</button>' +
      '<button class="btn btn-quiet btn-block" style="margin-top:8px" data-action="ack-bg-help">我知道了</button>';
    openSheet('后台/退出提醒说明', body);
  }

  function switchRow(opts) {
    return '' +
      '<div class="setting-row">' +
      '<div class="s-icon">' + icon(opts.icon, 17) + '</div>' +
      '<div class="s-text"><div class="t">' + esc(opts.title) + '</div>' + (opts.desc ? '<div class="d">' + esc(opts.desc) + '</div>' : '') + '</div>' +
      (opts.action ? '<button class="mini-btn quiet" data-action="' + esc(opts.action) + '">' + esc(opts.actionText || '设置') + '</button>' : '<div class="switch' + (opts.on ? ' on' : '') + '" data-action="toggle-setting" data-key="' + esc(opts.key) + '" role="switch" aria-checked="' + (opts.on ? 'true' : 'false') + '"></div>') +
      '</div>';
  }

  var voiceListCache = [];

  var VOICE_CN_MAP = [
    [/xiaoxiao/i, '晓晓 · 女声'],
    [/xiaoyi/i, '晓伊 · 女声'],
    [/xiaomo/i, '晓墨 · 女声'],
    [/xiaohan/i, '晓涵 · 女声'],
    [/xiaomeng/i, '晓梦 · 女声'],
    [/xiaoxuan/i, '晓萱 · 女声'],
    [/xiaoyan/i, '晓颜 · 女声'],
    [/xiaobei/i, '晓北 · 女声'],
    [/xiaoni/i, '晓妮 · 女声'],
    [/yunjian/i, '云健 · 男声'],
    [/yunyang/i, '云扬 · 男声'],
    [/yunxia/i, '云夏 · 男声'],
    [/yunxi/i, '云希 · 男声'],
    [/yunfeng/i, '云枫 · 男声'],
    [/yunhao/i, '云皓 · 男声'],
    [/yunye/i, '云野 · 男声'],
    [/yunze/i, '云泽 · 男声'],
    [/huihui/i, '慧慧 · 女声'],
    [/kangkang/i, '康康 · 男声'],
    [/yaoyao/i, '瑶瑶 · 女声'],
    [/ting-?ting/i, '婷婷 · 女声'],
    [/hiugaai/i, '晓佳 · 粤语女声'],
    [/hiumaan/i, '晓曼 · 粤语女声'],
    [/hiujin/i, '晓甄 · 粤语女声'],
    [/wanlung/i, '云龙 · 粤语男声'],
    [/hsiaochen/i, '晓臻 · 台湾女声'],
    [/hsiaoyu/i, '晓雨 · 台湾女声'],
    [/hsiaohan/i, '晓涵 · 台湾女声'],
    [/yunjhe/i, '云哲 · 台湾男声'],
    [/mei-?jia/i, '美佳 · 女声'],
    [/hanhan/i, '涵涵 · 女声'],
    [/zhiwei/i, '志伟 · 男声'],
    [/zhihui/i, '智慧 · 女声'],
    [/sin-?ji/i, '善怡 · 女声'],
    [/google.*(普通话|mandarin|中文)/i, '谷歌普通话']
  ];

  function shortVoiceName(n) {
    var raw = String(n || '');
    for (var i = 0; i < VOICE_CN_MAP.length; i++) {
      if (VOICE_CN_MAP[i][0].test(raw)) return VOICE_CN_MAP[i][1];
    }
    var s = raw.replace(/\s*-\s*(Chinese|中文|普通话).*$/i, '').replace(/\s*[（(][^（()）]*[)）]\s*$/, '').trim();
    return s || raw || '未知音色';
  }

  function currentVoiceName(uri) {
    if (!uri) return '系统默认';
    var list = (typeof Alarm !== 'undefined' && Alarm.listZhVoices) ? Alarm.listZhVoices() : [];
    for (var i = 0; i < list.length; i++) { if (list[i].voiceURI === uri) return shortVoiceName(list[i].name); }
    return '系统默认';
  }

  function voiceListHTML(current) {
    var list = (typeof Alarm !== 'undefined' && Alarm.listZhVoices) ? Alarm.listZhVoices() : [];
    voiceListCache = list;
    var html = '<div class="voice-tip">这些是你设备里真实存在的中文发音人，点任意一个就能听到不同的嗓子（同一句话）：</div>';
    html += '<div class="chip-row voice-chips">';
    html += '<button class="chip voice-chip' + (!current ? ' is-on' : '') + '" data-action="set-voice-uri" data-idx="">系统默认</button>';
    list.forEach(function (v, idx) {
      html += '<button class="chip voice-chip' + (current === v.voiceURI ? ' is-on' : '') + '" data-action="set-voice-uri" data-idx="' + idx + '">' + esc(shortVoiceName(v.name)) + '</button>';
    });
    html += '</div>';
    if (!list.length) html += '<div class="voice-tip warn">没检测到你设备里的中文发音人。先点下面“测试语音播报”确认能出声；若还想要更多音色，可接入在线语音合成。</div>';
    return html;
  }

  function renderAlarm() {
    var s = Store.settings();
    var leadChips = [15, 20, 25, 30].map(function (m) {
      return '<button class="chip' + (Number(s.leadMinutes) === m ? ' is-on' : '') + '" data-action="set-lead" data-value="' + m + '">提前 ' + m + ' 分钟</button>';
    }).join('');
    var rates = [1, 60, 300].map(function (r) {
      return '<button class="chip' + (Number(s.rate) === r ? ' is-on' : '') + '" data-action="set-rate" data-value="' + r + '">' + (r === 1 ? '实时' : '×' + r) + '</button>';
    }).join('');
    var n = nextClass(nowDate());
    var due = Store.dueReviews();
    var modeBadge = s.voice ? (s.vibrate ? '语音 + 振动' : '仅语音播报') : (s.vibrate ? '仅振动' : '静音提醒');
    return '' +
      '<div class="hero" style="padding:18px 18px 16px">' +
      '<div class="hero-top"><span class="hero-label">CLASS CALL</span><span class="hero-badge">' + modeBadge + '</span></div>' +
      '<h3>课前自动呼叫</h3>' +
      '<div class="hero-meta"><span>' + icon('bell', 13) + '按每门课提前量</span><span>' + icon('calendar', 13) + '只在本周有课时触发</span></div>' +
      '<div class="hero-actions" style="margin-top:16px"><button class="btn btn-light btn-block" data-action="test-alarm">' + icon('bell', 16) + '立即体验一次课前呼叫</button></div>' +
      '<div class="hero-foot"><span class="ring-note">' + icon('timer', 13) + (n ? ('下一次：' + n.dayLabel + ' ' + n.course.start + '《' + n.course.name + '》') : '暂无后续课程') + '</span></div>' +
      '</div>' +

      sec('离开页面也能响', '系统日历兜底') +
      '<div class="settings-card">' +
      '<div class="setting-row"><div class="s-icon">' + icon('calendar', 17) + '</div><div class="s-text"><div class="t">导出到系统日历</div><div class="d">生成 .ics，锁屏、关浏览器也能由系统提醒</div></div><button class="mini-btn" data-action="export-ics">导出</button></div>' +
      '<div class="setting-row"><div class="s-icon">' + icon('wifi', 17) + '</div><div class="s-text"><div class="t">系统通知权限</div><div class="d">页面在后台时用系统通知提醒</div></div><button class="mini-btn quiet" data-action="request-notify">检查</button></div>' +
      '</div>' +
      '<div class="tip" style="margin-top:10px">' + icon('info', 13) + '<span>浏览器无法在标签页关闭后定时响铃。导出到系统日历后，即使锁屏也会按每门课提前量提醒；这是 Web 形态最可靠的离线方案。</span></div>' +

      sec('提醒设置', '点击即生效') +
      '<div class="settings-card">' +
      '<div class="setting-row"><div class="s-icon">' + icon('timer', 17) + '</div><div class="s-text"><div class="t">提前量</div><div class="d">选预设或自己填 1–120 分钟</div></div></div>' +
      '<div style="padding:0 0 13px"><div class="chip-row">' + leadChips +
      '<span class="lead-custom"><input id="leadCustom" class="num-inline" type="number" min="1" max="120" value="' + esc(String(s.leadMinutes)) + '" /><button class="mini-btn" data-action="save-lead-custom">用</button></span>' +
      '</div></div>' +
      
      switchRow({ icon: 'bell', title: '振动', desc: '', key: 'vibrate', on: s.vibrate }) +
      switchRow({ icon: 'mic', title: '语音呼叫', desc: '只用 AI 语音播报，无背景铃声', key: 'voice', on: s.voice }) +
      '<div class="setting-row"><div class="s-icon">' + icon('mic', 17) + '</div>' +
      '<div class="s-text"><div class="t">播报音色</div><div class="d" id="voiceStyleName">当前：' + esc(currentVoiceName(s.voiceURI)) + '</div></div>' +
      '<button class="mini-btn quiet" data-action="toggle-voice-picker">选择音色</button></div>' +
      '<div id="voicePickerPanel" class="voice-picker" style="display:none">' +
      voiceListHTML(s.voiceURI) +
      '</div>' +
      '<div class="setting-row"><div class="s-icon">' + icon('mic', 17) + '</div>' +
      '<div class="s-text"><div class="t">测试语音播报</div><div class="d">点一下试听；手机需非静音、音量开启</div></div>' +
      '<button class="mini-btn" data-action="test-voice">测试</button></div>' +
      switchRow({ icon: 'info', title: '系统通知', desc: '切到后台时用系统通知提醒', key: 'notify', on: s.notify }) +
      '<div class="setting-row"><div class="s-icon">' + icon('info', 17) + '</div>' +
      '<div class="s-text"><div class="t">后台/退出也能提醒</div><div class="d">网页退出后无法语音；用系统日历按提前量提醒</div></div>' +
      '<button class="mini-btn" data-action="background-help">说明</button></div>' +
      switchRow({ icon: 'spark', title: '课后自动重温', desc: '听讲结束后立即生成重温卡', key: 'autoReview', on: s.autoReview }) +
      switchRow({ icon: 'moon', title: '深色模式', desc: '晚自习与夜间使用', key: 'themeDark', on: s.theme === 'dark' }) +
      
      '</div>' +

      (due.length ? sec('待复习课程', due.length + ' 门') + '<div class="settings-card">' + due.map(function (x) {
        return '<div class="setting-row"><div class="s-icon">' + icon('book', 17) + '</div><div class="s-text"><div class="t">' + esc(x.courseName) + '</div><div class="d">' + esc(reviewState(x.courseId).text) + '</div></div><button class="mini-btn" data-action="start-review" data-course-id="' + esc(x.courseId) + '">复习</button></div>';
      }).join('') + '</div>' : '');
  }

  function rhythmData() {
    var notes = Store.get().notes;
    var days = [];
    var max = 1;
    for (var i = 6; i >= 0; i--) {
      var d = new Date(nowDate().getTime() - i * 86400000);
      var iso = todayISO(d);
      var minutes = notes.filter(function (n) { return n.date === iso; }).reduce(function (s, n) { return s + (Number(n.duration) || 0); }, 0);
      if (minutes > max) max = minutes;
      days.push({ iso: iso, label: (d.getMonth() + 1) + '/' + d.getDate(), weekday: weekdayName(Store.weekdayOf(d)), minutes: minutes });
    }
    var dateSet = {};
    notes.forEach(function (n) { dateSet[n.date] = true; });
    var streak = 0;
    for (var k = 0; k < 60; k++) {
      var dd = new Date(nowDate().getTime() - k * 86400000);
      if (dateSet[todayISO(dd)]) streak += 1; else break;
    }
    var groups = courseGroups().filter(function (g) { return Store.notesOfCourse(g.id, g.name).length > 0; });
    var onTime = 0;
    groups.forEach(function (g) {
      var r = Store.reviewOf(g.id);
      if (r && r.nextReviewAt && r.nextReviewAt >= todayISO(nowDate())) onTime += 1;
    });
    var rate = groups.length ? Math.round(onTime / groups.length * 100) : 0;
    var weekNotes = notes.filter(function (n) {
      var diff = Math.floor((Store.parseDate(todayISO(nowDate())) - Store.parseDate(n.date)) / 86400000);
      return diff >= 0 && diff < 7;
    }).length;
    return { days: days, max: max, streak: streak, rate: rate, weekNotes: weekNotes, total: notes.length };
  }

  function renderMe() {
    var p = Store.get().profile;
    var s = Store.get().stats;
    var rhythm = rhythmData();
    var backup = Store.lastBackup();
    var bars = rhythm.days.map(function (d) {
      var h = d.minutes ? Math.max(8, Math.round(d.minutes / rhythm.max * 100)) : 3;
      return '<div class="rhythm-col"><div class="rhythm-bar" style="height:' + h + '%" title="' + d.minutes + ' 分钟"></div><div class="rhythm-label">' + esc(d.weekday) + '</div></div>';
    }).join('');
    return '' +
      '<div class="profile-card"><div class="avatar-lg">' + avatarHTML(p.avatar, p.name) + '</div>' +
      '<div class="p-info"><div class="p-name">' + esc(p.name || '未设置昵称') + '</div><div class="p-meta">' + esc([p.school, p.major, p.grade].filter(Boolean).join(' · ') || '点「编辑」补充学校 / 专业 / 年级') + '</div>' +
      '<div class="p-meta">学期开始 ' + esc(Store.get().term.start) + ' · 共 ' + Store.totalWeeks() + ' 周</div></div>' +
      '<button class="mini-btn quiet" data-action="edit-profile">编辑</button></div>' +
      (Store.isDemo() ? '<div class="demo-banner" style="margin-top:10px">' + icon('info', 13) + '<span>当前是示例数据。点「编辑」改成你的姓名与学期，即可作为真实使用。</span></div>' : '') +

      sec('学习节律', '最近 7 天') +
      '<div class="rhythm-card">' +
      '<div class="rhythm-chart">' + bars + '</div>' +
      '<div class="rhythm-metrics">' +
      '<div><b>' + rhythm.streak + '</b><span>连续学习天</span></div>' +
      '<div><b>' + rhythm.weekNotes + '</b><span>本周笔记</span></div>' +
      '<div><b>' + rhythm.rate + '%</b><span>复习及时率</span></div>' +
      '</div></div>' +

      sec('学习效率', '本学期累计') +
      '<div class="stat-grid">' +
      '<div class="stat-cell"><div class="v">' + s.noteCount + '<small>篇</small></div><div class="l">课堂笔记</div></div>' +
      '<div class="stat-cell"><div class="v">' + s.focusMinutes + '<small>分钟</small></div><div class="l">课堂听取</div></div>' +
      '<div class="stat-cell"><div class="v">' + s.alarmCount + '<small>次</small></div><div class="l">课前呼叫</div></div>' +
      '<div class="stat-cell"><div class="v">' + s.reviewCount + '<small>次</small></div><div class="l">间隔复习</div></div>' +
      '</div>' +

      sec('千问 AI', '可选 · Key 仅存本机') +
      '<div class="settings-card">' +
      '<div class="setting-row"><div class="s-icon">' + icon('spark', 17) + '</div><div class="s-text"><div class="t">通义千问 API Key</div><div class="d">' + (Qwen.hasKey() ? '已保存个人 Key，优先使用' : '留空即用站内共享 AI（需部署到 https）；填自己的 Key 优先') + '</div></div></div>' +
      '<div class="ai-keyrow"><input id="qwenKey" class="ai-key" type="password" placeholder="' + (Qwen.hasKey() ? '已保存，重新输入可更换' : '可留空直接用共享 AI；也可粘贴自己的 Key') + '" /><button class="mini-btn" data-action="save-qwen-key">保存</button></div>' +
      (Qwen.hasKey() ? '<div style="padding:0 0 10px"><button class="mini-btn quiet" data-action="clear-qwen-key">清除 Key</button></div>' : '') +
      '<div class="setting-row"><div class="s-icon">' + icon('refresh', 17) + '</div><div class="s-text"><div class="t">AI 代理地址（可选）</div><div class="d">' + (Qwen.getProxy() ? esc(Qwen.getProxy()) : '没填 Key 又没代理时，AI 用不了') + '</div></div></div>' +
      '<div class="ai-keyrow"><input id="qwenProxy" class="ai-key" type="url" placeholder="https://你的worker.workers.dev/qwen" value="' + esc(Qwen.getProxy()) + '" /><button class="mini-btn" data-action="save-qwen-proxy">保存</button></div>' +
      '<div style="padding:0 0 10px;display:flex;gap:8px"><button class="mini-btn quiet" data-action="test-qwen">测试 AI 连接</button></div>' +
      '<div class="setting-row"><div class="s-icon">' + icon('calendar', 17) + '</div><div class="s-text"><div class="t">AI 学习计划</div><div class="d">按课表/考试/待办生成 7 天计划</div></div><button class="mini-btn" data-action="ai-study-plan">生成</button></div>' +
      '<div class="setting-row"><div class="s-icon">' + icon('spark', 17) + '</div><div class="s-text"><div class="t">AI 问答助手</div><div class="d">问知识点、讲题、翻译、写作</div></div><button class="mini-btn" data-action="open-ai-chat">进入</button></div>' +
      '</div>' +
      '<div class="tip" style="margin-top:10px">' + icon('shield', 13) + '<span>AI 由通义千问提供；Key 只存在本机，笔记内容会发送到千问接口用于生成结果，介意可不用。</span></div>' +

      sec('安装到手机', 'PWA / APK') +
      '<div class="settings-card">' +
      '<div class="setting-row"><div class="s-icon">' + icon('download', 17) + '</div><div class="s-text"><div class="t">安装自律我最棒到主屏幕</div><div class="d">像 App 一样打开，离线也能看课表与笔记</div></div><button class="mini-btn" data-action="install-app">安装</button></div>' +
      '<div class="setting-row"><div class="s-icon">' + icon('info', 17) + '</div><div class="s-text"><div class="t">iPhone / iPad</div><div class="d">Safari 分享菜单 → 添加到主屏幕</div></div></div>' +
      '</div>' +
      sec('数据管理', '仅存本机') +
      '<div class="settings-card">' +
      '<div class="setting-row"><div class="s-icon">' + icon('download', 17) + '</div><div class="s-text"><div class="t">导出学习数据</div><div class="d">课表、考试、笔记、复习与作业，JSON 备份</div></div><button class="mini-btn" data-action="export-data">导出</button></div>' +
      '<div class="setting-row"><div class="s-icon">' + icon('upload', 17) + '</div><div class="s-text"><div class="t">导入学习数据</div><div class="d">粘贴或选择此前导出的 JSON</div></div><button class="mini-btn quiet" data-action="open-import-data">导入</button></div>' +
      '<div class="setting-row"><div class="s-icon">' + icon('refresh', 17) + '</div><div class="s-text"><div class="t">自动备份</div><div class="d">' + (backup ? ('上次 ' + esc(backup.atText)) : '尚未备份') + '</div></div><button class="mini-btn quiet" data-action="restore-backup">恢复</button></div>' +
      '<div class="setting-row"><div class="s-icon">' + icon('refresh', 17) + '</div><div class="s-text"><div class="t">清空全部数据</div><div class="d">删除所有课表、考试、笔记与作业（不可恢复）</div></div><button class="mini-btn quiet" data-action="reset-data">清空</button></div>' +
      '</div>' +

      sec('关于自律我最棒') +
      '<div class="settings-card" style="padding:14px 16px">' +
      '<div class="about-list">' +
      '<div class="about-row"><span>作品方向</span><span>校园学习与服务</span></div>' +
      '<div class="about-row"><span>运行形态</span><span>移动端 Web 应用 / 小程序形态</span></div>' +
      '<div class="about-row"><span>数据存储</span><span>localStorage + 自动备份</span></div>' +
      '<div class="about-row"><span>外部依赖</span><span>零依赖，可离线运行</span></div>' +
      '<div class="about-row"><span>版本</span><span>v1.8.1</span></div>' +
      '</div>' +
      '</div></div>' +
      '<div class="tip" style="margin-top:12px">' + icon('shield', 13) + '<span>自律我最棒不上传课程表、笔记或课堂录音。清除浏览器数据会丢失本机数据，请用导出或自动备份迁移。</span></div>' +
      sec('使用帮助') +
      '<div class="settings-card" style="padding:14px 16px">' +
      '<div class="about-list">' +
      '<div class="about-row"><span>周次与单双周</span><span>课表页切换周查看</span></div>' +
      '<div class="about-row"><span>离开页面提醒</span><span>提醒页导出系统日历</span></div>' +
      '<div class="about-row"><span>手写 / 编辑笔记</span><span>学习 - 笔记</span></div>' +
      '<div class="about-row"><span>作业待办</span><span>首页 / 课表页勾选</span></div>' +
      '<div class="about-row"><span>期末复习清单</span><span>学习 - 期末总结勾选</span></div>' +
      '</div></div>';
  }

  function todaySignature() {
    var now = nowDate();
    var lead = Number(Store.settings().leadMinutes) || 20;
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var parts = Store.activeCoursesOfDay(nowWeekday(), now).map(function (c) {
      var s = Store.parseTime(c.start), e = Store.parseTime(c.end), tag = 'p';
      if (nowMin > e) tag = 'd';
      else if (nowMin >= s) tag = 'n';
      else if (s - nowMin <= (Number(c.leadMinutes) || lead)) tag = 's';
      return c.id + ':' + tag;
    });
    var n = nextClass(now);
    var next = n ? (n.course.id + ':' + n.state + ':' + (n.minutes <= lead ? 1 : 0) + ':' + (n.minutes >= 120 ? 'h' : 'm')) : '-';
    return parts.join(',') + '|' + next + '|' + Store.pendingTasks().length + '|' + Store.dueReviews().length + '|' + Store.get().notes.length;
  }

  function updateLive() {
    var now = nowDate();
    var clock = document.getElementById('statusClock');
    if (clock) clock.textContent = Alarm.timeStr(now);
    var rate = Alarm.getRate();
    var statusRate = document.getElementById('statusRate');
    if (statusRate) statusRate.textContent = rate > 1 ? '×' + rate : '实时';
    var vClock = document.getElementById('vClock');
    if (vClock) vClock.textContent = Alarm.timeStr(now);

    var hm = document.getElementById('heroMinutes');
    if (hm && currentTab === 'today') {
var n = nextClass(now);
      if (n) {
        var isHours = n.minutes >= 120 && n.state === 'future';
        hm.textContent = isHours ? Math.round(n.minutes / 60) : Math.max(1, Math.round(n.minutes));
      }
    }
    var nowLabel = document.getElementById('todayNow');
    if (nowLabel) nowLabel.textContent = Alarm.timeStr(now) + ' · 周' + weekdayName(nowWeekday());

    var bucket = Math.floor(now.getTime() / 60000);
    if (bucket !== lastBucket) {
      lastBucket = bucket;
      var sig = todaySignature();
      var sheetOpen = document.getElementById('sheet').classList.contains('open');
      var alarmOpen = document.getElementById('alarmLayer').classList.contains('open');
      if (currentTab === 'today' && sig !== todaySigCache && !sheetOpen && !alarmOpen) {
        todaySigCache = sig;
        var view = document.getElementById('view');
        var sc = view.scrollTop;
        view.innerHTML = renderToday();
        view.scrollTop = sc;
      }
    }
    if (lectureStartAt) {
      var el = document.getElementById('recTimer');
      if (el) {
        var sec = Math.floor((Date.now() - lectureStartAt) / 1000);
        el.innerHTML = '<span></span>' + pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
      }
    }
  }

  function toast(message) {
    var el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function openSheet(title, body) {
    var sheet = document.getElementById('sheet');
    var mask = document.getElementById('sheetMask');
    sheet.innerHTML =
      '<div class="sheet-head"><h3>' + esc(title) + '</h3><button class="close" data-action="close-sheet" aria-label="关闭">' + icon('close', 17) + '</button></div>' +
      '<div class="sheet-body">' + body + '</div>';
    mask.classList.add('open');
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    sheet.querySelector('.sheet-body').scrollTop = 0;
  }

  function closeSheet() {
    var sheet = document.getElementById('sheet');
    var mask = document.getElementById('sheetMask');
    if (typeof stopCam === 'function') stopCam();
    mask.classList.remove('open');
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    setTimeout(function () {
      if (!sheet.classList.contains('open')) sheet.innerHTML = '';
    }, 380);
  }

  function sheetTitle() {
    var h = document.querySelector('#sheet .sheet-head h3');
    return h ? h.textContent : '';
  }

  function showAlarm(course, minutes, text) {
    lastTriggered = { course: course, minutes: minutes, text: text };
    document.getElementById('alarmCourse').textContent = '《' + course.name + '》';
    document.getElementById('alarmMeta').textContent = course.start + ' · ' + course.location + ' · ' + (course.teacher || '');
    document.getElementById('alarmMinutes').textContent = minutes;
    document.getElementById('alarmScript').textContent = text;
    document.getElementById('alarmLayer').classList.add('open');
  }

  function dismissAlarm() {
    document.getElementById('alarmLayer').classList.remove('open');
    Alarm.stopVoice();
  }

  function snoozeAlarm() {
    var course = lastTriggered && lastTriggered.course;
    dismissAlarm();
    if (course && Alarm.snooze(course, 5)) {
      toast('已推迟 5 分钟，到点会再次呼叫《' + course.name + '》');
      return;
    }
    toast('已关闭本次提醒');
  }

  function weekTag(c) {
    var s = Number(c.weekStart) || 1;
    var e = Number(c.weekEnd) || Store.totalWeeks();
    var p = c.parity === 'odd' ? ' · 单周' : c.parity === 'even' ? ' · 双周' : '';
    return '第' + s + '-' + e + '周' + p;
  }

  function openCourseSheet(id) {
    var c = Store.courseById(id);
    if (!c) return;
    var g = groupOf(c);
    var notes = Store.notesOfCourse(g.id, g.name);
    var conflicts = Store.courseConflicts(c);
    var noteRows = notes.slice(0, 4).map(function (n) {
      return '<div class="outline-item"><div class="idx">' + icon('note', 11) + '</div><div class="o-body"><div class="o-title">' + esc((n.summary || '').slice(0, 26)) + '…</div><div class="o-topics">' + esc(n.date) + '</div></div></div>';
    }).join('');
    var body = '' +
      '<div class="course-hero">' +
      '<div class="accent-line" style="background:' + esc(c.color) + '"></div>' +
      '<div><div class="ch-name">' + esc(c.name) + '</div>' +
      '<div class="muted-text">周' + weekdayName(c.weekday) + ' ' + esc(c.start + '–' + c.end) + ' · ' + esc(c.location) + '</div>' +
      '<div class="muted-text">' + esc(c.teacher || '教师待定') + ' · ' + esc(weekTag(c)) + ' · 提前 ' + (Number(c.leadMinutes) || Number(Store.settings().leadMinutes)) + ' 分钟</div>' +
      (conflicts.length ? '<div class="conflict-note">' + icon('alert', 12) + '与 ' + conflicts.length + ' 门课程时间重叠</div>' : '') +
      '</div></div>' +
      '<div class="lecture-actions" style="margin-top:14px">' +
      '<button class="btn btn-primary" data-action="goto-listen" data-course-id="' + esc(g.id) + '">' + icon('mic', 15) + '课堂听取</button>' +
      '<button class="btn btn-secondary" data-action="go-summary" data-course-id="' + esc(g.id) + '">' + icon('spark', 15) + '期末总结</button>' +
      '</div>' +
      '<div class="lecture-actions" style="margin-top:10px">' +
      '<button class="btn btn-quiet" data-action="add-task-for-course" data-course-id="' + esc(g.id) + '">' + icon('plus', 15) + '添加作业</button>' +
      '</div>' +
      (noteRows ? '<div class="detail-block"><div class="lbl">该课程笔记</div>' + noteRows + '</div>' : '<div class="tip" style="margin-top:14px">' + icon('info', 13) + '<span>该课程还没有笔记，听完一节课后会自动生成重温卡。</span></div>') +
      '<div class="lecture-actions" style="margin-top:18px">' +
      '<button class="btn btn-quiet" data-action="edit-course" data-id="' + esc(c.id) + '">' + icon('edit', 15) + '编辑</button>' +
      '<button class="btn btn-danger" data-action="delete-course" data-id="' + esc(c.id) + '">' + icon('trash', 15) + '删除</button>' +
      '</div>';
    openSheet('课程详情', body);
  }

  function openCourseForm(id) {
    var c = id ? Store.courseById(id) : null;
    editingCourseId = c ? c.id : null;
    editingColor = c ? c.color : Store.PALETTE[Store.activeCourses().length % Store.PALETTE.length];
    var colors = Store.PALETTE.map(function (color) {
      return '<button class="chip' + (color === editingColor ? ' is-on' : '') + '" style="background:' + (color === editingColor ? color : 'var(--card)') + ';border-color:' + color + ';color:' + (color === editingColor ? '#fff' : color) + '" data-action="select-color" data-color="' + color + '">●</button>';
    }).join('');
    var dayOptions = '';
    for (var d = 1; d <= 7; d++) {
      dayOptions += '<option value="' + d + '"' + (c && Number(c.weekday) === d ? ' selected' : '') + '>周' + weekdayName(d) + '</option>';
    }
    var maxW = Store.totalWeeks();
    var body = '' +
      '<div class="field"><label for="f-name">课程名称</label><input id="f-name" value="' + esc(c ? c.name : '') + '" placeholder="例如：数据结构与算法" /></div>' +
      '<div class="field-row"><div class="field"><label for="f-weekday">上课日</label><select id="f-weekday">' + dayOptions + '</select></div>' +
      '<div class="field"><label for="f-room">上课地点</label><input id="f-room" value="' + esc(c ? c.location : '') + '" placeholder="例如：信息楼 C408" /></div></div>' +
      '<div class="field-row"><div class="field"><label for="f-start">开始时间</label><input id="f-start" type="time" value="' + esc(c ? c.start : '08:00') + '" /></div>' +
      '<div class="field"><label for="f-end">结束时间</label><input id="f-end" type="time" value="' + esc(c ? c.end : '09:40') + '" /></div></div>' +
      '<div class="field-row"><div class="field"><label for="f-ws">起始周</label><input id="f-ws" type="number" min="1" max="' + maxW + '" value="' + esc(c ? (c.weekStart || 1) : 1) + '" /></div>' +
      '<div class="field"><label for="f-we">结束周</label><input id="f-we" type="number" min="1" max="' + maxW + '" value="' + esc(c ? (c.weekEnd || maxW) : maxW) + '" /></div></div>' +
      '<div class="field-row"><div class="field"><label for="f-parity">单双周</label><select id="f-parity"><option value="all"' + (!c || c.parity === 'all' ? ' selected' : '') + '>每周</option><option value="odd"' + (c && c.parity === 'odd' ? ' selected' : '') + '>仅单周</option><option value="even"' + (c && c.parity === 'even' ? ' selected' : '') + '>仅双周</option></select></div>' +
      '<div class="field"><label for="f-lead">提前量（分钟）</label><input id="f-lead" type="number" min="5" max="60" value="' + esc(c ? (c.leadMinutes || '') : '') + '" placeholder="默认 ' + Store.settings().leadMinutes + '" /></div></div>' +
      '<div class="field"><label for="f-teacher">任课教师</label><input id="f-teacher" value="' + esc(c ? c.teacher : '') + '" placeholder="例如：周予安" /></div>' +
      '<div class="field"><label>课程颜色</label><div class="chip-row" id="colorRow">' + colors + '</div></div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:6px" data-action="save-course">' + icon('check', 16) + (c ? '保存修改' : '添加课程') + '</button>';
    openSheet(c ? '编辑课程' : '添加课程', body);
  }

  function openExamForm(id) {
    var e = id ? Store.get().exams.filter(function (x) { return x.id === id; })[0] : null;
    editingExamId = e ? e.id : null;
    var names = courseGroups().map(function (g) { return g.name; });
    var courseOptions = names.map(function (n) {
      return '<option value="' + esc(n) + '"' + (e && e.course === n ? ' selected' : '') + '>' + esc(n) + '</option>';
    }).join('');
    var body = '' +
      '<div class="field"><label for="e-course">课程</label><select id="e-course">' + (courseOptions || '<option value="">暂无课程</option>') + '</select></div>' +
      '<div class="field-row"><div class="field"><label for="e-date">考试日期</label><input id="e-date" type="date" value="' + esc(e ? e.date : '') + '" /></div>' +
      '<div class="field"><label for="e-time">考试时间</label><input id="e-time" type="time" value="' + esc(e ? e.time : '09:00') + '" /></div></div>' +
      '<div class="field"><label for="e-loc">考试地点</label><input id="e-loc" value="' + esc(e ? e.location : '') + '" placeholder="例如：启明楼 A301" /></div>' +
      '<div class="field"><label for="e-type">类型</label><input id="e-type" value="' + esc(e ? e.type : '期末考试') + '" /></div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:6px" data-action="save-exam">' + icon('check', 16) + (e ? '保存修改' : '添加考试') + '</button>';
    openSheet(e ? '编辑考试' : '添加考试', body);
  }

  function openExamSheet(id) {
    var e = Store.get().exams.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    var prep = Store.getPrep(e.id);
    var body = '' +
      '<div class="exam-row" style="box-shadow:none">' +
      '<div class="exam-date"><div class="m">' + esc(fmtDateCN(e.date)) + '</div><div class="d">' + esc(e.time) + '</div></div>' +
      '<div class="exam-body"><div class="e-course">' + esc(e.course) + '</div><div class="e-meta">' + esc(e.location + ' · ' + e.type) + '</div></div></div>' +
      '<div class="lecture-actions" style="margin-top:14px">' +
      '<button class="btn btn-secondary" data-action="go-summary" data-course-name="' + esc(e.course) + '">' + icon('spark', 15) + '生成期末总结</button>' +
      '<button class="btn btn-quiet" data-action="edit-exam" data-id="' + esc(e.id) + '">' + icon('edit', 15) + '编辑</button>' +
      '<button class="btn btn-danger" data-action="delete-exam" data-id="' + esc(e.id) + '">' + icon('trash', 15) + '删除</button>' +
      '</div>' +
      '<div class="tip" style="margin-top:12px">' + icon('list', 13) + '<span>复习清单已完成 ' + prep.done.length + ' 项，可在「学习 → 期末总结」继续勾选。</span></div>';
    openSheet('考试详情', body);
  }

  function deriveNote(note) {
    var points = note.points || AI.extractPoints(note.text);
    if (!note.summary) note.summary = AI.summarize(note.text, 3);
    if (!note.keywords) note.keywords = AI.keywords(note.text, 8);
    note.points = points;
    if (!note.quiz) note.quiz = AI.makeQuiz(note.text, 3);
    return note;
  }

  function noteSheetBody(n) {
    var kws = (n.keywords || []).map(function (k) { return '<span class="kw">' + esc(k) + '</span>'; }).join('');
    var points = n.points || {};
    var sections = '';
    function pointGroup(title, arr, warn) {
      if (!arr || !arr.length) return '';
      return '<div class="detail-block"><div class="lbl">' + title + '</div><div class="point-list">' +
        arr.map(function (s, i) { return '<div class="point-item' + (warn ? ' warn' : '') + '"><i>' + (i + 1) + '</i><span>' + esc(s) + '</span></div>'; }).join('') +
        '</div></div>';
    }
    sections += pointGroup('概念与定义', points.concepts, false);
    sections += pointGroup('公式与方法', points.formulas, false);
    sections += pointGroup('重点与考点', points.exams, true);
    sections += pointGroup('作业与任务', points.tasks, false);
    var quiz = (n.quiz || []).map(function (q, i) {
      return '<div class="quiz-card"><div class="q"><b>Q' + (i + 1) + '</b> ' + esc(q.question) + '</div><div class="a">答案：' + esc(q.answer) + '</div><div class="quiz-actions"><button class="mini-btn quiet" data-action="toggle-quiz">显示答案</button></div></div>';
    }).join('');
    var rs = reviewState(n.courseId);
    var attachBlock = '';
    if (n.attachments && n.attachments.length) {
      attachBlock = '<div class="detail-block"><div class="lbl">附件</div><div class="attach-list">' +
        n.attachments.map(function (a) {
          return '<div class="attach-row"><span>' + esc(a.name) + '</span>' +
            '<button class="mini-btn quiet" data-action="open-attachment" data-id="' + esc(a.id) + '" data-name="' + esc(a.name) + '">打开/下载</button></div>';
        }).join('') + '</div></div>';
    }
    return '' +
      '<h3 style="margin-top:2px">' + esc(n.courseName) + (n.manual ? '<span class="tag">手写</span>' : '') + '</h3>' +
      '<div class="meta">' + esc(n.date + ' ' + (n.start || '') + ' · 听取 ' + (n.duration || 0) + ' 分钟') + ' · ' + esc(rs.text) + '</div>' +
      '<div class="detail-block"><div class="lbl">摘要</div><p>' + esc(n.summary || '') + '</p></div>' +
      '<div class="detail-block"><div class="lbl">关键词</div><div class="kw-row">' + (kws || '<span class="kw neutral">暂无</span>') + '</div></div>' +
      sections +
      (quiz ? '<div class="detail-block"><div class="lbl">挖空小测</div>' + quiz + '</div>' : '') +
      '<div class="detail-block"><div class="lbl">课堂原文</div><p class="note-raw">' + esc(n.text) + '</p></div>' +
      attachBlock +
      '<div class="lecture-actions" style="margin-top:16px;flex-wrap:wrap">' +
      '<button class="btn btn-secondary" data-action="edit-note" data-id="' + esc(n.id) + '">' + icon('edit', 15) + '编辑</button>' +
      '<button class="btn btn-quiet" data-action="goto-listen" data-course-id="' + esc(n.courseId || '') + '">' + icon('mic', 15) + '再听一节</button>' +
      '<button class="btn btn-quiet" data-action="start-review" data-course-id="' + esc(n.courseId || '') + '">' + icon('book', 15) + '课前复习</button>' +
      '<button class="btn btn-danger" data-action="delete-note" data-id="' + esc(n.id) + '">' + icon('trash', 15) + '删除</button>' +
      '</div>';
  }

  function openNoteSheet(id) {
    var n = Store.get().notes.filter(function (x) { return x.id === id; })[0];
    if (!n) return;
    openSheet('课后重温卡', noteSheetBody(n));
  }

  function openNoteForm(noteId, courseId) {
    var note = noteId ? Store.get().notes.filter(function (x) { return x.id === noteId; })[0] : null;
    editingNoteId = note ? note.id : null;
    editingOriginalSummary = note ? (note.summary || '') : '';
    noteAttachBuf = note && Array.isArray(note.attachments) ? note.attachments.slice() : [];
    var groups = courseGroups();
    var selected = '';
    if (note) {
      var noteGroup = groupById(note.courseId) || groups.filter(function (g) { return g.name === note.courseName; })[0];
      selected = noteGroup ? noteGroup.id : (note.courseId || '');
    } else {
      selected = courseId || (groups[0] ? groups[0].id : '');
    }
    var options = groups.map(function (g) {
      return '<option value="' + esc(g.id) + '"' + (g.id === selected ? ' selected' : '') + '>' + esc(g.name + (g.teacher ? ' · ' + g.teacher : '')) + '</option>';
    }).join('');
    var body = '' +
      '<div class="field"><label for="n-course">课程</label><select id="n-course">' + (options || '<option value="">暂无课程</option>') + '</select></div>' +
      '<div class="field-row"><div class="field"><label for="n-date">日期</label><input id="n-date" type="date" value="' + esc(note ? note.date : todayISO(nowDate())) + '" /></div>' +
      '<div class="field"><label for="n-duration">时长（分钟）</label><input id="n-duration" type="number" min="0" max="300" value="' + esc(note ? note.duration : 45) + '" /></div></div>' +
      '<div class="field"><label for="n-text">课堂内容 / 手写笔记（可选，留空也能保存）</label><textarea id="n-text" placeholder="把课堂要点写在这里，保存后会自动生成关键词、重点与小测（可留空）">' + esc(note ? note.text : '') + '</textarea></div>' +
      '<div class="field"><label for="n-summary">摘要（可选，留空由 AI 生成）</label><textarea id="n-summary" style="min-height:72px" placeholder="可手动修改摘要">' + esc(note ? note.summary : '') + '</textarea></div>' +
      '<div class="field"><label>附件（PPT / 文档 / 图片）</label><div id="noteAttachList" class="attach-list"></div>' +
      '<label class="mini-btn quiet" style="display:inline-block;margin-top:6px">添加附件<input type="file" id="noteFile" accept=".ppt,.pptx,.doc,.docx,.pdf,.txt,image/*" hidden /></label></div>' +
      '<div class="tip" style="margin-bottom:12px">' + icon('info', 13) + '<span>保存后会重新提取关键词与重点；你手动填写的摘要会保留。识别错的原文可直接在这里改。</span></div>' +
      '<button class="btn btn-primary btn-block" data-action="save-note">' + icon('check', 16) + (note ? '保存修改' : '保存笔记') + '</button>';
    openSheet(note ? '编辑笔记' : '手写笔记', body);
    renderNoteAttachList();
  }

  function renderNoteAttachList() {
    var box = document.getElementById('noteAttachList');
    if (!box) return;
    box.innerHTML = noteAttachBuf.length ? noteAttachBuf.map(function (a) {
      return '<div class="attach-row"><span>' + esc(a.name) + '</span>' +
        '<button class="mini-btn quiet danger" data-action="del-note-attach" data-id="' + esc(a.id) + '">移除</button></div>';
    }).join('') : '<div class="muted-text">暂无附件</div>';
  }

  function openReviewSheet(courseId) {
    var g = groupById(courseId);
    if (!g) { toast('请选择课程'); return; }
    var notes = Store.notesOfCourse(g.id, g.name);
    if (!notes.length) { toast('《' + g.name + '》还没有课堂笔记，先听一节课'); return; }
    var n = notes[0];
    var kws = (n.keywords || []).slice(0, 6).map(function (k) { return '<span class="kw">' + esc(k) + '</span>'; }).join('');
    var quiz = (n.quiz && n.quiz.length ? n.quiz : AI.makeQuiz(n.text, 3)).map(function (q, i) {
      return '<div class="quiz-card"><div class="q"><b>Q' + (i + 1) + '</b> ' + esc(q.question) + '</div><div class="a">答案：' + esc(q.answer) + '</div><div class="quiz-actions"><button class="mini-btn quiet" data-action="toggle-quiz">显示答案</button></div></div>';
    }).join('');
    var rs = reviewState(g.id);
    var r = Store.reviewOf(g.id);
    var body = '' +
      '<div class="review-status"><div><b>' + esc(rs.text) + '</b><span>当前阶段 ' + Math.min(Number(r && r.stage) || 0, 3) + '/3 · 下次 ' + (r && r.nextReviewAt ? esc(fmtDateCN(r.nextReviewAt)) : '完成后生成') + '</span></div>' +
      '<span class="kw">' + (r ? ('已复习 ' + r.count + ' 次') : '首次复习') + '</span></div>' +
      '<div class="detail-block" style="margin-top:0"><div class="lbl">上次课讲了什么</div><p>' + esc(n.summary || '') + '</p></div>' +
      '<div class="detail-block"><div class="lbl">记忆锚点</div><div class="kw-row">' + kws + '</div></div>' +
      '<div class="detail-block"><div class="lbl">3 道挖空小测</div>' + quiz + '</div>' +
      '<button class="btn btn-secondary btn-block" style="margin-top:12px" data-action="ai-review" data-course-id="' + esc(g.id) + '">' + icon('spark', 15) + 'AI 精炼摘要与出题</button>' +
      '<button class="btn btn-primary btn-block" style="margin-top:14px" data-action="finish-review" data-course-id="' + esc(g.id) + '">' + icon('check', 16) + '我复习完了，安排下次</button>' +
      '<div class="tip" style="margin-top:12px">' + icon('refresh', 13) + '<span>完成后按 1 / 3 / 7 / 15 天间隔安排下一次复习，逾期课程会出现在首页待复习。</span></div>';
    openSheet('课前复习 · ' + g.name, body);
  }

  var PERIOD_TIMES = [
    ['08:00', '08:45'], ['08:55', '09:40'], ['10:00', '10:45'], ['10:55', '11:40'],
    ['14:00', '14:45'], ['14:55', '15:40'], ['16:00', '16:45'], ['16:55', '17:40'],
    ['19:00', '19:45'], ['19:55', '20:40'], ['20:50', '21:35'], ['21:45', '22:30']
  ];

  function periodToTime(line) {
    var m = String(line || '').match(/(?:第)?\s*(\d{1,2})\s*(?:[-~—至到,、]\s*(\d{1,2}))?\s*(?:大节|小节|节)/);
    if (!m) return null;
    var a = parseInt(m[1], 10);
    var b = parseInt(m[2] || m[1], 10);
    if (!(a >= 1 && a <= 12) || !(b >= a && b <= 12)) return null;
    var st = PERIOD_TIMES[a - 1], en = PERIOD_TIMES[b - 1];
    if (!st || !en) return null;
    return { start: st[0], end: en[1] };
  }

  function parseImport(text) {
    var items = [];
    text.split('\n').forEach(function (line) {
      if (!line.trim()) return;
      if (/课表|课程表/.test(line) && !/(?:周|星期|礼拜)[一二三四五六日天]/.test(line) && !/\d{1,2}[:：]\d{2}/.test(line)) return;
      var parts = line.split(/[|｜\t]/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (parts.length < 3) parts = line.split(/[,，]/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (parts.length < 3) {
        var loose = parseLooseLine(line);
        if (!loose) { items.push({ raw: line, status: 'invalid', reason: '字段不足' }); return; }
        parts = loose.split('|').map(function (x) { return x.trim(); }).filter(Boolean);
      }
      var name = parts[0];
      var wd = parseWeekday(parts[1] || '');
      if (!wd) wd = parseWeekday(line);
      var timeField = parts[2] || line;
      var m = timeField.match(/(\d{1,2}[:：]\d{2})\s*[-~—至到]\s*(\d{1,2}[:：]\d{2})/);
      var startStr = m ? m[1].replace('：', ':') : '';
      var endStr = m ? m[2].replace('：', ':') : '';
      if (!startStr) {
        var pt = periodToTime(timeField) || periodToTime(line);
        if (pt) { startStr = pt.start; endStr = pt.end; }
      }
      if (!wd || !startStr) { items.push({ raw: line, status: 'invalid', reason: '缺周几或时间（可写 周一 / 第1-2节 / 08:00-09:40）' }); return; }
      var weekRaw = parts[5] || '';
      var wm = weekRaw.match(/(\d{1,2})\s*[-~—至到]\s*(\d{1,2})\s*周/);
      var weekStart = wm ? Number(wm[1]) : 1;
      var weekEnd = wm ? Number(wm[2]) : Store.totalWeeks();
      var parity = /双周/.test(weekRaw) ? 'even' : /单周/.test(weekRaw) ? 'odd' : 'all';
      var item = {
        name: name, weekday: wd, start: startStr, end: endStr,
        location: parts[3] || '地点待定', teacher: parts[4] || '待定',
        weekStart: weekStart, weekEnd: weekEnd, parity: parity,
        status: 'new', reason: ''
      };
      var dup = Store.activeCourses().some(function (x) {
        return x.name === name && Number(x.weekday) === wd && (x.teacher || '') === (item.teacher || '');
      });
      if (dup) { item.status = 'duplicate'; item.reason = '同日同名课程已存在'; }
      else {
        var clash = Store.activeCourses().some(function (x) {
          if (Number(x.weekday) !== wd) return false;
          var ws = Number(x.weekStart) || 1, we = Number(x.weekEnd) || Store.totalWeeks();
          if (weekEnd < ws || we < weekStart) return false;
          var a1 = Store.parseTime(item.start), a2 = Store.parseTime(item.end);
          var b1 = Store.parseTime(x.start), b2 = Store.parseTime(x.end);
          return a1 < b2 && a2 > b1;
        });
        if (clash) { item.status = 'conflict'; item.reason = '与现有课程时间重叠'; }
      }
      items.push(item);
    });
    return items;
  }

  function parseWeekday(raw) {
    var s = String(raw || '').replace(/\s/g, '');
    if (/^[1-7]$/.test(s)) return Number(s);
    var map = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '日': 7, '天': 7 };
    var m = s.match(/(?:周|星期|礼拜)([一二三四五六日天1-7])/);
    if (!m) m = s.match(/^([一二三四五六日天])$/);
    if (!m) return 0;
    return map[m[1]] || Number(m[1]) || 0;
  }

  function importPreviewHTML() {
    var stat = { new: 0, duplicate: 0, conflict: 0, invalid: 0 };
    var rows = pendingImports.map(function (it) {
      stat[it.status] += 1;
      var statusText = { 'new': '新增', 'duplicate': '重复', 'conflict': '冲突', 'invalid': '无效' }[it.status];
      return '<div class="preview-row ' + it.status + '">' +
        '<div class="preview-main"><b>' + esc(it.name || it.raw) + '</b>' +
        '<span>' + esc(it.status === 'invalid' ? (it.reason || '无法解析') : ('周' + weekdayName(it.weekday) + ' ' + it.start + '-' + it.end + ' · ' + it.location + ' · 第' + it.weekStart + '-' + it.weekEnd + '周' + (it.parity === 'odd' ? ' 单周' : it.parity === 'even' ? ' 双周' : ''))) + '</span></div>' +
        '<span class="status-tag ' + it.status + '">' + statusText + '</span></div>';
    }).join('');
    return '<div class="preview-summary">新增 ' + stat.new + ' · 重复 ' + stat.duplicate + ' · 冲突 ' + stat.conflict + ' · 无效 ' + stat.invalid + '</div>' +
      '<div class="preview-list">' + rows + '</div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:14px" data-action="confirm-import"' + (stat.new ? '' : ' disabled') + '>' + icon('check', 16) + '确认导入 ' + stat.new + ' 门课程</button>' +
      '<button class="btn btn-quiet btn-block" style="margin-top:8px" data-action="open-import">返回修改</button>';
  }

  var ocrFile = null;
  var ocrBusy = false;

  function setOCRStatus(text, progress) {
    var el = document.getElementById('ocrStatus');
    if (!el) return;
    el.innerHTML = esc(text) + (progress != null ? '<div class="ocr-progress"><i style="width:' + Math.round(Math.max(0, Math.min(1, progress)) * 100) + '%"></i></div>' : '');
  }

  function normalizeCSV(text) {
    var lines = text.replace(/^\uFEFF/, '').split(/\n/);
    if (lines.length && /课程|科目|名称/.test(lines[0]) && /周|时间|地点/.test(lines[0])) lines.shift();
    return lines.join('\n').trim();
  }

  function importTextFile(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result || '');
      if (/\.ics$/i.test(file.name)) {
        var rows = parseICS(text);
        if (!rows.length) { toast('未在日历文件中识别到课程'); return; }
        pendingImports = parseImport(rows.join('\n'));
        openSheet('导入预览', importPreviewHTML());
        return;
      }
      text = normalizeCSV(text);
      var ta = document.getElementById('importText');
      if (ta) ta.value = text;
      pendingImports = parseImport(text);
      if (pendingImports.length) openSheet('导入预览', importPreviewHTML());
      else toast('没有识别到有效课程，请检查文件内容');
    };
    reader.readAsText(file);
  }

  function importImageFile(file) {
    ocrFile = file;
    var reader = new FileReader();
    reader.onload = function () {
      var box = document.getElementById('ocrBox');
      var img = document.getElementById('ocrPreview');
      if (box) box.classList.remove('hidden');
      if (img) img.src = String(reader.result);
      var ai = !!(global.Qwen && global.Qwen.canTry && global.Qwen.canTry());
      var tip = document.getElementById('ocrModeTip');
      if (tip) tip.textContent = ai
        ? '将优先用 AI 看图识别（更准）；AI 失败时自动改用本地识别。'
        : '这个页面没有可用的千问通道，识别会很吃力。建议先在「我的 → 千问 AI」填一个 Key。';
      setOCRStatus('照片已载入。点击「开始识别」。' + (ai ? '' : '首次使用需联网下载中文识别模型。'), 0);
    };
    reader.readAsDataURL(file);
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('加载失败: ' + src)); };
      document.head.appendChild(s);
    });
  }

  function assetURL(path) {
    try { return new URL(path, global.location.href).href; } catch (e) { return path; }
  }

  function ensureTesseract() {
    if (global.Tesseract) return Promise.resolve(global.Tesseract);
    return loadScript(assetURL('assets/vendor/tesseract.min.js'))
      .catch(function () { return loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'); })
      .then(function () {
        if (!global.Tesseract) throw new Error('OCR 组件未就绪');
        return global.Tesseract;
      });
  }

  function readFileDataURL(file) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(String(fr.result)); };
      fr.onerror = function () { reject(new Error('读取图片失败')); };
      fr.readAsDataURL(file);
    });
  }

  function preprocessImage(dataUrl) {
    return new Promise(function (resolve) {
      var im = new Image();
      im.onload = function () {
        try {
          var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
          var scale = Math.min(3, Math.max(1, 2000 / Math.max(w, h)));
          var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
          var cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cw, ch);
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(im, 0, 0, cw, ch);
          var img = ctx.getImageData(0, 0, cw, ch), d = img.data;
          var n = cw * ch, gray = new Uint8Array(n), i, x, y, g;
          for (i = 0; i < n; i++) {
            g = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
            gray[i] = g > 255 ? 255 : g < 0 ? 0 : g;
          }
          var win = Math.max(6, Math.round(Math.min(cw, ch) / 45));
          var iw = cw + 1;
          var integral = new Float64Array(iw * (ch + 1));
          for (y = 0; y < ch; y++) {
            var rowSum = 0;
            for (x = 0; x < cw; x++) {
              rowSum += gray[y * cw + x];
              integral[(y + 1) * iw + (x + 1)] = integral[y * iw + (x + 1)] + rowSum;
            }
          }
          var K = 0.15;
          for (y = 0; y < ch; y++) {
            var y1 = y - win < 0 ? 0 : y - win, y2 = y + win + 1 > ch ? ch : y + win + 1;
            for (x = 0; x < cw; x++) {
              var x1 = x - win < 0 ? 0 : x - win, x2 = x + win + 1 > cw ? cw : x + win + 1;
              var area = (x2 - x1) * (y2 - y1);
              var sum = integral[y2 * iw + x2] - integral[y1 * iw + x2] - integral[y2 * iw + x1] + integral[y1 * iw + x1];
              var v = gray[y * cw + x];
              var bin = v * area <= sum * (1 - K) ? 0 : 255;
              var p = (y * cw + x) * 4;
              d[p] = d[p + 1] = d[p + 2] = bin; d[p + 3] = 255;
            }
          }
          ctx.putImageData(img, 0, 0);
          var colInk = new Uint32Array(cw), rowInk = new Uint32Array(ch);
          for (y = 0; y < ch; y++) {
            var base = y * cw;
            for (x = 0; x < cw; x++) { if (d[(base + x) * 4] < 128) { colInk[x]++; rowInk[y]++; } }
          }
          function detectLines(ink, span, ratio) {
            var marks = [], i2, groups = [], cur = [];
            for (i2 = 0; i2 < ink.length; i2++) { if (ink[i2] > span * ratio) marks.push(i2); }
            marks.forEach(function (v2) { if (!cur.length || v2 - cur[cur.length - 1] <= 2) cur.push(v2); else { groups.push(cur); cur = [v2]; } });
            if (cur.length) groups.push(cur);
            return groups.map(function (g2) { return Math.round((g2[0] + g2[g2.length - 1]) / 2); });
          }
          resolve({
            url: cv.toDataURL('image/png'),
            color: dataUrl,
            gridX: detectLines(colInk, ch, 0.55),
            gridY: detectLines(rowInk, cw, 0.55)
          });
        } catch (e) { resolve({ url: dataUrl, color: dataUrl, gridX: [], gridY: [] }); }
      };
      im.onerror = function () { resolve({ url: dataUrl, color: dataUrl, gridX: [], gridY: [] }); };
      im.src = dataUrl;
    });
  }

  function aiVisionCourses(dataUrl) {
    if (!global.Qwen) return Promise.reject(new Error('AI 未就绪'));
    var prompt = '这是一张课程表图片。请提取图中所有课程，只输出 JSON 数组，不要任何解释或代码块标记。' +
      '每项字段：name(课程名，去掉教师/周次/学分等噪声)、weekday(1-7，周一到周日)、start(HH:MM)、end(HH:MM)、' +
      'location(教室，没有就空字符串)、weekStart(起始周，默认1)、weekEnd(结束周，没有就16)、parity("all"/"odd"/"even")。' +
      '同一格有多门课要分别列出；看不清的字段留空，不要编造。';
    var messages = [
      { role: 'system', content: '你是课程表识别助手，只返回严格 JSON 数组。' },
      { role: 'user', content: [{ type: 'image_url', image_url: { url: dataUrl } }, { type: 'text', text: prompt }] }
    ];
    return withTimeout(global.Qwen.chat(messages, { model: 'qwen3-vl-plus', temperature: 0.1, maxTokens: 2400 }), 60000, 'AI 识别');
  }

  function ocrWithTesseract(canvas, totalWeeks) {
    var urls = [canvas.url];
    if (canvas.color && canvas.color !== canvas.url) urls.push(canvas.color);
    var idx = 0;
    function attempt() {
      setOCRStatus('正在加载识别组件…', 0.12);
      return ensureTesseract().then(function (T) {
        return recognizeWithFallback(T, urls[idx]);
      }).then(function (res) {
        var data = (res && res.data) || {};
        var text = data.text || '';
        var items = [];
        try { if (data.words && data.words.length) items = global.OCR.parseWords(data.words, { totalWeeks: totalWeeks, gridX: canvas.gridX, gridY: canvas.gridY }); } catch (e) { items = []; }
        if (!items.length) { try { items = global.OCR.parseCourses(text, { totalWeeks: totalWeeks }); } catch (e2) { items = []; } }
        if (!items.length && idx + 1 < urls.length) { idx++; return attempt(); }
        return { items: items, text: text };
      });
    }
    return attempt();
  }

  function importStatusOf(items) {
    return items.map(function (it) {
      it.status = 'new'; it.reason = '';
      var dup = Store.activeCourses().some(function (x) {
        return x.name === it.name && Number(x.weekday) === Number(it.weekday) && (x.teacher || '') === (it.teacher || '');
      });
      if (dup) { it.status = 'duplicate'; it.reason = '同日同名课程已存在'; return it; }
      var clash = Store.activeCourses().some(function (x) {
        if (Number(x.weekday) !== Number(it.weekday)) return false;
        var ws = Number(x.weekStart) || 1, we = Number(x.weekEnd) || Store.totalWeeks();
        if (it.weekEnd < ws || we < it.weekStart) return false;
        var a1 = Store.parseTime(it.start), a2 = Store.parseTime(it.end), b1 = Store.parseTime(x.start), b2 = Store.parseTime(x.end);
        return a1 < b2 && a2 > b1;
      });
      if (clash) { it.status = 'conflict'; it.reason = '与现有课程时间重叠'; }
      return it;
    });
  }

  function withTimeout(promise, ms, label) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var tid = setTimeout(function () { if (!done) { done = true; reject(new Error(label + '超时')); } }, ms);
      promise.then(function (v) { if (!done) { done = true; clearTimeout(tid); resolve(v); } },
        function (e) { if (!done) { done = true; clearTimeout(tid); reject(e); } });
    });
  }

  function recognizeWithFallback(T, imageUrl) {
    var sources = [
      { name: '云端', langPath: 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/chi_sim/4.0.0_best_int', workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js' },
      { name: '本地', langPath: assetURL('assets/tessdata/'), workerPath: assetURL('assets/vendor/worker.min.js') }
    ];
    var idx = 0;
    function attempt() {
      if (idx >= sources.length) return Promise.reject(new Error('识别模型加载失败，可能网络受限'));
      var src = sources[idx++], worker = null;
      setOCRStatus('正在加载识别模型（' + src.name + '）…', 0.18);
      var p = T.createWorker('chi_sim', 1, {
        workerPath: src.workerPath,
        corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',
        langPath: src.langPath,
        workerBlobURL: true,
        logger: function (m) { if (m && m.status) setOCRStatus('识别中（' + src.name + '）：' + m.status, 0.2 + 0.7 * (m.progress || 0)); }
      }).then(function (w) {
        worker = w;
        var setp = w.setParameters ? w.setParameters({ tessedit_pageseg_mode: '11', preserve_interword_spaces: '1', user_defined_dpi: '300' }) : Promise.resolve();
        return Promise.resolve(setp).then(function () { return w.recognize(imageUrl); });
      }).then(function (res) {
        return worker ? worker.terminate().then(function () { return res; }) : res;
      });
      return withTimeout(p, 55000, src.name).catch(function () {
        try { if (worker) worker.terminate(); } catch (e) {}
        return attempt();
      });
    }
    return attempt();
  }

  function runOCRLocal() {
    if (ocrBusy) { toast('正在识别，请稍候'); return; }
    if (!ocrFile) { toast('请先选择一张课表照片'); return; }
    ocrBusy = true;
    var totalWeeks = Store.totalWeeks();
    setOCRStatus('正在读取照片…', 0.02);
    readFileDataURL(ocrFile).then(function (dataUrl) {
      setOCRStatus('正在优化图片…', 0.06);
      return preprocessImage(dataUrl);
    }).then(function (canvas) {
      return ocrWithTesseract(canvas, totalWeeks);
    }).then(function (res) {
      ocrBusy = false;
      finishOCR((res && res.items) || [], (res && res.text) || '', '本地识别');
    }).catch(function (e) {
      ocrBusy = false;
      setOCRStatus('识别失败：' + ((e && e.message) || '未知错误'), 0);
      toast('本地识别没成功，可以先手填或用文本导入');
    });
  }

  function meScrollToQwen() {
    setTimeout(function () {
      var el = document.getElementById('qwenKey');
      if (!el) return;
      try { el.scrollIntoView({ block: 'center' }); } catch (e) {}
      try { el.focus(); } catch (e2) {}
    }, 260);
  }

  function runOCR() {
    if (ocrBusy) { toast('正在识别，请稍候'); return; }
    if (!ocrFile) { toast('请先选择一张课表照片'); return; }
    ocrBusy = true;
    var totalWeeks = Store.totalWeeks();
    var useAI = !!(global.Qwen && global.Qwen.canTry && global.Qwen.canTry());
    if (!useAI) {
      ocrBusy = false;
      openSheet('照片识别需要一个 AI 通道',
        '<div class="tip" style="margin-bottom:10px">' + icon('info', 13) + '<span>现在这个页面上没有可用的千问通道（没填 Key，也没有代理地址），点「开始识别」只会一直转圈。</span></div>' +
        '<div class="help" style="margin-bottom:12px">最稳的做法：去阿里云百炼控制台申请一个 DashScope Key（有免费额度），粘到「我的 → 千问 AI → 通义千问 API Key」。Key 只存本机，浏览器直连千问，不经过任何中间服务器，也不用部署代理。</div>' +
        '<button class="btn btn-primary btn-block" data-action="goto-qwen-setting">去填 Key</button>' +
        '<button class="btn btn-quiet btn-block" style="margin-top:8px" data-action="ocr-local-only">仍然用本地识别（较慢、准确率低）</button>');
      return;
    }
    setOCRStatus('正在读取照片…', 0.02);
    readFileDataURL(ocrFile).then(function (dataUrl) {
      setOCRStatus('正在优化图片…', 0.06);
      var aiUrlP = new Promise(function (res) { compressImageDataURL(dataUrl, res); });
      return Promise.all([preprocessImage(dataUrl), aiUrlP]);
    }).then(function (pack) {
      var canvas = pack[0], aiUrl = pack[1];
      if (!useAI) return ocrWithTesseract(canvas, totalWeeks).then(function (r) { r.source = '本地识别'; return r; });
      setOCRStatus('正在用 AI 看图识别…', 0.1);
      return aiVisionCourses(aiUrl).then(function (txt) {
        return { items: global.OCR.parseAIJSON(txt) };
      }).then(function (r) {
        if (r.items && r.items.length) { r.source = 'AI 识别'; r.text = ''; return r; }
        setOCRStatus('AI 没读到课程，改用本地识别…', 0.12);
        return ocrWithTesseract(canvas, totalWeeks).then(function (r2) { r2.source = '本地识别'; return r2; });
      }).catch(function () {
        setOCRStatus('AI 识别不可用，改用本地识别…', 0.12);
        return ocrWithTesseract(canvas, totalWeeks).then(function (r2) { r2.source = '本地识别'; return r2; });
      });
    }).then(function (res) {
      ocrBusy = false;
      finishOCR((res && res.items) || [], (res && res.text) || '', (res && res.source) || '本地识别');
    }).catch(function (err) {
      ocrBusy = false;
      setOCRStatus('识别失败：' + ((err && err.message) || err) + '。请重试，或改用文件/粘贴导入。', null);
    });
  }

  function finishOCR(items, text, source) {
    var totalWeeks = Store.totalWeeks();
    (function () {
      var serialized = items.map(function (it) {
        var wk = '第' + (it.weekStart || 1) + '-' + (it.weekEnd || totalWeeks) + '周';
        return [it.name, '周' + weekdayName(it.weekday), it.start + '-' + it.end, it.location, it.teacher || '待定', wk].join(' | ');
      }).join('\n');
      var ta = document.getElementById('importText');
      if (ta) ta.value = serialized || text;
      if (!items.length) {
        setOCRStatus('识别完成，但没能拆出课程。请换更清晰、端正的照片，或直接在下方文本框里修改。', 1);
        toast('未解析出课程，请核对文本');
        return;
      }
      pendingImports = importStatusOf(items);
      setOCRStatus('已用' + source + '识别 ' + items.length + ' 门课程，已生成预览，请核对后确认导入。', 1);
      openSheet('照片识别结果 · ' + items.length + ' 门', importPreviewHTML());
      toast('识别到 ' + items.length + ' 门课程');
    })();
  }

  function parseICS(text) {
    var lines = text.replace(/\r/g, '').split('\n');
    var events = [];
    var cur = null;
    lines.forEach(function (line) {
      if (/^BEGIN:VEVENT/.test(line)) cur = {};
      else if (/^END:VEVENT/.test(line)) { if (cur) events.push(cur); cur = null; }
      else if (cur) {
        var m = line.match(/^(SUMMARY|LOCATION|DTSTART|DTEND|RRULE)[;:](.*)$/);
        if (!m) return;
        if (m[1] === 'SUMMARY') cur.summary = m[2];
        else if (m[1] === 'LOCATION') cur.location = m[2];
        else if (m[1] === 'DTSTART') cur.dtstart = m[2];
        else if (m[1] === 'DTEND') cur.dtend = m[2];
        else if (m[1] === 'RRULE') cur.rrule = m[2];
      }
    });
    return events.map(function (e) {
      var m = (e.dtstart || '').match(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/);
      if (!m) return null;
      var d = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10), parseInt(m[4], 10), parseInt(m[5], 10));
      var start = pad(parseInt(m[4], 10)) + ':' + pad(parseInt(m[5], 10));
      var em = (e.dtend || '').match(/T(\d{2})(\d{2})/);
      var end = em ? (pad(parseInt(em[1], 10)) + ':' + pad(parseInt(em[2], 10))) : start;
      var weeks = '1-16周';
      var cm = (e.rrule || '').match(/COUNT=(\d+)/);
      if (cm) weeks = '1-' + cm[1] + '周';
      return [e.summary || '未命名课程', '周' + weekdayName(Store.weekdayOf(d)), start + '-' + end, e.location || '地点待定', '', weeks].join(' | ');
    }).filter(Boolean);
  }

  function parseLooseLine(line) {
    var wdMatch = line.match(/(?:周|星期|礼拜)([一二三四五六日天])/);
    var timeMatch = line.match(/(\d{1,2})[:：](\d{2})\s*[-~—至到]\s*(\d{1,2})[:：](\d{2})/);
    if (!wdMatch) return null;
    if (!timeMatch) {
      var pt = periodToTime(line);
      if (!pt) return null;
      timeMatch = [pt.start + '-' + pt.end, pt.start.split(':')[0], pt.start.split(':')[1], pt.end.split(':')[0], pt.end.split(':')[1]];
    }
    var weeks = '1-16周';
    var wm = line.match(/(\d{1,2})\s*[-~—至到]\s*(\d{1,2})\s*周/);
    if (wm) weeks = wm[1] + '-' + wm[2] + '周';
    if (/单周/.test(line)) weeks += '单周';
    else if (/双周/.test(line)) weeks += '双周';
    var locMatch = line.match(/([\u4e00-\u9fa5A-Za-z]{2,10}?(?:楼|馆|室|厅|中心|校区)[A-Za-z0-9\-]*)\s*$/);
    var loc = locMatch ? locMatch[1].trim() : '地点待定';
    var name = line
      .replace(/(?:周|星期|礼拜)[一二三四五六日天]/g, '')
      .replace(/\d{1,2}[:：]\d{2}\s*[-~—至到]\s*\d{1,2}[:：]\d{2}/g, '')
      .replace(/\d{1,2}\s*[-~—至到]\s*\d{1,2}\s*周/g, '')
      .replace(/单周|双周/g, '');
    if (locMatch) name = name.replace(locMatch[1], ' ');
    name = name.replace(/[|,，;；\t]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!name) return null;
    var start = pad(parseInt(timeMatch[1], 10)) + ':' + timeMatch[2];
    var end = pad(parseInt(timeMatch[3], 10)) + ':' + timeMatch[4];
    return [name.slice(0, 40), '周' + wdMatch[1], start + '-' + end, loc, '待定', weeks].join(' | ');
  }

  function openImportSheet() {
    var sample = '高等数学 A | 周一 | 08:00-09:40 | 启明楼 A301 | 陈立衡 | 1-16周\n设计思维工作坊 | 周六 | 10:00-11:40 | 求是楼 E201 | 苏景行 | 1-16周';
    var body = '' +
      '<div class="import-source">' +
      '<label class="import-tile">' + icon('upload', 20) + '<b>文件导入</b><span>TXT / CSV / ICS 课表文件</span>' +
      '<input type="file" id="importFile" accept=".txt,.csv,.ics,text/plain,text/csv,text/calendar" class="file-cover" /></label>' +
      '<label class="import-tile">' + icon('image', 20) + '<b>照片导入</b><span>课表截图，识别后可校对</span>' +
      '<input type="file" id="importImage" accept="image/*" class="file-cover" /></label>' +
      '</div>' +
      '<div class="ocr-box hidden" id="ocrBox">' +
      '<img id="ocrPreview" alt="课表照片预览" />' +
      '<div class="ocr-status" id="ocrStatus"></div>' +
      '<button class="btn btn-secondary btn-block" style="margin-top:8px" data-action="ocr-image">' + icon('spark', 15) + '开始识别</button>' +
      '<div class="help" id="ocrModeTip" style="margin-top:6px"></div>' +
      '</div>' +
      '<div class="field" style="margin-top:12px"><label for="importText">课程文本（可直接粘贴或修改）</label>' +
      '<textarea id="importText" placeholder="' + esc(sample) + '"></textarea>' +
      '<div class="help">照片识别只抽取「课程名 / 周几 / 时间 / 地点 / 周次」，识别后直接生成预览；也可每行手填：课程名 | 周几 | 开始-结束 | 地点。</div></div>' +
      '<button class="btn btn-primary btn-block" data-action="preview-import">' + icon('search', 16) + '解析并预览</button>';
    openSheet('导入课表', body);
  }

  function applyImportedData(text) {
    var data;
    try { data = JSON.parse(text); } catch (e) { toast('JSON 格式有误，导入失败'); return false; }
    if (!data || typeof data !== 'object' || (!data.courses && !data.notes && !data.exams && !data.version)) {
      toast('这不是自律我最棒导出的数据，已取消导入');
      return false;
    }
    Store.replace(data);
    ensureDerived();
    listenCourseId = '';
    summaryCourseId = '';
    noteFilterCourseId = '';
    selectedWeek = currentWeek();
    selectedDay = nowWeekday();
    closeSheet();
    render();
    toast('数据已导入');
    return true;
  }

  function openImportDataSheet() {
    var body = '' +
      '<div class="field"><label for="importJson">粘贴 JSON 数据</label><textarea id="importJson" placeholder="粘贴此前「导出学习数据」得到的 JSON"></textarea></div>' +
      '<div class="field"><label for="importJsonFile">或选择文件</label><input id="importJsonFile" type="file" accept="application/json,.json" /></div>' +
      '<button class="btn btn-primary btn-block" data-action="import-data">' + icon('upload', 16) + '导入并覆盖当前数据</button>';
    openSheet('导入学习数据', body);
  }

  function openOnboarding() {
    var p = Store.get().profile;
    var term = Store.get().term;
    var body = '' +
      '<div class="onboard-hero">' + icon('spark', 26) + '<h3>欢迎使用自律我最棒</h3><p>先把学期信息定下来，自律我最棒才能按周次判断哪门课这周要上。</p></div>' +
      '<div class="field"><label for="o-name">你的名字</label><input id="o-name" value="' + esc(p.name) + '" placeholder="请输入姓名" /></div>' +
      '<div class="field-row"><div class="field"><label for="o-school">学校</label><input id="o-school" value="' + esc(p.school) + '" /></div>' +
      '<div class="field"><label for="o-major">专业</label><input id="o-major" value="' + esc(p.major) + '" /></div></div>' +
      '<div class="field-row"><div class="field"><label for="o-start">学期开始（周一）</label><input id="o-start" type="date" value="' + esc(term.start) + '" /></div>' +
      '<div class="field"><label for="o-weeks">总周数</label><input id="o-weeks" type="number" min="8" max="30" value="' + esc(term.totalWeeks) + '" /></div></div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:6px" data-action="finish-onboarding" data-mode="empty">' + icon('check', 16) + '开始使用（空课表，自己添加）</button>' +
      '<div class="tip" style="margin-top:12px">' + icon('shield', 13) + '<span>所有数据只保存在本机。之后可在「我的 → 编辑资料」随时修改。</span></div>';
    openSheet('开始设置 · 学期信息', body);
  }

  function startCameraCapture(cb) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('当前浏览器不支持相机，请用系统浏览器');
      return;
    }
    toast('请在弹窗中允许相机权限');
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then(function (stream) {
        var wrap = document.createElement('div');
        wrap.className = 'cam-modal';
        wrap.innerHTML = '<div class="cam-box"><video id="camVideo" autoplay playsinline></video>' +
          '<div class="cam-bar"><button type="button" class="mini-btn quiet" data-cam="cancel">取消</button>' +
          '<button type="button" class="btn btn-primary" data-cam="shot">拍照</button></div></div>';
        document.body.appendChild(wrap);
        var v = wrap.querySelector('#camVideo');
        v.srcObject = stream;
        function close() {
          try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
          wrap.remove();
        }
        wrap.addEventListener('click', function (ev) {
          var b = ev.target.closest('[data-cam]');
          if (!b) return;
          if (b.getAttribute('data-cam') === 'cancel') { close(); return; }
          try {
            var w = v.videoWidth || 640, h = v.videoHeight || 480;
            var cv = document.createElement('canvas');
            cv.width = w; cv.height = h;
            cv.getContext('2d').drawImage(v, 0, 0, w, h);
            var url = cv.toDataURL('image/jpeg', 0.85);
            close(); cb(url);
          } catch (e) { close(); toast('拍照失败'); }
        });
      })
      .catch(function (err) {
        var m = err && err.name;
        if (m === 'NotAllowedError') toast('你拒绝了相机权限，无法拍摄（可在浏览器设置里重新允许）');
        else if (m === 'NotFoundError') toast('未检测到摄像头');
        else toast('无法打开相机');
      });
  }

  function openProfileForm() {
    var p = Store.get().profile;
    var term = Store.get().term;
    var body = '' +
      '<div class="pf-avatar-wrap">' +
      '<div class="pf-avatar" id="pfAvatar">' + avatarHTML(p.avatar, p.name) + '</div>' +
      '<div class="pf-avatar-opts" id="pfAvatarOpts"></div>' +
      '<div class="pf-actions">' +
      '<button type="button" class="mini-btn" id="pfCamera">立即拍摄</button>' +
      '<button type="button" class="mini-btn quiet" id="pfGallery">从相册选择</button>' +
      '<input type="file" id="pfAvatarFile" accept="image/*" hidden />' +
      '</div>' +
      '<input type="hidden" id="p-avatar" value="' + esc(p.avatar || '') + '" />' +
      '</div>' +
      '<div class="field"><label for="p-name">姓名</label>' +
      '<input id="p-name" value="' + esc(p.name) + '" /></div>' +
      '<div class="field"><label for="p-school">学校</label>' +
      '<input id="p-school" value="' + esc(p.school) + '" /></div>' +
      '<div class="field-row"><div class="field"><label for="p-major">专业</label>' +
      '<input id="p-major" value="' + esc(p.major) + '" /></div>' +
      '<div class="field"><label for="p-grade">年级</label>' +
      '<input id="p-grade" value="' + esc(p.grade) + '" /></div></div>' +
      '<div class="field-row"><div class="field"><label for="p-start">学期开始</label>' +
      '<input id="p-start" type="date" value="' + esc(term.start) + '" /></div>' +
      '<div class="field"><label for="p-weeks">总周数</label>' +
      '<input id="p-weeks" type="number" min="8" max="30" value="' + esc(term.totalWeeks) + '" /></div></div>' +
      '<button class="btn btn-primary btn-block" data-action="save-profile">' +
      icon('check', 16) + '保存资料' + '</button>';
    openSheet('编辑资料与学期', body);

    var opts = ['m1', 'm2', 'm3', 'm4', 'm5', 'f1', 'f2', 'f3', 'f4', 'f5']
      .map(function (n) { return 'img:assets/icons/avatars/' + n + '.jpg'; });
    function paintProfileAv(cur) {
      var btns = document.querySelectorAll('#pfAvatarOpts .lg-avpick');
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('is-on', btns[i].getAttribute('data-av') === cur);
      }
    }
    function setProfileAv(av) {
      var hid = document.getElementById('p-avatar');
      if (hid) hid.value = av;
      var box = document.getElementById('pfAvatar');
      if (box) box.innerHTML = avatarHTML(av, '');
      paintProfileAv(av);
    }
    var optsBox = document.getElementById('pfAvatarOpts');
    if (optsBox) {
      optsBox.innerHTML = opts.map(function (p) {
        return '<button type="button" class="lg-avpick" data-av="' + p + '">' +
          '<img src="' + p.slice(4) + '" alt="" /></button>';
      }).join('');
      optsBox.addEventListener('click', function (ev) {
        var b = ev.target.closest('.lg-avpick');
        if (b) setProfileAv(b.getAttribute('data-av'));
      });
    }
    var pfile = document.getElementById('pfAvatarFile');
    if (pfile) {
      pfile.addEventListener('change', function () {
        var f = pfile.files && pfile.files[0];
        if (f) shrinkAvatar(f, setProfileAv);
      });
    }
    var camBtn = document.getElementById('pfCamera');
    if (camBtn) camBtn.addEventListener('click', function () { startCameraCapture(setProfileAv); });
    var galBtn = document.getElementById('pfGallery');
    if (galBtn) galBtn.addEventListener('click', function () {
      var ok = false;
      try { ok = localStorage.getItem('zhishi.photoConsent') === '1'; } catch (e) {}
      function openPicker() { var f = document.getElementById('pfAvatarFile'); if (f) f.click(); }
      if (ok) { openPicker(); return; }
      if (window.confirm('需要访问你的相册/照片来选择头像，是否允许？')) {
        try { localStorage.setItem('zhishi.photoConsent', '1'); } catch (e) {}
        openPicker();
      }
    });
    paintProfileAv(p.avatar || '');
  }

  function openTaskForm(courseId) {
    var groups = courseGroups();
    var selected = courseId || listenCourseId || (groups[0] ? groups[0].id : '');
    var options = groups.map(function (g) {
      return '<option value="' + esc(g.id) + '"' + (g.id === selected ? ' selected' : '') + '>' + esc(g.name) + '</option>';
    }).join('');
    var body = '' +
      '<div class="field"><label for="t-course">课程</label><select id="t-course">' + (options || '<option value="">暂无课程</option>') + '</select></div>' +
      '<div class="field"><label for="t-title">作业内容</label><input id="t-title" placeholder="例如：完成教材 3.4 节第 5、7、9 题" /></div>' +
      '<div class="field"><label for="t-due">截止日期</label><input id="t-due" type="date" value="' + esc(Store.addDays(todayISO(nowDate()), 3)) + '" /></div>' +
      '<button class="btn btn-primary btn-block" data-action="save-task">' + icon('check', 16) + '添加作业</button>';
    openSheet('添加作业', body);
  }

  function reportToText(courseId, courseName) {
    var notes = Store.notesOfCourse(courseId, courseName);
    if (!notes.length) return '';
    var report = AI.courseReport(courseName, notes);
    var exams = Store.get().exams.filter(function (e) { return e.course === courseName; });
    var plan = AI.studyPlan(exams, nowDate());
    var lines = [];
    lines.push('《' + courseName + '》期末重点总结');
    lines.push('基于 ' + report.noteCount + ' 篇课堂笔记 · ' + todayISO(nowDate()));
    lines.push('');
    lines.push('一、章节提纲');
    report.outline.forEach(function (o) { lines.push(o.index + '. ' + o.title + '（' + o.topics.join('、') + '）'); });
    lines.push('');
    lines.push('二、高频关键词');
    lines.push(report.keypoints.join('、'));
    lines.push('');
    lines.push('三、重点与考点');
    report.examFocus.forEach(function (s, i) { lines.push((i + 1) + '. ' + s); });
    lines.push('');
    lines.push('四、复习清单');
    plan.forEach(function (p, idx) {
      var exam = Store.get().exams.filter(function (e) { return e.course === p.course && e.date === p.date; })[0];
      var done = exam ? Store.getPrep(exam.id).done.indexOf(idx) !== -1 : false;
      lines.push('[' + (done ? 'x' : ' ') + '] ' + p.course + '（' + p.date + '，' + (p.days < 0 ? '已结束' : '剩 ' + p.days + ' 天') + '）：' + p.advice);
    });
    return lines.join('\n');
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg || '已复制'); }).catch(function () { fallbackCopy(text, okMsg); });
    } else fallbackCopy(text, okMsg);
  }

  function fallbackCopy(text, okMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast(okMsg || '已复制'); } catch (e) { toast('复制失败，请手动选择'); }
    document.body.removeChild(ta);
  }

  function download(filename, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function icsStamp(d) {
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
  }

  function icsEscape(s) {
    return String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  }

  function exportICS() {
    var term = Store.get().term;
    var total = Store.totalWeeks();
    var now = nowDate();
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Zhishi//Class Schedule//CN',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:自律我最棒课程表',
      'X-WR-TIMEZONE:Asia/Shanghai'
    ];
    var count = 0;
    var tname = Store.activeTimetable() ? Store.activeTimetable().name : '我的课表';
    Store.activeCourses().forEach(function (c) {
      var ws = Number(c.weekStart) || 1;
      var we = Math.min(Number(c.weekEnd) || total, total);
      for (var w = ws; w <= we; w++) {
        if (c.parity === 'odd' && w % 2 === 0) continue;
        if (c.parity === 'even' && w % 2 === 1) continue;
        var d = weekDate(w, c.weekday);
        var sp = c.start.split(':');
        var ep = c.end.split(':');
        d.setHours(parseInt(sp[0], 10), parseInt(sp[1], 10), 0, 0);
        var e = new Date(d.getTime());
        e.setHours(parseInt(ep[0], 10), parseInt(ep[1], 10), 0, 0);
        var lead = Number(c.leadMinutes) || Number(Store.settings().leadMinutes) || 20;
        lines.push('BEGIN:VEVENT');
        lines.push('UID:zhishi-' + c.id + '-' + todayISO(d).replace(/-/g, '') + '@local');
        lines.push('DTSTAMP:' + icsStamp(now));
        lines.push('DTSTART:' + icsStamp(d));
        lines.push('DTEND:' + icsStamp(e));
        lines.push('SUMMARY:' + icsEscape(c.name));
        lines.push('LOCATION:' + icsEscape(c.location));
        lines.push('DESCRIPTION:' + icsEscape((c.teacher || '') + ' · 第 ' + w + ' 教学周'));
        lines.push('BEGIN:VALARM');
        lines.push('TRIGGER:-PT' + lead + 'M');
        lines.push('ACTION:DISPLAY');
        lines.push('DESCRIPTION:' + icsEscape('课前提醒：' + c.name + ' ' + c.start + ' ' + c.location));
        lines.push('END:VALARM');
        lines.push('END:VEVENT');
        count += 1;
      }
    });
    Store.get().exams.forEach(function (ex) {
      var d = Store.parseDate(ex.date);
      var tp = (ex.time || '09:00').split(':');
      d.setHours(parseInt(tp[0], 10), parseInt(tp[1], 10), 0, 0);
      var e = new Date(d.getTime() + 2 * 3600000);
      lines.push('BEGIN:VEVENT');
      lines.push('UID:zhishi-exam-' + ex.id + '@local');
      lines.push('DTSTAMP:' + icsStamp(now));
      lines.push('DTSTART:' + icsStamp(d));
      lines.push('DTEND:' + icsStamp(e));
      lines.push('SUMMARY:' + icsEscape(ex.type + ' · ' + ex.course));
      lines.push('LOCATION:' + icsEscape(ex.location));
      lines.push('DESCRIPTION:' + icsEscape('自律我最棒考试提醒'));
      lines.push('BEGIN:VALARM'); lines.push('TRIGGER:-P1D'); lines.push('ACTION:DISPLAY'); lines.push('DESCRIPTION:' + icsEscape('明天考试：' + ex.course)); lines.push('END:VALARM');
      lines.push('BEGIN:VALARM'); lines.push('TRIGGER:-PT1H'); lines.push('ACTION:DISPLAY'); lines.push('DESCRIPTION:' + icsEscape('1 小时后考试：' + ex.course)); lines.push('END:VALARM');
      lines.push('END:VEVENT');
      count += 1;
    });
    lines.push('END:VCALENDAR');
    download('自律我最棒-课程表.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8');
    toast('已生成 ' + count + ' 个日历事件（' + tname + '），含提前提醒');
  }

  function startLectureTimer() {
    lectureStartAt = Date.now();
    lectureFinalized = false;
    if (lectureTimer) clearInterval(lectureTimer);
    lectureTimer = setInterval(function () {
      var el = document.getElementById('recTimer');
      if (el) {
        var sec = Math.floor((Date.now() - lectureStartAt) / 1000);
        el.innerHTML = '<span></span>' + pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
      }
      var live = document.getElementById('lectureLive');
      if (live) {
        var gg = groupById(listenCourseId) || courseGroups()[0] || null;
        live.textContent = lectureLiveText(gg, true);
      }
      animateWave();
    }, 1000);
    if (waveTimer) clearInterval(waveTimer);
    waveTimer = setInterval(animateWave, 180);
  }

  function animateWave() {
    var wave = document.getElementById('wave');
    if (!wave) return;
    var bars = wave.querySelectorAll('i');
    var active = Speech.isRecording() || simulating;
    wave.classList.toggle('idle', !active);
    for (var i = 0; i < bars.length; i++) {
      bars[i].style.height = active ? (12 + Math.round(Math.random() * 84)) + '%' : '8%';
    }
  }

  function stopLectureTimer() {
    if (lectureTimer) { clearInterval(lectureTimer); lectureTimer = null; }
    if (waveTimer) { clearInterval(waveTimer); waveTimer = null; }
  }

  function setTranscript(html) {
    var el = document.getElementById('transcript');
    if (el) el.innerHTML = html;
  }

  function beginLecture() {
    var g = groupById(listenCourseId) || courseGroups()[0];
    if (!g) { toast('请先在课表中添加课程'); return; }
    listenCourseId = g.id;
    lectureFinalized = false;
    if (!Speech.supported()) {
      toast('当前浏览器不支持实时语音识别，已切换到模拟课堂');
      simulateLecture();
      return;
    }
    var started = Speech.start({
      onUpdate: function (final, interim) {
        setTranscript(esc(final) + (interim ? '<span class="interim">' + esc(interim) + '</span>' : ''));
      },
      onError: function (msg) { toast(msg); },
      onEnd: function () {
        if (lectureFinalized) return;
        var cur = Speech.current();
        finalizeLecture((cur.final || '') + (cur.interim || ''));
      }
    });
    if (started) {
      render();
      startLectureTimer();
      setTranscript('<span class="placeholder">正在聆听课堂…请允许麦克风权限，说话内容会实时出现在这里。</span>');
      toast('已开始听取《' + g.name + '》');
    }
  }

  function simulateLecture() {
    var g = groupById(listenCourseId) || courseGroups()[0];
    if (!g) { toast('请先在课表中添加课程'); return; }
    listenCourseId = g.id;
    simulating = true;
    lectureFinalized = false;
    simText = '';
    render();
    startLectureTimer();
    var full = AI.sampleLecture(g.name);
    var sentences = AI.splitSentences(full);
    var idx = 0;
    setTranscript('<span class="placeholder">正在模拟课堂语音输入…</span>');
    if (simTimer) clearInterval(simTimer);
    simTimer = setInterval(function () {
      if (!simulating) { clearInterval(simTimer); return; }
      if (idx >= sentences.length) {
        clearInterval(simTimer);
        simTimer = null;
        simulating = false;
        finalizeLecture(simText);
        return;
      }
      simText += sentences[idx] + (sentences[idx].match(/[A-Za-z]/) ? ' ' : '');
      idx += 1;
      setTranscript(esc(simText));
    }, 650);
  }

  function finalizeLecture(text) {
    if (lectureFinalized) return;
    lectureFinalized = true;
    stopLectureTimer();
    simulating = false;
    if (simTimer) { clearInterval(simTimer); simTimer = null; }
    var g = groupById(listenCourseId) || courseGroups()[0];
    var duration = lectureStartAt ? Math.max(1, Math.round((Date.now() - lectureStartAt) / 60000)) : 1;
    lectureStartAt = 0;
    var trimmed = String(text || '').trim();
    if (!trimmed) {
      render();
      openSheet('这一节没录到内容', '<div class="tip" style="margin-bottom:12px">' + icon('info', 13) +
        '<span>没有拿到任何转写文字，所以没有生成笔记，也没有写入这门课。请检查麦克风权限后重新开始。</span></div>' +
        '<button class="btn btn-primary btn-block" data-action="start-lecture">' + icon('mic', 16) + '重新开始听讲</button>' +
        '<button class="btn btn-quiet btn-block" style="margin-top:8px" data-action="new-manual-note">' + icon('edit', 16) + '改用文字记笔记</button>');
      return;
    }
    var note = {
      courseId: g ? g.id : '',
      courseName: g ? g.name : listenCourseId,
      semester: Store.activeSemester(),
      scene: studyScene,
      date: todayISO(nowDate()),
      start: Alarm.timeStr(nowDate()),
      duration: duration,
      text: trimmed,
      manual: false
    };
    deriveNote(note);
    Store.addNote(note);
    var addedTasks = addTasksFromNote(note);
    if (currentTab !== 'study') currentTab = 'study';
    setTab('study');
    studyTab = 'notes';
    render();
    openSheet('已存入《' + (g ? g.name : '未归档') + '》',
      '<div class="save-check">' +
      '<div class="sc-row"><span>归入课程</span><b>' + esc(g ? g.name : '未选择课程（笔记里可改）') + '</b></div>' +
      '<div class="sc-row"><span>转写文字</span><b>' + trimmed.length + ' 字</b></div>' +
      '<div class="sc-row"><span>时长</span><b>' + duration + ' 分钟</b></div>' +
      '<div class="sc-row"><span>提取重点</span><b>' + ((note.keywords || []).length) + ' 个关键词</b></div>' +
      '<div class="sc-row"><span>生成作业</span><b>' + addedTasks + ' 项</b></div>' +
      '<div class="sc-row"><span>笔记总数</span><b>' + Store.get().notes.length + ' 条</b></div>' +
      '</div>' +
      '<div class="tip" style="margin:10px 0 12px">' + icon('check', 13) + '<span>以上都写进了本机。看不到内容就去「笔记 - ' + esc(g ? g.name : '未归档') + '」里找这条。</span></div>' +
      '<button class="btn btn-primary btn-block" data-action="open-note" data-id="' + esc(note.id) + '">查看这条笔记</button>' +
      '<button class="btn btn-quiet btn-block" style="margin-top:8px" data-action="close-sheet">知道了</button>');
  }

  function stopLecture() {
    var text = simText;
    if (Speech.isRecording()) {
      var cur = Speech.current();
      var combined = (cur.final || '') + (cur.interim || '');
      Speech.stop();
      text = combined || Speech.current().final;
    }
    if (simTimer) { clearInterval(simTimer); simTimer = null; }
    simulating = false;
    finalizeLecture(text);
  }

  function guessDue(text, note) {
    var base = note.date || todayISO(nowDate());
    var m = text.match(/周([一二三四五六日天])/);
    if (m) {
      var target = weekdayNum(m[1]);
      var d = Store.parseDate(base);
      for (var i = 1; i <= 7; i++) {
        d.setDate(d.getDate() + 1);
        if (Store.weekdayOf(d) === target) break;
      }
      return todayISO(d);
    }
    if (/明天/.test(text)) return Store.addDays(base, 1);
    if (/后天/.test(text)) return Store.addDays(base, 2);
    if (/下周/.test(text)) return Store.addDays(base, 7);
    return Store.addDays(base, 7);
  }

  function addTasksFromNote(note) {
    var added = 0;
    (note.points && note.points.tasks ? note.points.tasks : []).forEach(function (t) {
      if (!/作业|提交|实验|报告|截止|预习|阅读|练习|复习/.test(t)) return;
      var created = Store.addTask({
        courseId: note.courseId,
        courseName: note.courseName,
        title: t,
        dueDate: guessDue(t, note),
        noteId: note.id
      });
      if (created) added += 1;
    });
    return added;
  }

  function ensureDerived() {
    var notes = Store.get().notes;
    notes.forEach(function (n) {
      if (!n.summary) n.summary = AI.summarize(n.text, 3);
      if (!n.keywords) n.keywords = AI.keywords(n.text, 8);
      if (!n.points) n.points = AI.extractPoints(n.text);
      if (!n.quiz) n.quiz = AI.makeQuiz(n.text, 3);
    });
    notes.forEach(function (n) { addTasksFromNote(n); });
    Store.recompute();
    Store.save();
  }

  function openTimetableForm() {
    var count = Store.timetables().length;
    var body = '' +
      '<div class="field"><label for="tt-name">课表名称</label><input id="tt-name" placeholder="例如：2026 秋 · 我的课表" value="' + esc('课表 ' + (count + 1)) + '" /></div>' +
      '<label class="tt-check"><input id="tt-copy" type="checkbox" /> 复制当前课表的课程到新表（可选）</label>' +
      '<div class="tip" style="margin:14px 0">' + icon('info', 13) + '<span>新建后会自动切到新课表，原有课表与课程都会保留，可随时在顶部切换。</span></div>' +
      '<button class="btn btn-primary btn-block" data-action="save-timetable">' + icon('check', 16) + '创建课表</button>';
    openSheet('新建课表', body);
  }

  function openTimetableRename() {
    var t = Store.activeTimetable();
    var body = '' +
      '<div class="field"><label for="tt-rename">课表名称</label><input id="tt-rename" value="' + esc(t ? t.name : '') + '" /></div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:6px" data-action="save-timetable-rename">' + icon('check', 16) + '保存名称</button>';
    openSheet('重命名课表', body);
  }

  var lastAI = null;
  var aiChat = [];
  var aiBusy = false;
  var aiPendingImage = null;
  var aiDraft = '';
  var aiRec = null;
  var aiListening = false;
  var aiBaseText = '';

  function nl2br(s) { return esc(String(s || '')).replace(/\n/g, '<br>'); }

  function requireQwen() {
    if (global.Qwen && (Qwen.hasKey() || Qwen.canUse())) return true;
    toast('AI 服务不可用');
    return false;
  }

  function aiLoadingHTML(msg) {
    return '<div class="ai-wait"><b>' + esc(msg || '千问正在思考…') + '</b><span>首次可能稍慢，请稍候</span></div>';
  }

  function openAIResult(title, system, user, opts) {
    if (!requireQwen()) return;
    lastAI = { title: title, system: system, user: user, opts: opts };
    openSheet(title, aiLoadingHTML('千问正在思考…'));
    Qwen.ask(system, user, opts).then(function (text) {
      if (sheetTitle() !== title) { toast('千问已生成结果，点对应入口查看'); return; }
      openSheet(title, '<div class="ai-result">' + nl2br(text) + '</div>' +
        '<div class="ai-actions">' +
        '<button class="btn btn-secondary btn-block" data-action="ai-regenerate">' + icon('refresh', 15) + '重新生成</button>' +
        '<button class="btn btn-quiet btn-block" data-action="close-sheet">关闭</button>' +
        '</div>');
    }).catch(function (e) {
      if (sheetTitle() !== title) { toast('AI 请求失败：' + ((e && e.message) || e)); return; }
      openSheet(title, '<div class="ai-error">' + esc((e && e.message) || String(e)) + '</div>' +
        '<button class="btn btn-secondary btn-block" data-action="close-sheet">知道了</button>');
    });
  }

  function aiStudyPlan() {
    if (!requireQwen()) return;
    var cs = Store.activeCourses().map(function (c) { return c.name + ' 周' + weekdayName(c.weekday) + ' ' + c.start + '-' + c.end; }).join('；');
    var ex = Store.get().exams.map(function (e) { return e.course + ' 考试日 ' + e.date; }).join('；');
    var tk = Store.get().tasks.filter(function (t) { return !t.done; }).map(function (t) { return t.title; }).join('；');
    openAIResult('AI 学习计划', '你是学习计划助手。用中文，分「本周重点 / 每日安排(周一到周日) / 提醒」三部分，简洁、可执行、不要空话。',
      '课程：' + (cs || '无') + '\n考试：' + (ex || '无') + '\n未完成作业：' + (tk || '无') + '\n请生成未来 7 天学习计划。', { maxTokens: 1000 });
  }

  function aiCourseReport(courseId) {
    var g = groupById(courseId);
    if (!g) { toast('请选择课程'); return; }
    if (!requireQwen()) return;
    var notes = Store.notesOfCourse(g.id, g.name).map(function (n) { return n.text; }).join('\n');
    if (!notes) { toast('《' + g.name + '》还没有笔记'); return; }
    openAIResult('AI 期末提纲 · ' + g.name, '你是期末复习助手。根据笔记用中文输出：1) 章节提纲 2) 高频考点 3) 3 道模拟题(题目+答案)。条理清晰、简洁。',
      '课程：' + g.name + '\n笔记：\n' + notes.slice(0, 8000), { maxTokens: 1400 });
  }

  function aiNoteHelp(courseId) {
    var g = groupById(courseId);
    if (!g) { toast('请选择课程'); return; }
    if (!requireQwen()) return;
    var notes = Store.notesOfCourse(g.id, g.name);
    if (!notes.length) { toast('《' + g.name + '》还没有笔记'); return; }
    openAIResult('AI 笔记精炼 · ' + g.name, '你是课堂笔记助手。用中文输出：1) 三句话摘要 2) 5 个关键词 3) 3 道挖空题(题目和答案)。简洁。',
      notes[0].text.slice(0, 6000), { maxTokens: 1000 });
  }

  function compressImageDataURL(dataUrl, cb) {
    var done = false, timer = null;
    function finish(url) {
      if (done) return;
      done = true;
      if (timer) { clearTimeout(timer); timer = null; }
      cb(url);
    }
    timer = setTimeout(function () { finish(dataUrl); }, 3000);
    var im = new Image();
    im.onload = function () {
      try {
        var w = im.naturalWidth, h = im.naturalHeight, scale = Math.min(1, 1280 / Math.max(w, h));
        var cv = document.createElement('canvas');
        cv.width = Math.round(w * scale); cv.height = Math.round(h * scale);
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(im, 0, 0, cv.width, cv.height);
        finish(cv.toDataURL('image/jpeg', 0.82));
      } catch (e) { finish(dataUrl); }
    };
    im.onerror = function () { finish(dataUrl); };
    im.src = dataUrl;
  }

  function handleAiImage(file) {
    if (!file) return;
    if (file.size && file.size > 20 * 1024 * 1024) {
      toast('图片超过 20MB，换一张小一点的吧');
      return;
    }
    var fr = new FileReader();
    fr.onload = function () {
      compressImageDataURL(String(fr.result), function (url) {
        aiPendingImage = url;
        openSheet('AI 学习助手', aiChatHTML());
      });
    };
    fr.onerror = function () { toast('图片读取失败，换一张试试'); };
    fr.readAsDataURL(file);
  }

  var camStream = null;
  function stopCam() {
    if (!camStream) return;
    try { camStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    camStream = null;
  }

  function camFallbackInput() {
    openSheet('AI 学习助手', aiChatHTML());
    setTimeout(function () {
      var inp = document.getElementById('ai-image');
      if (inp) inp.click();
    }, 80);
  }

  function openCameraCapture() {
    var md = navigator.mediaDevices;
    if (!md || !md.getUserMedia) { camFallbackInput(); return; }
    openSheet('拍照', '<div class="cam-wrap"><video id="camVideo" playsinline autoplay muted></video></div>' +
      '<div class="help" style="margin-top:8px">把题目放平、拍清楚，或改用相册里的截图。</div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:10px" data-action="cam-shoot">拍下</button>' +
      '<button class="btn btn-quiet btn-block" data-action="cam-cancel">取消</button>');
    md.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then(function (stream) {
      camStream = stream;
      var v = document.getElementById('camVideo');
      if (!v) { stopCam(); return; }
      v.srcObject = stream;
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function () {});
      if (v.setAttribute) v.setAttribute('playsinline', 'true');
    }).catch(function () {
      stopCam();
      toast('相机没能启动，改用选择图片');
      camFallbackInput();
    });
  }

  function shootCam() {
    var v = document.getElementById('camVideo');
    if (!v || !v.videoWidth) { toast('相机还没准备好，再等一秒'); return; }
    var cw = v.videoWidth, ch = v.videoHeight, s = Math.min(1, 1400 / Math.max(cw, ch));
    var cv = document.createElement('canvas');
    cv.width = Math.round(cw * s); cv.height = Math.round(ch * s);
    var ctx = cv.getContext('2d');
    ctx.drawImage(v, 0, 0, cv.width, cv.height);
    aiPendingImage = cv.toDataURL('image/jpeg', 0.85);
    stopCam();
    openSheet('AI 学习助手', aiChatHTML());
  }

  function toggleAiVoice() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var btn = document.querySelector('[data-action="ai-chat-mic"]');
    if (!SR) { toast('当前浏览器不支持语音输入，请用 Chrome 或系统输入法'); return; }
    if (aiListening) { try { aiRec && aiRec.stop(); } catch (e) {} return; }
    var inp = document.getElementById('ai-input');
    aiBaseText = (inp && inp.value || '');
    try {
      aiRec = new SR();
      aiRec.lang = 'zh-CN';
      aiRec.interimResults = true;
      aiRec.continuous = false;
      aiRec.maxAlternatives = 1;
      aiRec.onresult = function (ev) {
        var txt = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) { txt += ev.results[i][0].transcript; }
        var t = document.getElementById('ai-input');
        if (t) {
          t.value = (aiBaseText ? aiBaseText + ' ' : '') + txt;
          aiDraft = t.value;
          t.style.height = 'auto';
          t.style.height = Math.min(t.scrollHeight, 220) + 'px';
        }
      };
      aiRec.onerror = function (e) {
        aiListening = false;
        if (btn) btn.classList.remove('listening');
        var m = (e && (e.error || e.message)) || '未知错误';
        toast('语音识别失败：' + m + '（需 HTTPS 与麦克风权限）');
      };
      aiRec.onend = function () {
        aiListening = false;
        if (btn) btn.classList.remove('listening');
      };
      aiListening = true;
      if (btn) btn.classList.add('listening');
      aiRec.start();
      toast('请开始说话，再点一次麦克风可结束');
    } catch (e) {
      aiListening = false;
      if (btn) btn.classList.remove('listening');
      toast('无法启动语音识别');
    }
  }

  function aiChatHTML() {
    var log = aiChat.map(function (m) {
      var img = m.image ? '<img class="ai-thumb" src="' + m.image + '" alt="图片" />' : '';
      return '<div class="ai-msg ' + (m.role === 'user' ? 'user' : 'assistant') + '"><div class="ai-bubble">' + img + nl2br(m.content) + '</div></div>';
    }).join('') || '<p class="muted-text">问点什么吧：可以打字，也可以点相机拍题、拍教材、拍课表，或点相册从手机里选一张图。</p>';
    var attach = aiPendingImage ? '<div class="ai-attach"><img src="' + aiPendingImage + '" alt="待发送图片" /><button class="mini-btn quiet" data-action="ai-clear-image">移除</button></div>' : '';
    return '<div class="ai-chat" id="aiChatLog">' + log +
      (aiBusy ? '<div class="ai-msg assistant"><div class="ai-bubble">正在思考…</div></div>' : '') + '</div>' +
      attach +
      '<div class="ai-inputrow"><div class="ai-tools">' +
      '<button class="ai-cam" data-action="ai-chat-cam" aria-label="拍照提问" title="拍照">' + icon('camera', 18) + '</button>' +
      '<span class="ai-cam ai-cam-file" role="button" aria-label="从相册选图" title="相册">' + icon('image', 18) + '<input type="file" id="ai-gallery" accept="image/*" class="file-cover" />' + '</span>' +
      '<button class="ai-cam ai-mic" data-action="ai-chat-mic" aria-label="语音输入">' + icon('mic', 18) + '</button>' +
      '</div>' +
      '<textarea id="ai-input" rows="3" placeholder="输入问题，或拍照/选图后提问…">' + esc(aiDraft) + '</textarea>' +
      '<button class="btn btn-primary" data-action="ai-chat-send">发送</button></div>' +
      '<input type="file" id="ai-image" accept="image/*" capture="environment" class="file-ghost" />' +
      '<div class="ai-actions"><button class="btn btn-quiet btn-block" data-action="ai-chat-clear">清空对话</button></div>';
  }

  function openAIChat() {
    if (!requireQwen()) return;
    openSheet('AI 学习助手', aiChatHTML());
  }

  function sendAIChat() {
    if (aiBusy) return;
    var inp = document.getElementById('ai-input');
    var q = (inp && inp.value || '').trim();
    if (!q && !aiPendingImage) return;
    var hasImg = !!aiPendingImage;
    aiChat.push({ role: 'user', content: q || '请看这张图片', image: aiPendingImage });
    aiPendingImage = null;
    aiDraft = '';
    aiBusy = true;
    openSheet('AI 学习助手', aiChatHTML());
    var msgs = [{ role: 'system', content: '你是「自律我最棒」校园学习助手。用中文回答，简洁、分点、可执行；若用户发来图片，先简述你看到的内容再作答。' }];
    aiChat.forEach(function (m) {
      if (m.image) msgs.push({ role: 'user', content: [{ type: 'text', text: m.content || '请看这张图片' }, { type: 'image_url', image_url: { url: m.image } }] });
      else msgs.push({ role: m.role, content: m.content });
    });
    var model = hasImg ? 'qwen3-vl-plus' : undefined;
    Qwen.chat(msgs, { temperature: 0.6, maxTokens: 1400, model: model }).then(function (text) {
      aiChat.push({ role: 'assistant', content: text || '（空回答）' });
      aiBusy = false;
      if (document.getElementById('sheet').classList.contains('open')) {
        openSheet('AI 学习助手', aiChatHTML());
        var log = document.getElementById('aiChatLog'); if (log) log.scrollTop = log.scrollHeight;
      } else {
        toast('千问已回复，点右下角 AI 查看');
      }
    }).catch(function (e) {
      aiBusy = false;
      aiChat.push({ role: 'assistant', content: '出错了：' + ((e && e.message) || e) });
      if (document.getElementById('sheet').classList.contains('open')) openSheet('AI 学习助手', aiChatHTML());
      else toast('AI 请求失败：' + ((e && e.message) || e));
    });
  }

  function handleAction(action, el) {
    var id, text;
    switch (action) {
      case 'open-add-course': openCourseForm(null); break;
      case 'open-add-exam': openExamForm(null); break;
      case 'add-task': openTaskForm(); break;
      case 'add-task-for-course':
        id = el.getAttribute('data-course-id');
        closeSheet();
        setTimeout(function () { openTaskForm(id); }, 320);
        break;
      case 'filter-notes':
        noteFilterCourseId = el.getAttribute('data-course-id') || '';
        render();
        break;
      case 'open-import': openImportSheet(); break;
      case 'switch-timetable': {
        var ttId = el.getAttribute('data-id');
        if (ttId && ttId !== Store.activeTimetableId()) {
          Store.setActiveTimetable(ttId);
          listenCourseId = ''; summaryCourseId = ''; noteFilterCourseId = '';
          selectedWeek = currentWeek(); selectedDay = nowWeekday();
          render();
          toast('已切换到「' + (Store.activeTimetable() ? Store.activeTimetable().name : '课表') + '」');
        }
        break;
      }
      case 'new-timetable': openTimetableForm(); break;
      case 'save-timetable': {
        var ttName = (document.getElementById('tt-name').value || '').trim();
        var ttCopy = document.getElementById('tt-copy');
        if (!ttName) { toast('请填写课表名称'); break; }
        Store.addTimetable(ttName, ttCopy && ttCopy.checked ? Store.activeTimetableId() : null);
        listenCourseId = ''; summaryCourseId = '';
        Store.setDemo(false);
        closeSheet();
        selectedWeek = currentWeek(); selectedDay = nowWeekday();
        render();
        toast('已新建课表「' + ttName + '」');
        break;
      }
      case 'rename-timetable': openTimetableRename(); break;
      case 'save-timetable-rename': {
        var ttRn = (document.getElementById('tt-rename').value || '').trim();
        if (!ttRn) { toast('请填写课表名称'); break; }
        Store.renameTimetable(Store.activeTimetableId(), ttRn);
        closeSheet();
        render();
        toast('课表已重命名');
        break;
      }
      case 'clear-timetable': {
        var ttCur = Store.activeTimetable();
        var ttCnt = Store.activeCourses().length;
        if (!ttCnt) { toast('当前课表已经是空的'); break; }
        if (confirm('确定清空「' + (ttCur ? ttCur.name : '当前课表') + '」的全部 ' + ttCnt + ' 门课程？\n（笔记与复习记录会保留，此操作不可撤销）')) {
          Store.clearTimetable(Store.activeTimetableId());
          listenCourseId = ''; summaryCourseId = '';
          render();
          toast('已清空当前课表');
        }
        break;
      }
      case 'delete-timetable': {
        var ttDel = Store.activeTimetable();
        if (Store.timetables().length <= 1) { toast('至少保留一套课表'); break; }
        if (confirm('确定删除课表「' + (ttDel ? ttDel.name : '') + '」及其中全部课程？此操作不可撤销。')) {
          Store.removeTimetable(Store.activeTimetableId());
          listenCourseId = ''; summaryCourseId = '';
          selectedWeek = currentWeek(); selectedDay = nowWeekday();
          render();
          toast('课表已删除');
        }
        break;
      }
      case 'pick-file': { var pickFile = document.getElementById('importFile'); if (pickFile) pickFile.click(); break; }
      case 'pick-image': { var pickImage = document.getElementById('importImage'); if (pickImage) pickImage.click(); break; }
      case 'ocr-image': runOCR(); break;
      case 'save-qwen-key': {
        var qk = document.getElementById('qwenKey');
        var qv = (qk && qk.value || '').trim();
        if (!qv) { toast(Qwen.hasKey() ? '当前已有 Key，如需更换请输入新的' : '请粘贴千问 API Key'); break; }
        Qwen.setKey(qv);
        toast('千问 API Key 已保存（仅存本机）');
        render();
        break;
      }
      case 'clear-qwen-key': Qwen.setKey(''); render(); toast('已清除 Key'); break;
      case 'save-qwen-proxy': {
        var qp = document.getElementById('qwenProxy');
        Qwen.setProxy(qp ? qp.value : '');
        render();
        toast(Qwen.getProxy() ? '代理地址已保存' : '已清空代理，回到默认');
        break;
      }
      case 'goto-qwen-setting': { closeSheet(); setTab('me'); meScrollToQwen(); break; }
      case 'ocr-local-only': { closeSheet(); runOCRLocal(); break; }
      case 'test-qwen': {
        toast('正在测试 AI 连接…');
        Qwen.ask('你是连通性测试', '只回两个字：正常', { maxTokens: 16, temperature: 0 }).then(function (t) {
          openSheet('AI 连接正常', '<div class="save-check"><div class="sc-row"><span>通道</span><b>' + (Qwen.hasKey() ? '个人 Key 直连' : (Qwen.getProxy() ? '自定义代理' : '默认代理')) + '</b></div>' +
            '<div class="sc-row"><span>返回</span><b>' + esc(String(t).slice(0, 20)) + '</b></div></div>' +
            '<div class="tip" style="margin-top:10px">' + icon('check', 13) + '<span>AI 已可用：问答、看图识别课表、生成计划都会走这个通道。</span></div>' +
            '<button class="btn btn-primary btn-block" data-action="close-sheet">好</button>');
        }).catch(function (e) {
          openSheet('AI 连接失败', '<div class="tip" style="margin-bottom:10px">' + icon('info', 13) + '<span>' + esc((e && e.message) || '未知错误') + '</span></div>' +
            '<div class="help">两条路任选一条：<br />1）到阿里云百炼控制台申请 DashScope Key，粘到上面「通义千问 API Key」，存本机、直连、不经过任何代理；<br />2）自己部署一个代理（Cloudflare Worker，免费额度足够），把地址粘到「AI 代理地址」。</div>' +
            '<button class="btn btn-primary btn-block" style="margin-top:12px" data-action="close-sheet">知道了</button>');
        });
        break;
      }
      case 'open-ai-chat': openAIChat(); break;
      case 'ai-chat-send': sendAIChat(); break;
      case 'ai-chat-cam': openCameraCapture(); break;
      case 'cam-shoot': shootCam(); break;
      case 'cam-cancel': stopCam(); openSheet('AI 学习助手', aiChatHTML()); break;
      case 'ai-chat-gallery': { var aiGal = document.getElementById('ai-gallery'); if (aiGal) aiGal.click(); break; }
      case 'ai-chat-mic': toggleAiVoice(); break;
      case 'ai-clear-image': aiPendingImage = null; openSheet('AI 学习助手', aiChatHTML()); break;
      case 'ai-chat-clear': aiChat = []; aiDraft = ''; openSheet('AI 学习助手', aiChatHTML()); break;
      case 'ai-study-plan': aiStudyPlan(); break;
      case 'ai-report': aiCourseReport(el.getAttribute('data-course-id')); break;
      case 'ai-review': aiNoteHelp(el.getAttribute('data-course-id')); break;
      case 'ai-regenerate': if (lastAI) openAIResult(lastAI.title, lastAI.system, lastAI.user, lastAI.opts); break;
      case 'open-import-data': openImportDataSheet(); break;
      case 'toggle-lecture': {
        var extrasL = document.querySelectorAll('.lecture-extra');
        if (!extrasL.length) break;
        var openingL = extrasL[0].style.display === 'none';
        for (var ei = 0; ei < extrasL.length; ei++) extrasL[ei].style.display = openingL ? 'block' : 'none';
        var btnL = document.getElementById('lectureMoreBtn');
        var totalL = document.querySelectorAll('.lecture-row').length;
        if (btnL) btnL.textContent = openingL ? '收起' : ('展开全部 ' + totalL + ' 门');
        var tipL = document.getElementById('lectureToggleTip');
        if (tipL) tipL.textContent = '共 ' + totalL + ' 门' + (openingL ? ' · 已展开' : ' · 点击展开');
        break;
      }
      case 'copy-link': {
        var curl = el.getAttribute('data-url') || '';
        var doCopy = function () { toast('链接已复制，可粘贴到浏览器打开'); };
        var fallbackCopy = function () {
          try {
            var ta = document.createElement('textarea'); ta.value = curl; ta.style.position = 'fixed'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); doCopy();
          } catch (e) { toast('复制失败，请长按链接手动复制'); }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(curl).then(doCopy).catch(fallbackCopy);
        } else { fallbackCopy(); }
        break;
      }
      case 'ack-perms': {
        try { localStorage.setItem('zl_perms_ok', '1'); } catch (e) {}
        Store.setSetting('permsAcked', true);
        closeSheet();
        toast('已记录，以后不会再弹出，祝使用愉快');
        break;
      }
      case 'ask-notify': {
        try { localStorage.setItem('zl_perms_ok', '1'); } catch (e) {}
        Store.setSetting('permsAcked', true);
        if ('Notification' in window && Notification.requestPermission) {
          Notification.requestPermission().then(function (p) {
            toast(p === 'granted' ? '通知已开启' : '通知未开启，可稍后在提醒页开启');
          });
        }
        closeSheet();
        break;
      }
      case 'close-sheet': closeSheet(); break;
      case 'open-course': openCourseSheet(el.getAttribute('data-id')); break;
      case 'edit-course': closeSheet(); setTimeout(function () { openCourseForm(el.getAttribute('data-id')); }, 320); break;
      case 'delete-course':
        id = el.getAttribute('data-id');
        if (id && confirm('确定删除这门课程？该课程的历史笔记会保留。')) {
          Store.removeCourse(id);
          closeSheet();
          render();
          toast('课程已删除');
        }
        break;
      case 'save-course': {
        var name = document.getElementById('f-name').value.trim();
        var room = document.getElementById('f-room').value.trim();
        var start = document.getElementById('f-start').value;
        var end = document.getElementById('f-end').value;
        var teacher = document.getElementById('f-teacher').value.trim();
        var weekday = Number(document.getElementById('f-weekday').value);
        var ws = Number(document.getElementById('f-ws').value) || 1;
        var we = Number(document.getElementById('f-we').value) || Store.totalWeeks();
        var parity = document.getElementById('f-parity').value;
        var leadVal = document.getElementById('f-lead').value;
        if (!name) { toast('请填写课程名称'); break; }
        if (!start || !end || Store.parseTime(end) <= Store.parseTime(start)) { toast('结束时间需晚于开始时间'); break; }
        if (we < ws) { toast('结束周需不早于起始周'); break; }
        var payload = {
          id: editingCourseId, name: name, location: room || '地点待定',
          start: start, end: end, teacher: teacher, weekday: weekday,
          weekStart: ws, weekEnd: Math.min(we, Store.totalWeeks()),
          parity: parity, leadMinutes: leadVal ? Number(leadVal) : null,
          color: editingColor
        };
        var conflicts = Store.courseConflicts(payload);
        if (conflicts.length && !confirm('与《' + conflicts[0].name + '》时间重叠，仍然保存？')) break;
        Store.saveCourse(payload);
        closeSheet();
        selectedDay = weekday;
        selectedWeek = currentWeek();
        Store.setDemo(false);
        render();
        toast(editingCourseId ? '课程已保存' : '课程已添加');
        break;
      }
      case 'select-color': {
        editingColor = el.getAttribute('data-color');
        var chips = document.querySelectorAll('#colorRow .chip');
        for (var i = 0; i < chips.length; i++) {
          var c = chips[i].getAttribute('data-color');
          var on = c === editingColor;
          chips[i].classList.toggle('is-on', on);
          chips[i].style.background = on ? c : 'var(--card)';
          chips[i].style.color = on ? '#fff' : c;
        }
        break;
      }
      case 'save-exam': {
        var ec = document.getElementById('e-course').value;
        var ed = document.getElementById('e-date').value;
        if (!ec || !ed) { toast('请选择课程并填写日期'); break; }
        Store.saveExam({
          id: editingExamId, course: ec, date: ed,
          time: document.getElementById('e-time').value || '09:00',
          location: document.getElementById('e-loc').value.trim() || '地点待定',
          type: document.getElementById('e-type').value.trim() || '期末考试'
        });
        closeSheet();
        render();
        toast(editingExamId ? '考试已保存' : '考试已添加');
        break;
      }
      case 'open-exam': openExamSheet(el.getAttribute('data-id')); break;
      case 'edit-exam': closeSheet(); setTimeout(function () { openExamForm(el.getAttribute('data-id')); }, 320); break;
      case 'delete-exam':
        id = el.getAttribute('data-id');
        if (id && confirm('确定删除这场考试？')) {
          Store.removeExam(id);
          closeSheet();
          render();
          toast('考试已删除');
        }
        break;
      case 'preview-import': {
        text = document.getElementById('importText').value;
        pendingImports = parseImport(text);
        if (!pendingImports.length) { toast('没有识别到有效内容'); break; }
        openSheet('导入预览', importPreviewHTML());
        break;
      }
      case 'confirm-import': {
        var added = 0;
        pendingImports.forEach(function (it) {
          if (it.status !== 'new') return;
          Store.saveCourse({
            name: it.name, weekday: it.weekday, start: it.start, end: it.end,
            location: it.location, teacher: it.teacher,
            weekStart: it.weekStart, weekEnd: it.weekEnd, parity: it.parity,
            leadMinutes: null,
            color: Store.PALETTE[Store.activeCourses().length % Store.PALETTE.length]
          });
          added += 1;
        });
        Store.setDemo(false);
        closeSheet();
        pendingImports = [];
        render();
        toast('已导入 ' + added + ' 门课程');
        break;
      }
      case 'import-data': {
        var input = document.getElementById('importJson');
        var file = document.getElementById('importJsonFile');
        if (file && file.files && file.files[0]) {
          var reader = new FileReader();
          reader.onload = function () { applyImportedData(String(reader.result || '')); };
          reader.readAsText(file.files[0]);
        } else {
          applyImportedData(input ? input.value : '');
        }
        break;
      }
      case 'export-data':
        download('自律我最棒-学习数据-' + todayISO(nowDate()) + '.json', Store.export(), 'application/json;charset=utf-8');
        toast('已导出学习数据');
        break;
      case 'restore-backup':
        if (Store.restoreBackup()) {
          ensureDerived();
          render();
          toast('已恢复到最近一次自动备份');
        } else { toast('还没有可用的自动备份'); }
        break;
      case 'reset-data':
        if (confirm('清空全部数据会删除课表、考试、笔记与作业，且不可恢复，确定继续？')) {
          Store.reset();
          ensureDerived();
          selectedWeek = currentWeek();
          selectedDay = nowWeekday();
          render();
          toast('已清空全部数据');
        }
        break;
      case 'test-alarm': {
        var testRes = Alarm.test();
        if (!testRes) { toast('请先在课表里添加课程'); }
        break;
      }
      case 'preview-ring':
        if (!Store.settings().ringtoneData) { toast('还没有选择铃声，请先在下方选择本机音频'); break; }
        Alarm.previewRing();
        break;
      case 'clear-ringtone-audio': Store.setSetting('ringtoneData', ''); render(); toast('已恢复默认铃声'); break;
      case 'dismiss-alarm': dismissAlarm(); break;
      case 'snooze-alarm': snoozeAlarm(); break;
      case 'request-notify':
        Alarm.requestNotify().then(function (p) {
          if (p === 'granted') toast('通知权限已开启');
          else if (p === 'unsupported') toast('当前浏览器不支持系统通知');
          else toast('通知权限未开启，可在浏览器设置中允许');
        });
        break;
      case 'toggle-setting': {
        var key = el.getAttribute('data-key');
        if (key === 'themeDark') { handleAction('toggle-theme', el); break; }
        var on = !Store.settings()[key];
        Store.setSetting(key, on);
        el.classList.toggle('on', on);
        el.setAttribute('aria-checked', on ? 'true' : 'false');
        if (key === 'notify' && on) Alarm.requestNotify();
        if (key === 'voice' && on) Alarm.previewRing();
        render();
        if ((key === 'voice' || key === 'vibrate') && on) {
          var acked = false;
          try { acked = localStorage.getItem('zhishi.bgHelpAck') === '1'; } catch (e) {}
          if (!acked) setTimeout(openBackgroundHelp, 350);
        }
        toast((on ? '已开启 · ' : '已关闭 · ') + ({ vibrate: '振动', voice: '语音呼叫', notify: '系统通知', autoReview: '课后自动重温' }[key] || key));
        break;
      }
      case 'toggle-theme': {
        var dark = Store.settings().theme !== 'dark';
        Store.setSetting('theme', dark ? 'dark' : 'light');
        applyTheme();
        render();
        toast(dark ? '已切换深色模式' : '已切换浅色模式');
        break;
      }
      case 'set-lead': {
        var lead = Number(el.getAttribute('data-value'));
        Store.setSetting('leadMinutes', lead);
        var chipsEls = el.parentNode.querySelectorAll('.chip');
        for (var j = 0; j < chipsEls.length; j++) chipsEls[j].classList.toggle('is-on', Number(chipsEls[j].getAttribute('data-value')) === lead);
        toast('默认提前量已设为 ' + lead + ' 分钟');
        break;
      }
      case 'save-lead-custom': {
        var lc = document.getElementById('leadCustom');
        var lv = Math.max(1, Math.min(120, Number(lc && lc.value) || Number(Store.settings().leadMinutes) || 20));
        Store.setSetting('leadMinutes', lv);
        render();
        toast('默认提前量已设为 ' + lv + ' 分钟');
        break;
      }
      case 'checkin': {
        var cst = Store.addCheckin();
        render();
        toast('打卡成功，已连续 ' + cst + ' 天');
        break;
      }
      case 'checkin-stats': checkinStatsSheet(); break;
      case 'ck-prev': {
        var py = parseInt((checkinYm || '').slice(0, 4), 10), pm = parseInt((checkinYm || '').slice(5, 7), 10) - 1;
        if (pm < 1) { pm = 12; py--; }
        checkinStatsSheet(py + '-' + (pm < 10 ? '0' + pm : '' + pm));
        break;
      }
      case 'ck-next': {
        var ny = parseInt((checkinYm || '').slice(0, 4), 10), nm = parseInt((checkinYm || '').slice(5, 7), 10) + 1;
        if (nm > 12) { nm = 1; ny++; }
        checkinStatsSheet(ny + '-' + (nm < 10 ? '0' + nm : '' + nm));
        break;
      }
      case 'ck-today': checkinYm = ''; checkinStatsSheet(); break;
      case 'set-semester': {
        Store.setSemester(el.getAttribute('data-value'));
        listenCourseId = '';
        noteFilterCourseId = '';
        render();
        toast('已切换到 ' + Store.activeSemester());
        break;
      }
      case 'set-scene': {
        var sc = el.getAttribute('data-value');
        if (Speech.isRecording() || simulating) { toast('请先结束当前记录'); break; }
        studyScene = sc;
        listenCourseId = sc === '上课' ? (courseGroups()[0] ? courseGroups()[0].id : '') : ('scene-' + sc);
        render();
        break;
      }
      case 'pick-media': { var mEl = document.getElementById('mediaFile'); if (mEl) mEl.click(); break; }
      case 'play-media': {
        var mid = el.getAttribute('data-id');
        idbGet(mid).then(function (blob) {
          if (!blob) { toast('文件不存在'); return; }
          var mm = (Store.media() || []).filter(function (x) { return x.id === mid; })[0] || {};
          var url = URL.createObjectURL(blob);
          var tag = (blob.type && blob.type.indexOf('video') === 0)
            ? '<video controls autoplay playsinline src="' + url + '" style="width:100%;border-radius:12px"></video>'
            : '<audio controls autoplay src="' + url + '" style="width:100%"></audio>';
          openSheet(mm.name || '播放', tag + '<button class="btn btn-quiet btn-block" style="margin-top:10px" data-action="close-sheet">关闭</button>');
        }).catch(function () { toast('无法读取文件'); });
        break;
      }
      case 'delete-media': {
        var did = el.getAttribute('data-id');
        idbDel(did).catch(function () {});
        Store.removeMedia(did);
        render();
        toast('已删除');
        break;
      }
      case 'toggle-voice-picker': {
        var vpEl0 = document.getElementById('voicePickerPanel');
        if (vpEl0) {
          var opening = vpEl0.style.display === 'none' || !vpEl0.style.display;
          vpEl0.style.display = opening ? 'block' : 'none';
        }
        break;
      }
      case 'set-voice-uri': {
        var vidx = el.getAttribute('data-idx');
        var vuri = '';
        if (vidx !== null && vidx !== '') { var vv = voiceListCache[Number(vidx)]; vuri = vv ? vv.voiceURI : ''; }
        Store.setSetting('voiceURI', vuri);
        var vpEl = document.getElementById('voicePickerPanel');
        if (vpEl) {
          var vchips = vpEl.querySelectorAll('.voice-chip');
          for (var vi = 0; vi < vchips.length; vi++) vchips[vi].classList.remove('is-on');
          el.classList.add('is-on');
        }
        var nmEl = document.getElementById('voiceStyleName');
        if (nmEl) nmEl.textContent = '当前：' + currentVoiceName(vuri);
        var okPrev = Alarm.previewVoice ? Alarm.previewVoice(vuri) : false;
        toast(okPrev ? ('正在试听：' + currentVoiceName(vuri)) : '已选择该发音人');
        break;
      }
      case 'test-voice': {
        var okv = Alarm.testVoice ? Alarm.testVoice() : false;
        toast(okv ? '已播放测试语音（如无声，请检查音量/静音键）' : '当前浏览器不支持语音播报');
        break;
      }
      case 'replay-alarm-voice': {
        if (lastTriggered && Alarm.speakText) {
          var okr = Alarm.speakText(lastTriggered.text);
          toast(okr ? '正在播放语音播报' : '播报失败，请检查音量与静音');
        }
        break;
      }
      case 'set-rate': {
        var r = Number(el.getAttribute('data-value'));
        Alarm.setRate(r);
        var rc = el.parentNode.querySelectorAll('.chip');
        for (var k = 0; k < rc.length; k++) rc[k].classList.toggle('is-on', Number(rc[k].getAttribute('data-value')) === r);
        toast(r === 1 ? '已切回实时' : '演示加速 ×' + r);
        break;
      }
      case 'shift-time':
        Alarm.shiftMinutes(Number(el.getAttribute('data-minutes')));
        render();
        toast('虚拟时间已前进 ' + el.getAttribute('data-minutes') + ' 分钟');
        break;
      case 'jump-next': jumpToNextClass(); break;
      case 'goto-schedule': switchTab('schedule'); break;
      case 'goto-study-notes': setTab('study'); currentTab = 'study'; studyTab = 'notes'; render(); break;
      case 'start-lecture': beginLecture(); break;
      case 'stop-lecture': stopLecture(); break;
      case 'simulate-lecture': simulateLecture(); break;
      case 'select-course':
        if (Speech.isRecording() || simulating) { toast('请先结束当前听讲'); return; }
        listenCourseId = el.getAttribute('data-course-id');
        render();
        break;
      case 'select-summary-course':
        summaryCourseId = el.getAttribute('data-course-id');
        render();
        break;
      case 'goto-listen': {
        var cid = el.getAttribute('data-course-id');
        if (cid) listenCourseId = cid;
        closeSheet();
        setTab('study');
        currentTab = 'study';
        studyTab = 'listen';
        render();
        break;
      }
      case 'go-summary': {
        var targetId = el.getAttribute('data-course-id');
        var targetName = el.getAttribute('data-course-name');
        if (targetId) summaryCourseId = targetId;
        else if (targetName) {
          var g = courseGroups().filter(function (x) { return x.name === targetName; })[0];
          if (g) summaryCourseId = g.id;
        }
        closeSheet();
        setTab('study');
        currentTab = 'study';
        studyTab = 'summary';
        render();
        break;
      }
      case 'open-note': closeSheet(); setTimeout(function () { openNoteSheet(el.getAttribute('data-id')); }, 60); break;
      case 'new-manual-note': openNoteForm(null, listenCourseId); break;
      case 'edit-note': closeSheet(); setTimeout(function () { openNoteForm(el.getAttribute('data-id')); }, 320); break;
      case 'save-note': {
        var courseSel = document.getElementById('n-course').value;
        var g2 = groupById(courseSel);
        var bodyText = document.getElementById('n-text').value.trim();
        var summaryText = document.getElementById('n-summary').value.trim();
        if (!g2) { toast('请选择课程'); break; }
        var payloadNote = {
          courseId: g2.id, courseName: g2.name,
          date: document.getElementById('n-date').value || todayISO(nowDate()),
          duration: Number(document.getElementById('n-duration').value) || 0,
          text: bodyText,
          summary: summaryText,
          manual: !editingNoteId,
          updatedAt: todayISO(nowDate())
        };
        var _oldN = editingNoteId ? Store.get().notes.filter(function (x) { return x.id === editingNoteId; })[0] : null;
        payloadNote.semester = _oldN ? (_oldN.semester || Store.activeSemester()) : Store.activeSemester();
        payloadNote.attachments = noteAttachBuf.slice();
        if (editingNoteId) {
          var old = Store.get().notes.filter(function (x) { return x.id === editingNoteId; })[0];
          payloadNote.manual = old ? old.manual : false;
          payloadNote.keywords = null;
          payloadNote.points = null;
          payloadNote.quiz = null;
          if (!summaryText || summaryText === editingOriginalSummary) payloadNote.summary = '';
          Store.updateNote(editingNoteId, payloadNote);
          var updated = Store.get().notes.filter(function (x) { return x.id === editingNoteId; })[0];
          if (updated) {
            deriveNote(updated);
            Store.updateNote(updated.id, { summary: updated.summary, keywords: updated.keywords, points: updated.points, quiz: updated.quiz });
          }
          toast('笔记已更新');
          render();
          openNoteSheet(editingNoteId);
        } else {
          deriveNote(payloadNote);
          Store.addNote(payloadNote);
          var addedTasks = addTasksFromNote(payloadNote);
          Store.setDemo(false);
          closeSheet();
          render();
          toast(addedTasks ? ('笔记已保存，' + addedTasks + ' 项作业已加入待办') : '笔记已保存');
          setTimeout(function () { openNoteSheet(payloadNote.id); }, 200);
        }
        break;
      }
      case 'del-note-attach': {
        var aid = el.getAttribute('data-id');
        noteAttachBuf = noteAttachBuf.filter(function (x) { return x.id !== aid; });
        idbDel(aid).catch(function () {});
        renderNoteAttachList();
        break;
      }
      case 'open-attachment': {
        var oid = el.getAttribute('data-id');
        var oname = el.getAttribute('data-name') || 'attachment';
        idbGet(oid).then(function (blob) {
          if (!blob) { toast('附件不存在'); return; }
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = oname;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        }).catch(function () { toast('无法读取附件'); });
        break;
      }
      case 'delete-note':
        id = el.getAttribute('data-id');
        if (id && confirm('确定删除这篇课堂笔记？关联作业也会移除。')) {
          Store.removeNote(id);
          closeSheet();
          render();
          toast('笔记已删除');
        }
        break;
      case 'start-review':
        openReviewSheet(el.getAttribute('data-course-id'));
        break;
      case 'finish-review': {
        var rid = el.getAttribute('data-course-id');
        var rg = groupById(rid);
        if (!rg) { toast('课程不存在'); break; }
        var rr = Store.completeReview(rg.id, rg.name);
        closeSheet();
        render();
        toast('已完成复习，下次 ' + fmtDateCN(rr.nextReviewAt) + '（第 ' + rr.stage + ' 阶段）');
        break;
      }
      case 'toggle-quiz': {
        var card = el.closest('.quiz-card');
        if (card) {
          card.classList.toggle('reveal');
          el.textContent = card.classList.contains('reveal') ? '隐藏答案' : '显示答案';
        }
        break;
      }
      case 'toggle-task': {
        Store.toggleTask(el.getAttribute('data-id'));
        render();
        toast('已更新待办');
        break;
      }
      case 'delete-task':
        Store.removeTask(el.getAttribute('data-id'));
        render();
        toast('待办已删除');
        break;
      case 'save-task': {
        var tid = document.getElementById('t-course').value;
        var tt = document.getElementById('t-title').value.trim();
        if (!tid || !tt) { toast('请选择课程并填写作业'); break; }
        var tg = groupById(tid);
        var createdTask = Store.addTask({
          courseId: tid, courseName: tg ? tg.name : '',
          title: tt, dueDate: document.getElementById('t-due').value || ''
        });
        closeSheet();
        render();
        toast(createdTask ? '作业已添加' : '已有相同作业，未重复添加');
        break;
      }
      case 'toggle-prep': {
        var examId = el.getAttribute('data-exam-id');
        var index = Number(el.getAttribute('data-index'));
        if (!examId) { toast('请先为该课程添加考试'); break; }
        Store.togglePrep(examId, index);
        render();
        break;
      }
      case 'export-report': {
        var rcid = el.getAttribute('data-course-id');
        var rcg = groupById(rcid);
        var rt = reportToText(rcid, rcg ? rcg.name : '');
        if (rt) copyText(rt, '期末总结已复制'); else toast('暂无可导出的总结');
        break;
      }
      case 'background-help': openBackgroundHelp(); break;
      case 'ack-bg-help':
        try { localStorage.setItem('zhishi.bgHelpAck', '1'); } catch (e) {}
        closeSheet();
        break;
      case 'export-ics':
        exportICS();
        try { localStorage.setItem('zhishi.bgHelpAck', '1'); } catch (e) {}
        closeSheet();
        toast('已导出 .ics：请在系统日历中打开并允许通知');
        break;
      case 'install-app':
        if (deferredPrompt) {
          deferredPrompt.prompt();
          deferredPrompt.userChoice.then(function (choice) {
            toast(choice.outcome === 'accepted' ? '已开始安装' : '已取消安装');
          });
          deferredPrompt = null;
        } else {
          openInstallGuide();
        }
        break;
      case 'copy-link':
        copyText(location.href, '链接已复制，粘贴到手机浏览器打开即可');
        break;
      case 'select-day':
        selectedDay = Number(el.getAttribute('data-day'));
        render();
        break;
      case 'week-prev':
        selectedWeek = Math.max(1, selectedWeek - 1);
        render();
        break;
      case 'week-next':
        selectedWeek = Math.min(Store.totalWeeks(), selectedWeek + 1);
        render();
        break;
      case 'week-current':
        selectedWeek = currentWeek();
        selectedDay = nowWeekday();
        render();
        break;
      case 'edit-profile': openProfileForm(); break;
      case 'save-profile':
        Store.updateProfile({
          name: document.getElementById('p-name').value.trim() || '同学',
          school: document.getElementById('p-school').value.trim(),
          major: document.getElementById('p-major').value.trim(),
          grade: document.getElementById('p-grade').value.trim(),
          avatar: (document.getElementById('p-avatar') ? document.getElementById('p-avatar').value : '')
        });
        Store.setTerm(document.getElementById('p-start').value, document.getElementById('p-weeks').value);
        closeSheet();
        render();
        toast('资料已保存');
        break;
      case 'finish-onboarding': {
        var mode = el.getAttribute('data-mode');
        Store.updateProfile({
          name: document.getElementById('o-name').value.trim() || '同学',
          school: document.getElementById('o-school').value.trim(),
          major: document.getElementById('o-major').value.trim()
        });
        Store.setTerm(document.getElementById('o-start').value, document.getElementById('o-weeks').value);
        Store.setSetting('onboarded', true);
        if (mode === 'empty') {
          var st = Store.get();
          st.courses = [];
          st.exams = [];
          st.notes = [];
          st.reviews = [];
          st.tasks = [];
          st.fired = [];
          listenCourseId = '';
          summaryCourseId = '';
          noteFilterCourseId = '';
          selectedWeek = currentWeek();
          selectedDay = nowWeekday();
          Store.setDemo(false);
          Store.recompute();
          Store.save();
          closeSheet();
          render();
          setTimeout(openImportSheet, 350);
        } else {
          closeSheet();
          render();
          toast('设置完成，开始你的学习节律');
        }
        break;
      }
      default: break;
    }
  }

  function jumpToNextClass() {
    var n = nextClass(nowDate());
    if (!n) { toast('未来 14 天没有课程'); return; }
    if (n.state === 'ongoing') { toast('该课程正在上课，可直接体验呼叫'); return; }
    var now = nowDate();
    var targetDate = new Date(now.getTime());
    if (n.state === 'future') {
      for (var d = 1; d <= 14; d++) {
        var cand = new Date(now.getTime() + d * 86400000);
        if (Store.activeCoursesOfDay(Store.weekdayOf(cand), cand).length) { targetDate = cand; break; }
      }
    }
    var lead = Number(n.course.leadMinutes) || Number(Store.settings().leadMinutes) || 20;
    var startMin = Store.parseTime(n.course.start);
    var targetMin = startMin - lead + 1;
    if (targetMin < 0) targetMin += 1440;
    targetDate.setHours(Math.floor(targetMin / 60), targetMin % 60, 0, 0);
    var delta = Math.round((targetDate.getTime() - now.getTime()) / 60000);
    if (delta > 0) Alarm.shiftMinutes(delta); else Alarm.check();
    render();
    toast('已进入课前提醒窗口，铃声即将触发');
  }

  function bindFloatButton(el, onTap) {
    if (!el) return;
    el.style.left = '';
    el.style.top = '';
    el.style.right = '';
    el.style.bottom = '';
    el.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      onTap();
    });
  }

  function setupAiFab() {
    try {
      localStorage.removeItem('zhishi.aiFab');
      localStorage.removeItem('zhishi.fab');
    } catch (e) {}
    bindFloatButton(document.getElementById('aiFab'), openAIChat);
    bindFloatButton(document.getElementById('mainFab'), function () { openCourseForm(null); });
    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'ai-input') {
        aiDraft = e.target.value;
        e.target.style.height = 'auto';
        e.target.style.height = Math.min(e.target.scrollHeight, 220) + 'px';
      }
    });
  }

  function syncAppHeight() {
    var h = window.innerHeight || 0;
    if (h > 200) document.documentElement.style.setProperty('--app-h', h + 'px');
  }

  function avatarHTML(av, fallback) {
    if (av && av.indexOf('data:') === 0) return '<img src="' + av + '" alt="头像" />';
    if (av && av.indexOf('img:') === 0) return '<img src="' + esc(av.slice(4)) + '" alt="头像" />';
    if (av && av.indexOf('emoji:') === 0) return '<span>' + esc(av.slice(6)) + '</span>';
    return '<span>' + esc(((fallback || '知')).slice(0, 1)) + '</span>';
  }

  var lgAvatar = '';
  function paintGateAvatar() {
    var box = document.getElementById('lgAvatar');
    var nameEl = document.getElementById('lgName');
    if (box) box.innerHTML = avatarHTML(lgAvatar, nameEl ? nameEl.value : '知');
    var btns = document.querySelectorAll('.lg-avpick');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('is-on', btns[i].getAttribute('data-av') === lgAvatar);
  }

  function shrinkAvatar(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        try {
          var s = Math.min(1, 256 / Math.max(im.naturalWidth, im.naturalHeight));
          var cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(im.naturalWidth * s));
          cv.height = Math.max(1, Math.round(im.naturalHeight * s));
          cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
          cb(cv.toDataURL('image/jpeg', 0.85));
        } catch (e) { cb(String(fr.result)); }
      };
      im.onerror = function () { cb(String(fr.result)); };
      im.src = String(fr.result);
    };
    fr.readAsDataURL(file);
  }

  function initLoginGate() {
    var gate = document.getElementById('loginGate');
    if (!gate) return;
    var p = Store.get().profile;
    lgAvatar = p.avatar || '';
    var nameInput = document.getElementById('lgName');
    if (nameInput) nameInput.value = p.name || '';
    var opts = ['🧑🏻‍🎓', '🦊', '🐼', '🐯', '🐳', '🦉', '🐧', '🐨', '🦁', '🌙'];
    var list = document.getElementById('lgAvatarList');
    if (list) {
      list.innerHTML = opts.map(function (e) { return '<button type="button" class="lg-avpick" data-av="emoji:' + e + '">' + e + '</button>'; }).join('');
      list.addEventListener('click', function (ev) {
        var b = ev.target.closest('.lg-avpick');
        if (!b) return;
        lgAvatar = b.getAttribute('data-av');
        paintGateAvatar();
      });
    }
    var file = document.getElementById('lgAvatarFile');
    if (file) file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (f) shrinkAvatar(f, function (url) { lgAvatar = url; paintGateAvatar(); });
    });
    var enter = document.getElementById('lgEnter');
    if (enter) enter.addEventListener('click', function () {
      var nm = ((nameInput && nameInput.value) || '').trim();
      if (!nm) { toast('请先填写昵称'); if (nameInput) nameInput.focus(); return; }
      Store.updateProfile({ name: nm, avatar: lgAvatar || '' });
      gate.classList.add('hidden');
      render(true);
      toast('欢迎，' + nm);
    });
    paintGateAvatar();
  }

  function startStatusClock() {
    var last = '';
    function tick() {
      var d = new Date(Date.now() + (480 + new Date().getTimezoneOffset()) * 60000);
      var p = function (n) { return n < 10 ? '0' + n : '' + n; };
      var s = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
      if (s !== last) {
        last = s;
        var el = document.getElementById('statusClock');
        if (el) el.textContent = s;
        var tc = document.getElementById('topClock');
        if (tc) tc.textContent = s;
      }
    }
    tick();
    global.setInterval(tick, 250);
  }

  function permsAlreadyAcked() {
    try { if (localStorage.getItem('zl_perms_ok') === '1') return true; } catch (e) {}
    return !!(Store.settings && Store.settings().permsAcked);
  }

  function openPermsSheet() {
    openSheet('使用前请确认权限',
      '<div class="perm-list">' +
      '<div class="perm-item"><div class="perm-ico">🎤</div><div class="perm-body"><div class="perm-t">麦克风</div><div class="perm-d">课堂录音、语音输入笔记时使用</div></div></div>' +
      '<div class="perm-item"><div class="perm-ico">📷</div><div class="perm-body"><div class="perm-t">相机 / 相册</div><div class="perm-d">拍照提问、拍摄作业、上传头像时使用</div></div></div>' +
      '<div class="perm-item"><div class="perm-ico">🔔</div><div class="perm-body"><div class="perm-t">通知</div><div class="perm-d">课前 / 课后提醒（切到后台时）</div></div></div>' +
      '<div class="perm-item"><div class="perm-ico">📋</div><div class="perm-body"><div class="perm-t">剪贴板</div><div class="perm-d">复制 B 站讲解链接时使用</div></div></div>' +
      '</div>' +
      '<div class="lecture-hint">这些权限只会在你实际用到对应功能时，才由系统弹出申请；你可以随时在手机系统设置里关闭。</div>' +
      '<button class="btn btn-primary btn-block" style="margin-top:12px" data-action="ack-perms">我已知晓，开始使用</button>' +
      '<button class="btn btn-quiet btn-block" style="margin-top:8px" data-action="ask-notify">现在去开启通知</button>');
  }

  function init() {
    syncAppHeight();
    window.addEventListener('resize', syncAppHeight);
    window.addEventListener('orientationchange', syncAppHeight);
    Store.init();
    Store.onSaveError = function () { toast('本机存储空间不足，最新修改没有保存，请先导出备份'); };
    ensureDerived();
    applyTheme();
    selectedWeek = currentWeek();
    selectedDay = nowWeekday();
    var groups = courseGroups();
    listenCourseId = groups[0] ? groups[0].id : '';
    var firstNote = Store.get().notes[0];
    summaryCourseId = firstNote && firstNote.courseId ? firstNote.courseId : (groups[0] ? groups[0].id : '');
    setTab('today');
    Alarm.setOnAlarm(showAlarm);
    Alarm.start();
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = function () {
          if (currentTab === 'alarm') render();
        };
      }
    } catch (e) {}
    startStatusClock();
    try { loadAfterClassShown(); checkAfterClass(); global.setInterval(checkAfterClass, 20000); } catch (e) {}
    var unlockOnce = function () {
      try { Alarm.unlock(); } catch (e) {}
      document.removeEventListener('pointerdown', unlockOnce);
      document.removeEventListener('touchstart', unlockOnce);
    };
    document.addEventListener('pointerdown', unlockOnce, { passive: true });
    document.addEventListener('touchstart', unlockOnce, { passive: true });
    initLoginGate();
    render(true);
    updateLive();
    setupAiFab();
    if (!permsAlreadyAcked()) { try { openPermsSheet(); } catch (e) {} }

    document.addEventListener('click', function (e) {
      var studyBtn = e.target.closest('[data-study-tab]');
      if (studyBtn) {
        studyTab = studyBtn.getAttribute('data-study-tab');
        render();
        return;
      }
      var tabBtn = e.target.closest('#tabbar [data-tab]');
      if (tabBtn) { switchTab(tabBtn.getAttribute('data-tab')); return; }
      var actionEl = e.target.closest('[data-action]');
      if (actionEl) {
        e.preventDefault();
        handleAction(actionEl.getAttribute('data-action'), actionEl);
      }
    });

    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'noteSearch') {
        noteQuery = e.target.value.trim();
        var list = document.getElementById('noteList');
        if (list) list.innerHTML = notesListHTML();
      }
    });

    document.addEventListener('change', function (e) {
      if (!e.target || !e.target.files || !e.target.files[0]) return;
      if (e.target.id === 'importFile') importTextFile(e.target.files[0]);
      else if (e.target.id === 'importImage') importImageFile(e.target.files[0]);
      else if (e.target.id === 'mediaFile') {
        var mf = e.target.files[0];
        e.target.value = '';
        var mid2 = 'f' + Date.now() + Math.random().toString(16).slice(2, 6);
        idbPut(mid2, mf).then(function () {
          Store.addMedia({ id: mid2, scene: studyScene, name: mf.name, type: mf.type, size: mf.size, date: todayISO(nowDate()) });
          render();
          toast('已保存到「' + studyScene + '」');
        }).catch(function () { toast('保存失败'); });
      }
      else if (e.target.id === 'noteFile') {
        var nf = e.target.files[0];
        e.target.value = '';
        var nid = 'a' + Date.now() + Math.random().toString(16).slice(2, 6);
        idbPut(nid, nf).then(function () {
          noteAttachBuf.push({ id: nid, name: nf.name, type: nf.type, size: nf.size });
          renderNoteAttachList();
          toast('附件已添加');
        }).catch(function () { toast('附件保存失败'); });
      }
      else if (e.target.id === 'ai-image' || e.target.id === 'ai-gallery') {
        var aiFile = e.target.files[0];
        e.target.value = '';
        handleAiImage(aiFile);
      }
      else if (e.target.id === 'rtFile') {
        var rf = e.target.files[0];
        e.target.value = '';
        if (rf.size > 1200 * 1024) { toast('音频太大了，请选 1.2MB 以内的文件'); return; }
        var rr = new FileReader();
        rr.onload = function () {
          Store.setSetting('ringtoneData', String(rr.result || ''));
          render();
          toast('已设为自定义铃声');
        };
        rr.readAsDataURL(rf);
      }
      else if (e.target.id === 'importJsonFile') {
        var jr = new FileReader();
        jr.onload = function () {
          var ta = document.getElementById('importJson');
          if (ta) ta.value = String(jr.result || '');
          toast('文件已读取，确认无误后点「导入并覆盖当前数据」');
        };
        jr.readAsText(e.target.files[0]);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (document.getElementById('alarmLayer').classList.contains('open')) dismissAlarm();
        else closeSheet();
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        Alarm.check();
        updateLive();
      }
    });

    setInterval(updateLive, 1000);

    // 启动改为登录页，不再自动弹出新手引导
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.App = { render: render, toast: toast, exportICS: exportICS };
})(window);