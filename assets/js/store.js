(function (global) {
  'use strict';

  var KEY = 'zhishi.v2';
  var LEGACY_KEY = 'zhishi.v1';
  var BACKUP_KEY = 'zhishi.backup.v2';
  var PALETTE = ['#0e7c66', '#9a6b32', '#3f6d9e', '#8a5a7a', '#5f7a3f', '#a45a3f', '#4f6d6a', '#7a6a3f'];
  var REVIEW_INTERVALS = [1, 3, 7, 15];

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function toISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function parseDate(iso) { return new Date(iso + 'T00:00:00'); }

  function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  function addDays(iso, days) {
    var d = parseDate(iso);
    d.setDate(d.getDate() + days);
    return toISO(d);
  }

  function weekdayOf(d) { var w = d.getDay(); return w === 0 ? 7 : w; }

  function parseTime(str) {
    var parts = (str || '00:00').split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1] || '0', 10);
  }

  function defaultCourses() {
    var rows = [
      ['高等数学 A', '陈立衡', '启明楼 A301', 1, '08:00', '09:40', 1, 16, 'all', 20],
      ['大学英语（三）', '沈知微', '逸夫楼 B212', 1, '10:00', '11:40', 1, 16, 'all', 15],
      ['数据结构与算法', '周予安', '信息楼 C408', 1, '14:00', '15:40', 1, 16, 'all', 20],
      ['计算机网络', '顾承宇', '信息楼 C302', 2, '08:00', '09:40', 1, 16, 'all', 20],
      ['概率论与数理统计', '陈立衡', '启明楼 A208', 2, '10:00', '11:40', 1, 16, 'all', 20],
      ['体育（羽毛球）', '罗骁', '东区体育馆', 2, '15:00', '16:40', 1, 16, 'all', 25],
      ['数据结构与算法', '周予安', '信息楼 C408', 3, '08:00', '09:40', 1, 16, 'all', 20],
      ['马克思主义基本原理', '韩慕之', '博雅楼 D101', 3, '14:00', '15:40', 1, 12, 'all', 20],
      ['大学英语（三）', '沈知微', '逸夫楼 B212', 3, '16:00', '17:40', 1, 16, 'all', 15],
      ['高等数学 A', '陈立衡', '启明楼 A301', 4, '10:00', '11:40', 1, 16, 'all', 20],
      ['计算机网络', '顾承宇', '信息楼 C302', 4, '14:00', '15:40', 1, 16, 'all', 20],
      ['创新创业基础', '苏景行', '求是楼 E305', 4, '16:00', '17:40', 1, 8, 'all', 20],
      ['概率论与数理统计', '陈立衡', '启明楼 A208', 5, '08:00', '09:40', 1, 16, 'all', 20],
      ['马克思主义基本原理', '韩慕之', '博雅楼 D101', 5, '10:00', '11:40', 1, 12, 'all', 20]
    ];
    return rows.map(function (x, i) {
      return {
        id: 'c' + (i + 1), name: x[0], teacher: x[1], location: x[2],
        weekday: x[3], start: x[4], end: x[5], weekStart: x[6], weekEnd: x[7],
        parity: x[8], leadMinutes: x[9], color: PALETTE[i % PALETTE.length]
      };
    });
  }

  function defaultExams() {
    return [
      { id: 'e1', course: '大学英语（三）', date: '2026-12-22', time: '09:00', location: '逸夫楼 B212', type: '期末考试' },
      { id: 'e2', course: '高等数学 A', date: '2026-12-26', time: '09:00', location: '启明楼 A301', type: '期末考试' },
      { id: 'e3', course: '数据结构与算法', date: '2027-01-05', time: '14:00', location: '信息楼 C408', type: '期末考试' },
      { id: 'e4', course: '计算机网络', date: '2027-01-09', time: '09:00', location: '信息楼 C302', type: '期末考试' }
    ];
  }

  function defaultNotes() {
    return [
      {
        id: 'n1', courseId: 'c1', courseName: '高等数学 A', date: '2026-12-03', start: '08:00', duration: 96,
        text: '今天讲泰勒公式与函数展开。核心结论是任何一个光滑函数在某一点附近都可以用多项式逼近，展开式中的余项决定了近似误差。麦克劳林公式是泰勒公式在零点处的特例。考试重点是一阶到三阶展开的书写规范，以及用拉格朗日余项估计误差。作业是教材 3.4 节第 5、7、9 题，周四上课前提交。'
      },
      {
        id: 'n2', courseId: 'c3', courseName: '数据结构与算法', date: '2026-12-02', start: '14:00', duration: 88,
        text: '本节讨论红黑树的五条性质与插入调整。红黑树是一种自平衡二叉搜索树，通过颜色约束保证最长路径不超过最短路径的两倍，因此查找、插入、删除的时间复杂度稳定在 O(log n)。插入后如果出现连续红节点，需要通过左旋、右旋和变色恢复性质。考点是三种失衡情况分别对应的调整方案。作业是实现插入并提交测试报告。'
      },
      {
        id: 'n3', courseId: 'c4', courseName: '计算机网络', date: '2026-12-01', start: '08:00', duration: 91,
        text: '本节课讲 TCP 三次握手与四次挥手。三次握手的目标是同步双方初始序列号并确认收发能力，第一次握手客户端发送 SYN，第二次服务端回复 SYN+ACK，第三次客户端发送 ACK。为什么不能两次握手，是因为无法防止历史连接请求造成的资源浪费。考试会考状态迁移图和半关闭状态。'
      },
      {
        id: 'n4', courseId: 'c5', courseName: '概率论与数理统计', date: '2026-12-04', start: '08:00', duration: 84,
        text: '本次课讲条件概率与贝叶斯公式。条件概率刻画在已知事件发生的前提下另一事件发生的可能性，全概率公式把复杂事件分解为若干互斥情形。贝叶斯公式用于由结果反推原因，是考试的高频考点，需要熟练掌握先验概率与后验概率的换算。作业是课后习题第 12 至 15 题。'
      }
    ];
  }

  function defaultReviews() {
    return [
      { courseId: 'c1', courseName: '高等数学 A', stage: 1, lastReviewedAt: '2026-12-05', nextReviewAt: '2026-12-06', count: 2 },
      { courseId: 'c3', courseName: '数据结构与算法', stage: 0, lastReviewedAt: '2026-12-04', nextReviewAt: '2026-12-06', count: 1 },
      { courseId: 'c4', courseName: '计算机网络', stage: 2, lastReviewedAt: '2026-12-05', nextReviewAt: '2026-12-12', count: 3 }
    ];
  }

  function defaultState() {
    return {
      version: 2,
      demo: false,
      profile: { name: '', school: '', major: '', grade: '', avatar: '' },
      term: { start: '2026-08-31', totalWeeks: 18 },
      settings: {
        leadMinutes: 20, voice: true, ring: true, notify: true, autoReview: true,
        rate: 1, theme: 'light', onboarded: false, autoBackup: true, ringtoneData: '', vibrate: false,
        voiceStyle: 'native', voiceURI: '', permsAcked: false
      },
      courses: [],
      timetables: [{ id: 'tb-1', name: '大一上' }],
      activeTimetableId: 'tb-1',
      semesters: ['大一上', '大一下', '大二上', '大二下', '大三上', '大三下', '大四上', '大四下'],
      activeSemester: '大一上',
      media: [],
      exams: [],
      notes: [],
      reviews: [],
      tasks: [],
      prep: [],
      fired: [],
      checkins: [],
      stats: { focusMinutes: 0, reviewCount: 0, alarmCount: 0, noteCount: 0 }
    };
  }

  function migrate(raw) {
    var base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    var out = Object.assign({}, base, raw);
    out.version = 2;
    out.profile = Object.assign({}, base.profile, raw.profile || {});
    out.settings = Object.assign({}, base.settings, raw.settings || {});
    out.term = Object.assign({}, base.term, raw.term || {});
    out.stats = Object.assign({}, base.stats, raw.stats || {});
    var wasDemo = out.demo === true || (!('demo' in raw) && raw.profile && raw.profile.name === '林清和');
    out.demo = false;
    if (wasDemo) {
      out.courses = []; out.exams = []; out.notes = []; out.reviews = []; out.tasks = []; out.fired = []; out.prep = [];
      out.timetables = [{ id: 'tb-1', name: '我的课表' }];
      out.activeTimetableId = 'tb-1';
      out.stats = Object.assign({}, out.stats || {}, { focusMinutes: 0, reviewCount: 0, alarmCount: 0, noteCount: 0 });
      out.profile = Object.assign({}, base.profile);
    }
    if (out.profile && out.profile.name === '林清和' && (out.profile.school === '云麓大学' || out.profile.major === '计算机科学与技术')) {
      out.profile = Object.assign({}, base.profile);
    }

    if (!Array.isArray(out.checkins)) out.checkins = [];
    if (!Array.isArray(out.timetables) || !out.timetables.length) {
      out.timetables = [{ id: 'tb-1', name: '我的课表' }];
    }
    out.timetables = out.timetables.map(function (t, i) {
      t = t || {};
      return { id: t.id || ('tb' + (i + 1)), name: t.name || ('课表 ' + (i + 1)) };
    });
    var ttValid = {};
    out.timetables.forEach(function (t) { ttValid[t.id] = true; });
    if (!out.activeTimetableId || !ttValid[out.activeTimetableId]) out.activeTimetableId = out.timetables[0].id;

    if (!Array.isArray(out.courses)) out.courses = base.courses;
    out.courses = out.courses.map(function (c, i) {
      var o = Object.assign({
        id: c.id || ('c' + (i + 1)),
        weekStart: 1,
        weekEnd: 16,
        parity: 'all',
        leadMinutes: null,
        color: PALETTE[i % PALETTE.length]
      }, c);
      if (!o.timetableId || !ttValid[o.timetableId]) o.timetableId = out.activeTimetableId;
      return o;
    });

    if (!Array.isArray(out.exams)) out.exams = base.exams;
    if (!Array.isArray(out.notes)) out.notes = base.notes;
    if (!Array.isArray(out.fired)) out.fired = [];
    if (!Array.isArray(out.reviews)) out.reviews = [];
    if (!Array.isArray(out.tasks)) out.tasks = [];
    if (!Array.isArray(out.prep)) out.prep = [];

    var byName = {};
    out.courses.forEach(function (c) { if (!byName[c.name]) byName[c.name] = c.id; });
    out.notes.forEach(function (n) {
      if (!n.courseId && byName[n.courseName]) n.courseId = byName[n.courseName];
      if (!n.updatedAt) n.updatedAt = n.date;
    });
    out.reviews.forEach(function (r) {
      if (!r.courseId && byName[r.courseName]) r.courseId = byName[r.courseName];
    });
    out.tasks.forEach(function (t) {
      if (!t.courseId && byName[t.courseName]) t.courseId = byName[t.courseName];
    });

    if (!Array.isArray(out.semesters) || !out.semesters.length) out.semesters = base.semesters.slice();
    if (!out.activeSemester || out.semesters.indexOf(out.activeSemester) < 0) out.activeSemester = out.semesters[0];
    if (!Array.isArray(out.media)) out.media = [];
    out.notes = (out.notes || []).map(function (n) { if (!n.semester) n.semester = out.activeSemester; return n; });
    var curT = out.timetables.filter(function (t) { return t.id === out.activeTimetableId; })[0] || out.timetables[0];
    var semT = out.timetables.filter(function (t) { return t.name === out.activeSemester; })[0];
    if (!semT && curT) { curT.name = out.activeSemester; semT = curT; }
    if (!semT) { semT = { id: 'tb-' + Date.now(), name: out.activeSemester }; out.timetables.push(semT); }
    out.activeTimetableId = semT.id;

    return out;
  }

  var state = null;

  var Store = {
    PALETTE: PALETTE,
    uid: uid,
    pad: pad,
    toISO: toISO,
    parseDate: parseDate,
    addDays: addDays,
    weekdayOf: weekdayOf,
    parseTime: parseTime,
    REVIEW_INTERVALS: REVIEW_INTERVALS,

    init: function () {
      var raw = null;
      try {
        raw = JSON.parse(global.localStorage.getItem(KEY));
        if (!raw) raw = JSON.parse(global.localStorage.getItem(LEGACY_KEY));
      } catch (e) { raw = null; }
      state = migrate(raw);
      this.recompute();
      this.save();
      return state;
    },

    get: function () {
      if (!state) this.init();
      return state;
    },

    save: function () {
      var text;
      try { text = JSON.stringify(state); } catch (e) { return state; }
      try {
        global.localStorage.setItem(KEY, text);
        global.localStorage.removeItem(LEGACY_KEY);
        this.saveError = false;
        this.maybeBackup();
      } catch (e) {
        try {
          global.localStorage.removeItem(BACKUP_KEY);
          global.localStorage.setItem(KEY, text);
          this.saveError = false;
        } catch (e2) {
          this.saveError = true;
          if (typeof this.onSaveError === 'function') this.onSaveError();
        }
      }
      return state;
    },

    maybeBackup: function () {
      if (!state || !state.settings.autoBackup) return;
      try {
        var last = this.lastBackup();
        if (last && Date.now() - last.at < 6 * 3600 * 1000) return;
        global.localStorage.setItem(BACKUP_KEY, JSON.stringify({ at: Date.now(), data: state }));
      } catch (e) { /* ignore quota */ }
    },

    lastBackup: function () {
      try {
        var raw = JSON.parse(global.localStorage.getItem(BACKUP_KEY));
        if (!raw || !raw.at) return null;
        return { at: raw.at, atText: new Date(raw.at).toLocaleString('zh-CN') };
      } catch (e) { return null; }
    },

    restoreBackup: function () {
      try {
        var raw = JSON.parse(global.localStorage.getItem(BACKUP_KEY));
        if (!raw || !raw.data) return false;
        this.replace(raw.data);
        return true;
      } catch (e) { return false; }
    },

    reset: function () {
      state = defaultState();
      this.recompute();
      this.save();
      return state;
    },

    replace: function (data) {
      state = migrate(data);
      this.recompute();
      this.save();
      return state;
    },

    export: function () {
      return JSON.stringify(this.get(), null, 2);
    },

    recompute: function () {
      var s = this.get();
      s.stats.noteCount = s.notes.length;
      s.stats.focusMinutes = s.notes.reduce(function (sum, n) { return sum + (n.manual ? 0 : (Number(n.duration) || 0)); }, 0);
      s.stats.reviewCount = s.reviews.reduce(function (sum, r) { return sum + (Number(r.count) || 0); }, 0);
      return s.stats;
    },

    isDemo: function () { return !!this.get().demo; },
    setDemo: function (flag) { this.get().demo = !!flag; this.save(); },

    currentWeek: function (date) {
      var s = this.get();
      var d = dayStart(date || new Date());
      var start = parseDate(s.term.start);
      if (!start || isNaN(start.getTime())) return 1;
      var diff = Math.floor((d.getTime() - start.getTime()) / 86400000);
      if (diff < 0) return 0;
      return Math.floor(diff / 7) + 1;
    },

    totalWeeks: function () { return Number(this.get().term.totalWeeks) || 18; },

    isCourseActive: function (course, date) {
      var w = this.currentWeek(date || new Date());
      if (w <= 0 || w > this.totalWeeks()) return false;
      var start = Number(course.weekStart) || 1;
      var end = Number(course.weekEnd) || this.totalWeeks();
      if (w < start || w > end) return false;
      if (course.parity === 'odd' && w % 2 === 0) return false;
      if (course.parity === 'even' && w % 2 === 1) return false;
      return true;
    },

    coursesOfDay: function (weekday) {
      var s = this.get();
      var tid = s.activeTimetableId;
      return s.courses
        .filter(function (c) { return Number(c.weekday) === Number(weekday) && c.timetableId === tid; })
        .sort(function (a, b) { return Store.parseTime(a.start) - Store.parseTime(b.start); });
    },

    activeCoursesOfDay: function (weekday, date) {
      var self = this;
      return this.coursesOfDay(weekday).filter(function (c) { return self.isCourseActive(c, date); });
    },

    courseById: function (id) {
      return this.get().courses.filter(function (c) { return c.id === id; })[0] || null;
    },

    courseConflicts: function (course) {
      var self = this;
      var tid = this.get().activeTimetableId;
      return this.get().courses.filter(function (c) {
        if (c.id === course.id) return false;
        if (c.timetableId !== tid) return false;
        if (Number(c.weekday) !== Number(course.weekday)) return false;
        var ws1 = Number(course.weekStart) || 1, we1 = Number(course.weekEnd) || 16;
        var ws2 = Number(c.weekStart) || 1, we2 = Number(c.weekEnd) || 16;
        if (we1 < ws2 || we2 < ws1) return false;
        if (course.parity !== 'all' && c.parity !== 'all' && course.parity !== c.parity) return false;
        var a1 = self.parseTime(course.start), a2 = self.parseTime(course.end);
        var b1 = self.parseTime(c.start), b2 = self.parseTime(c.end);
        return a1 < b2 && a2 > b1;
      });
    },

    saveCourse: function (data) {
      var s = this.get();
      if (!data.id) {
        data.id = uid('c');
        if (!data.color) data.color = PALETTE[s.courses.length % PALETTE.length];
        if (!data.timetableId) data.timetableId = s.activeTimetableId;
        s.courses.push(data);
      } else {
        for (var i = 0; i < s.courses.length; i++) {
          if (s.courses[i].id === data.id) { s.courses[i] = Object.assign({}, s.courses[i], data); break; }
        }
      }
      this.save();
      return s.courses;
    },

    semesters: function () { return this.get().semesters; },
    activeSemester: function () { return this.get().activeSemester; },
    setSemester: function (name) {
      var s = this.get();
      if (s.semesters.indexOf(name) < 0) s.semesters.push(name);
      s.activeSemester = name;
      var t = s.timetables.filter(function (x) { return x.name === name; })[0];
      if (!t) { t = { id: uid('tb'), name: name }; s.timetables.push(t); }
      s.activeTimetableId = t.id;
      this.save();
      return name;
    },
    media: function () { return this.get().media || []; },
    addMedia: function (m) {
      var s = this.get();
      if (!Array.isArray(s.media)) s.media = [];
      s.media.unshift(m);
      this.save();
      return m;
    },
    removeMedia: function (id) {
      var s = this.get();
      s.media = (s.media || []).filter(function (x) { return x.id !== id; });
      this.save();
    },

    removeCourse: function (id) {
      var s = this.get();
      s.courses = s.courses.filter(function (c) { return c.id !== id; });
      this.save();
    },

    timetables: function () { return this.get().timetables; },
    activeTimetableId: function () { return this.get().activeTimetableId; },
    activeTimetable: function () {
      var s = this.get();
      return s.timetables.filter(function (t) { return t.id === s.activeTimetableId; })[0] || s.timetables[0] || null;
    },
    activeCourses: function () {
      var s = this.get();
      return s.courses.filter(function (c) { return c.timetableId === s.activeTimetableId; });
    },
    setActiveTimetable: function (id) {
      var s = this.get();
      if (s.timetables.some(function (t) { return t.id === id; })) { s.activeTimetableId = id; this.save(); }
      return s.activeTimetableId;
    },
    addTimetable: function (name, copyFromId) {
      var s = this.get();
      var t = { id: uid('tb'), name: (String(name || '').trim() || ('课表 ' + (s.timetables.length + 1))) };
      s.timetables.push(t);
      if (copyFromId) {
        s.courses.filter(function (c) { return c.timetableId === copyFromId; }).forEach(function (c) {
          s.courses.push(Object.assign({}, c, { id: uid('c'), timetableId: t.id }));
        });
      }
      s.activeTimetableId = t.id;
      this.save();
      return t;
    },
    renameTimetable: function (id, name) {
      var s = this.get();
      var nm = String(name || '').trim();
      if (!nm) return false;
      s.timetables.forEach(function (t) { if (t.id === id) t.name = nm; });
      this.save();
      return true;
    },
    removeTimetable: function (id) {
      var s = this.get();
      if (s.timetables.length <= 1) return false;
      s.timetables = s.timetables.filter(function (t) { return t.id !== id; });
      s.courses = s.courses.filter(function (c) { return c.timetableId !== id; });
      if (s.activeTimetableId === id) s.activeTimetableId = s.timetables[0].id;
      this.save();
      return true;
    },
    clearTimetable: function (id) {
      var s = this.get();
      s.courses = s.courses.filter(function (c) { return c.timetableId !== id; });
      this.save();
      return true;
    },

    saveExam: function (data) {
      var s = this.get();
      if (!data.id) { data.id = uid('e'); s.exams.push(data); }
      else {
        for (var i = 0; i < s.exams.length; i++) {
          if (s.exams[i].id === data.id) { s.exams[i] = Object.assign({}, s.exams[i], data); break; }
        }
      }
      this.save();
      return s.exams;
    },

    removeExam: function (id) {
      var s = this.get();
      s.exams = s.exams.filter(function (e) { return e.id !== id; });
      this.save();
    },

    examsSorted: function () {
      return this.get().exams.slice().sort(function (a, b) {
        return (a.date + ' ' + (a.time || '00:00')).localeCompare(b.date + ' ' + (b.time || '00:00'));
      });
    },

    addNote: function (note) {
      var s = this.get();
      note.id = note.id || uid('n');
      note.updatedAt = toISO(new Date());
      if (!note.semester) note.semester = s.activeSemester;
      if (!note.courseId) {
        var matched = s.courses.filter(function (c) { return c.name === note.courseName; })[0];
        if (matched) note.courseId = matched.id;
      }
      s.notes.unshift(note);
      this.recompute();
      this.save();
      return note;
    },

    updateNote: function (id, patch) {
      var s = this.get();
      for (var i = 0; i < s.notes.length; i++) {
        if (s.notes[i].id === id) {
          s.notes[i] = Object.assign({}, s.notes[i], patch, { updatedAt: toISO(new Date()) });
          break;
        }
      }
      this.recompute();
      this.save();
      return s.notes;
    },

    removeNote: function (id) {
      var s = this.get();
      s.notes = s.notes.filter(function (n) { return n.id !== id; });
      s.tasks = s.tasks.filter(function (t) { return t.noteId !== id; });
      this.recompute();
      this.save();
    },

    notesOfCourse: function (courseId, courseName) {
      return this.get().notes.filter(function (n) {
        if (courseId && n.courseId === courseId) return true;
        return courseName && n.courseName === courseName;
      });
    },

    addTask: function (task) {
      var s = this.get();
      var title = (task.title || '').trim();
      if (!title) return null;
      var dup = s.tasks.some(function (t) {
        return t.courseId === task.courseId && t.title.slice(0, 16) === title.slice(0, 16);
      });
      if (dup) return null;
      var item = {
        id: uid('t'),
        courseId: task.courseId || '',
        courseName: task.courseName || '',
        title: title.length > 80 ? title.slice(0, 78) + '…' : title,
        dueDate: task.dueDate || '',
        noteId: task.noteId || '',
        done: false,
        createdAt: toISO(new Date())
      };
      s.tasks.push(item);
      this.save();
      return item;
    },

    toggleTask: function (id) {
      var s = this.get();
      s.tasks.forEach(function (t) { if (t.id === id) t.done = !t.done; });
      this.save();
    },

    removeTask: function (id) {
      var s = this.get();
      s.tasks = s.tasks.filter(function (t) { return t.id !== id; });
      this.save();
    },

    pendingTasks: function () {
      return this.get().tasks.filter(function (t) { return !t.done; })
        .sort(function (a, b) { return (a.dueDate || '9999').localeCompare(b.dueDate || '9999'); });
    },

    tasksOfCourse: function (courseId) {
      return this.get().tasks.filter(function (t) { return t.courseId === courseId; });
    },

    reviewOf: function (courseId) {
      return this.get().reviews.filter(function (r) { return r.courseId === courseId; })[0] || null;
    },

    completeReview: function (courseId, courseName) {
      var s = this.get();
      var r = this.reviewOf(courseId);
      if (!r) {
        r = { courseId: courseId, courseName: courseName, stage: 0, lastReviewedAt: null, nextReviewAt: null, count: 0 };
        s.reviews.push(r);
      }
      var today = toISO(new Date());
      var stageMax = REVIEW_INTERVALS.length - 1;
      var idx = Math.min(Number(r.stage) || 0, stageMax);
      r.count = (Number(r.count) || 0) + 1;
      r.stage = Math.min((Number(r.stage) || 0) + 1, stageMax);
      r.lastReviewedAt = today;
      r.nextReviewAt = addDays(today, REVIEW_INTERVALS[idx]);
      this.recompute();
      this.save();
      return r;
    },

    dueReviews: function () {
      var self = this;
      var today = toISO(new Date());
      var map = {};
      this.get().notes.forEach(function (n) {
        if (n.courseId) map[n.courseId] = n.courseName;
      });
      var out = [];
      Object.keys(map).forEach(function (id) {
        var r = self.reviewOf(id);
        var due = !r || !r.nextReviewAt || r.nextReviewAt <= today;
        if (due) out.push({ courseId: id, courseName: map[id], review: r });
      });
      return out;
    },

    getPrep: function (examId) {
      return this.get().prep.filter(function (p) { return p.examId === examId; })[0] || { examId: examId, done: [] };
    },

    togglePrep: function (examId, index) {
      var s = this.get();
      var p = s.prep.filter(function (x) { return x.examId === examId; })[0];
      if (!p) { p = { examId: examId, done: [] }; s.prep.push(p); }
      var at = p.done.indexOf(index);
      if (at === -1) p.done.push(index); else p.done.splice(at, 1);
      this.save();
      return p;
    },

    updateProfile: function (patch) {
      var s = this.get();
      s.profile = Object.assign({}, s.profile, patch);
      if (patch && patch.name && patch.name !== '林清和') s.demo = false;
      this.save();
      return s.profile;
    },

    setTerm: function (start, totalWeeks) {
      var s = this.get();
      if (typeof start === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(start)) s.term.start = start;
      s.term.totalWeeks = Math.min(30, Math.max(8, Number(totalWeeks) || 18));
      this.save();
    },

    settings: function () { return this.get().settings; },
    todayKeyBJ: function () {
      var d = new Date(Date.now() + (480 + new Date().getTimezoneOffset()) * 60000);
      var p = function (n) { return n < 10 ? '0' + n : '' + n; };
      return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    },
    checkins: function () { return this.get().checkins || []; },
    hasCheckedToday: function () { return this.checkins().indexOf(this.todayKeyBJ()) >= 0; },
    addCheckin: function () {
      var s = this.get();
      if (!Array.isArray(s.checkins)) s.checkins = [];
      var k = this.todayKeyBJ();
      if (s.checkins.indexOf(k) < 0) { s.checkins.push(k); this.save(); }
      return this.checkinStreak();
    },
    checkinStreak: function () {
      var set = {};
      this.checkins().forEach(function (k) { set[k] = 1; });
      var d = new Date(Date.now() + (480 + new Date().getTimezoneOffset()) * 60000);
      var p = function (n) { return n < 10 ? '0' + n : '' + n; };
      var n = 0;
      for (var i = 0; i < 400; i++) {
        var key = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
        if (set[key]) { n++; d.setDate(d.getDate() - 1); } else break;
      }
      return n;
    },

    setSetting: function (key, value) {
      this.get().settings[key] = value;
      this.save();
    },

    bump: function (key, delta) {
      var s = this.get();
      s.stats[key] = (s.stats[key] || 0) + (delta || 1);
      this.save();
    },

    wasFired: function (key) {
      return this.get().fired.indexOf(key) !== -1;
    },

    markFired: function (key) {
      var s = this.get();
      if (s.fired.indexOf(key) === -1) {
        s.fired.push(key);
        if (s.fired.length > 200) s.fired = s.fired.slice(-120);
      }
      this.save();
    }
  };

  global.Store = Store;
})(window);