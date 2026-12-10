/* 课表图片/文本解析：只抽取 课程名 / 周几 / 时间 / 地点 */
(function (global) {
  'use strict';

  var WD = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '日': 7, '天': 7, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7 };
  var PERIODS = [
    [/第?\s*1\s*[-~—–－至到、,，]\s*2\s*节/, '08:00', '09:40'],
    [/第?\s*3\s*[-~—–－至到、,，]\s*4\s*节/, '10:00', '11:40'],
    [/第?\s*5\s*[-~—–－至到、,，]\s*6\s*节/, '14:00', '15:40'],
    [/第?\s*7\s*[-~—–－至到、,，]\s*8\s*节/, '16:00', '17:40'],
    [/第?\s*9\s*[-~—–－至到、,，]\s*10\s*节/, '19:00', '20:40'],
    [/第?\s*11\s*[-~—–－至到、,，]\s*12\s*节/, '20:50', '22:30']
  ];
  var STOP = /^(?:课程表?|课表|星期|周次|时间|地点|教室|上午|下午|晚上|中午|节次|备注|第一节|第二节|休息|午休|待定|自习)$/;
  var NAME_NOISE = /(?:任课教师|授课教师|主讲教师|教师姓名|教师|老师|学分|学时|考核方式|考试方式|课程性质|课程代码|课程编号|课程类别|上课地点|授课地点|教室|人数|容量|选课人数|备注|课程名称|课程名|开课学院|专业|班级|周学时|总学时)/g;
  var BAD_START = /^(?:周[一二三四五六日天]|星期|第[一二三四五六七八九十\d]+|共|合计|上午|下午|晚上|中午|备注|时间|地点|教室|教师|老师|学分)/;

  function pad(n) { n = String(parseInt(n, 10)); return n.length < 2 ? '0' + n : n; }

  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); })
      .replace(/[Ａ-Ｚａ-ｚ]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); })
      .replace(/：/g, ':').replace(/，/g, ',').replace(/[｜|]/g, ' ')
      .replace(/[·•・]/g, ' ')
      .replace(/\u00a0/g, ' ')
      .replace(/[“”"'‘’`]/g, '')
      .replace(/[ \t]+/g, ' ')
      .trim();
  }

  function weekdayOf(text) {
    var m = text.match(/(?:周|星期|礼拜)\s*([一二三四五六日天1-7])/);
    return m ? (WD[m[1]] || 0) : 0;
  }

  function addMin(hhmm, min) {
    var p = hhmm.split(':');
    var t = parseInt(p[0], 10) * 60 + parseInt(p[1], 10) + min;
    t = ((t % 1440) + 1440) % 1440;
    return pad(Math.floor(t / 60)) + ':' + pad(t % 60);
  }

  function timeOf(text) {
    var m = text.match(/(\d{1,2})\s*:\s*(\d{2})\s*[-~—–－至到]\s*(\d{1,2})\s*:\s*(\d{2})/);
    if (m) return { start: pad(m[1]) + ':' + m[2], end: pad(m[3]) + ':' + m[4] };
    for (var i = 0; i < PERIODS.length; i++) { if (PERIODS[i][0].test(text)) return { start: PERIODS[i][1], end: PERIODS[i][2] }; }
    m = text.match(/(?:^|[^\d:])(\d{1,2})\s*:\s*(\d{2})(?!\d)/);
    if (m) { var s = pad(m[1]) + ':' + m[2]; return { start: s, end: addMin(s, 100) }; }
    return null;
  }

  function locOf(text) {
    var t = String(text == null ? '' : text).replace(/\s+/g, '');
    var m = t.match(/([\u4e00-\u9fa5A-Za-z]{1,10}(?:教学楼|实验楼|信息楼|综合楼|体育馆|图书馆|宿舍|食堂|楼|馆|室|厅|场|中心|校区)[A-Za-z]?\d{1,4}[A-Za-z]?)/);
    if (m) return m[1].replace(/^[节第在于的上下\-－\s]+/, '');
    m = t.match(/(教[一二三四五六七八九十\d]{1,3}\s*[-－]?\s*\d{2,4})/);
    if (m) return m[1];
    m = t.match(/(\d{1,2}\s*号?(?:楼|馆|室|厅|场)[A-Za-z]?\d{0,4})/);
    if (m) return m[1];
    m = t.match(/([A-Za-z]{1,3}-?\d{2,4})(?:教室|室)?/);
    if (m && /[A-Za-z]/.test(m[1])) return m[1];
    m = t.match(/([\u4e00-\u9fa5]{2,8}(?:楼|馆|室|厅|场|中心|校区))/);
    if (m) return m[1].replace(/^[节第在于的上下\-－\s]+/, '');
    return '';
  }

  function cleanName(text, loc) {
    var t = String(text == null ? '' : text).replace(NAME_NOISE, '|');
    if (loc) t = t.split(loc).join('|');
    t = t.replace(/\s+/g, ' ')
      .replace(/(?:周|星期|礼拜)[一二三四五六日天1-7]/g, ' ')
      .replace(/\d{1,2}:\d{2}[-~—–－至到]\d{1,2}:\d{2}/g, ' ')
      .replace(/\d{1,2}:\d{2}/g, ' ')
      .replace(/第?\d{1,2}[-~—–－至到、,，]\d{1,2}节/g, ' ')
      .replace(/\d{1,2}[-~—–－至到]\d{1,2}周/g, ' ')
      .replace(/第?\d{1,2}周/g, ' ')
      .replace(/单周|双周|每周/g, ' ')
      .replace(/[(),.（）：:;；\/\\\-~—–－|]/g, ' ');
    var runs = t.match(/[\u4e00-\u9fa5A-Za-z][\u4e00-\u9fa5A-Za-z0-9]{1,20}/g) || [];
    var best = '', bestScore = -1;
    runs.forEach(function (r) {
      if (STOP.test(r)) return;
      var han = (r.match(/[\u4e00-\u9fa5]/g) || []).length;
      var score = han * 2 + (han ? 1 : 0);
      if (BAD_START.test(r)) score -= 8;
      if (/\d{4,}/.test(r)) score -= 4;
      if (r.length > 18) score -= 3;
      if (score > bestScore) { bestScore = score; best = r; }
    });
    return best;
  }

  function weeksOf(text) {
    var t = String(text == null ? '' : text);
    var parity = /单周|\(单\)|（单）|单数周/.test(t) ? 'odd' : (/双周|\(双\)|（双）|双数周/.test(t) ? 'even' : 'all');
    var m = t.match(/(\d{1,2})\s*[-~—–－至到]\s*(\d{1,2})\s*周/) || t.match(/第?\s*(\d{1,2})\s*[-~—–－至到]\s*(\d{1,2})\s*周/);
    if (m) {
      var a = parseInt(m[1], 10), b = parseInt(m[2], 10);
      if (a > b) { var tmp = a; a = b; b = tmp; }
      if (a >= 1 && b <= 30) return { weekStart: a, weekEnd: b, parity: parity };
    }
    if (parity !== 'all') return { parity: parity };
    return null;
  }

  function segments(line) {
    var s = norm(line);
    if (!s) return [];
    var re = /(?:周|星期|礼拜)\s*[一二三四五六日天1-7]/g, m, idx = [];
    while ((m = re.exec(s))) idx.push(m.index);
    if (idx.length <= 1) return [s];
    var out = [];
    if (idx[0] > 0) out.push(s.slice(0, idx[0]));
    for (var i = 0; i < idx.length; i++) out.push(s.slice(idx[i], idx[i + 1] !== undefined ? idx[i + 1] : s.length));
    return out;
  }

  function finalize(items, totalWeeks) {
    var seen = {}, out = [];
    items.forEach(function (it) {
      var key = it.name + '|' + it.weekday + '|' + it.start;
      if (!seen[key]) { seen[key] = 1; out.push(it); }
    });
    return out.map(function (it) {
      if (!it.weekStart || it.weekStart < 1) it.weekStart = 1;
      if (!it.weekEnd || it.weekEnd < it.weekStart) it.weekEnd = totalWeeks;
      if (it.weekEnd > 30) it.weekEnd = totalWeeks;
      if (it.parity !== 'odd' && it.parity !== 'even') it.parity = 'all';
      if (!it.teacher) it.teacher = '待定';
      if (!it.location) it.location = '地点待定';
      return it;
    });
  }

  function parseCourses(text, opts) {
    opts = opts || {};
    var totalWeeks = opts.totalWeeks || 16;
    var items = [], lastWd = 0, lastT = null;
    String(text || '').split(/\n/).forEach(function (raw) {
      segments(raw).forEach(function (seg) {
        var s = norm(seg);
        if (!s) return;
        var wd = weekdayOf(s), t = timeOf(s), loc = locOf(s), name = cleanName(s, loc);
        if (wd) lastWd = wd;
        if (t) lastT = t;
        if (!name) return;
        var w = wd || lastWd;
        var tt = t || lastT;
        if (!w || !tt) return;
        var wk = weeksOf(s) || {};
        items.push({ name: name, weekday: w, start: tt.start, end: tt.end, location: loc, teacher: '待定', weekStart: wk.weekStart, weekEnd: wk.weekEnd, parity: wk.parity });
      });
    });
    return finalize(items, totalWeeks);
  }

  function cx(w) { return (w.bbox.x0 + w.bbox.x1) / 2; }
  function hgt(w) { return Math.abs(w.bbox.y1 - w.bbox.y0) || 1; }

  function groupRows(words) {
    var ws = words.filter(function (w) { return w && w.text && w.text.trim() && (w.confidence == null || w.confidence > 25); });
    if (!ws.length) return [];
    ws.sort(function (a, b) { return a.bbox.y0 - b.bbox.y0; });
    var rows = [], cur = [], lastY = null;
    ws.forEach(function (w) {
      var y = w.bbox.y0, h = hgt(w);
      if (lastY == null || Math.abs(y - lastY) <= Math.max(6, h * 0.6)) { cur.push(w); }
      else { rows.push(cur); cur = [w]; }
      lastY = y;
    });
    if (cur.length) rows.push(cur);
    rows.forEach(function (r) { r.sort(function (a, b) { return a.bbox.x0 - b.bbox.x0; }); });
    return rows;
  }

  function weekdayTokens(row) {
    var uniq = {}, out = [];
    row.forEach(function (w) {
      var t = String(w.text || '').trim();
      var wd = weekdayOf(t);
      if (!wd && /^[一二三四五六日天]$/.test(t)) wd = WD[t];
      if (wd && !uniq[wd]) { uniq[wd] = 1; out.push({ wd: wd, x: cx(w) }); }
    });
    return out;
  }

  function indexOfInterval(bounds, v) {
    if (!bounds.length || v < bounds[0] || v >= bounds[bounds.length - 1]) return -1;
    for (var i = 0; i < bounds.length - 1; i++) { if (v >= bounds[i] && v < bounds[i + 1]) return i; }
    return -1;
  }

  function parseWordsGrid(words, opts) {
    var gx = opts.gridX.slice().sort(function (a, b) { return a - b; });
    var gy = opts.gridY.slice().sort(function (a, b) { return a - b; });
    var nCol = gx.length - 1, nRow = gy.length - 1, r, c;
    if (nCol < 2 || nRow < 2 || nCol > 12) return [];
    var cells = [];
    for (r = 0; r < nRow; r++) { cells[r] = []; for (c = 0; c < nCol; c++) cells[r][c] = []; }
    (words || []).forEach(function (w) {
      if (!w.text || !w.text.trim() || !w.bbox) return;
      var ci = indexOfInterval(gx, cx(w)), ri = indexOfInterval(gy, (w.bbox.y0 + w.bbox.y1) / 2);
      if (ci >= 0 && ri >= 0) cells[ri][ci].push(w);
    });
    function cellText(rr, cc) { return cells[rr][cc].map(function (w) { return w.text; }).join(' '); }
    var headerRow = 0, best = -1;
    for (r = 0; r < nRow; r++) {
      var cnt = 0;
      for (c = 0; c < nCol; c++) { if (weekdayOf(cellText(r, c))) cnt++; }
      if (cnt > best) { best = cnt; headerRow = r; }
    }
    var timeCol = -1;
    for (c = 0; c < nCol; c++) { if (/时间|节次|节/.test(cellText(headerRow, c))) { timeCol = c; break; } }
    if (timeCol < 0) {
      for (c = 0; c < nCol && timeCol < 0; c++) {
        var hits = 0;
        for (r = headerRow + 1; r < nRow; r++) { if (timeOf(cellText(r, c))) hits++; }
        if (hits >= 1 && hits >= (nRow - headerRow - 1) * 0.5) timeCol = c;
      }
    }
    var wdCol = {}, ord = 0;
    for (c = 0; c < nCol; c++) {
      if (c === timeCol) continue;
      var wdv = weekdayOf(cellText(headerRow, c));
      if (!wdv) { ord++; wdv = Math.min(ord, 7); }
      wdCol[c] = wdv;
    }
    var items = [];
    for (r = headerRow + 1; r < nRow; r++) {
      var rowTime = timeCol >= 0 ? timeOf(cellText(r, timeCol)) : null;
      for (c = 0; c < nCol; c++) {
        if (c === timeCol) continue;
        var cws = cells[r][c];
        if (!cws || !cws.length) continue;
        var grps = groupRows(cws);
        for (var gi = 0; gi < grps.length; gi++) {
          var gt = grps[gi].map(function (w) { return w.text; }).join('');
          if (/^[楼馆室厅场]$/.test(gt)) {
            if (gi + 1 < grps.length) { grps[gi + 1] = grps[gi + 1].concat(grps[gi]); grps.splice(gi, 1); gi--; }
            else if (gi > 0) { grps[gi - 1] = grps[gi - 1].concat(grps[gi]); grps.splice(gi, 1); gi--; }
          }
        }
        var subs = grps.map(function (g) { g.sort(function (a, b) { return a.bbox.x0 - b.bbox.x0; }); return g.map(function (w) { return w.text; }).join(' '); });
        var joined = subs.join(' ');
        if (!norm(joined)) continue;
        var t = timeOf(joined) || rowTime;
        var cellLoc = '', nmParts = [];
        subs.forEach(function (txt) {
          var l = locOf(txt);
          if (l && !cellLoc && txt.replace(/\s+/g, '').length <= l.length + 2) { cellLoc = l; }
          else { nmParts.push(txt); }
        });
        var loc = cellLoc || locOf(joined);
        var name = cleanName(nmParts.join(' ') || joined, loc);
        if (!name || !t) continue;
        var wd = wdCol[c];
        if (!wd) continue;
        var wk = weeksOf(joined) || {};
        items.push({ name: name, weekday: wd, start: t.start, end: t.end, location: loc, teacher: '待定', weekStart: wk.weekStart, weekEnd: wk.weekEnd, parity: wk.parity });
      }
    }
    return finalize(items, opts.totalWeeks || 16);
  }

  function parseWords(words, opts) {
    opts = opts || {};
    if (opts.gridX && opts.gridY && opts.gridX.length >= 3 && opts.gridY.length >= 3) {
      var gridItems = parseWordsGrid(words, opts);
      if (gridItems.length) return gridItems;
    }
    opts = opts || {};
    var totalWeeks = opts.totalWeeks || 16;
    var rows = groupRows(words || []);
    var headerIdx = -1, cols = null;
    for (var i = 0; i < rows.length && i < Math.max(4, Math.ceil(rows.length * 0.5)); i++) {
      var toks = weekdayTokens(rows[i]);
      if (toks.length >= 4) { headerIdx = i; cols = toks.sort(function (a, b) { return a.x - b.x; }); break; }
    }
    if (headerIdx < 0 || !cols) return [];
    var centers = cols.map(function (c) { return c.x; });
    var leftBound = [], rightBound = [];
    for (var k = 0; k < centers.length; k++) {
      leftBound[k] = k === 0 ? centers[0] - Math.max(20, (centers[1] || centers[0] + 40) - centers[0]) / 2 : (centers[k - 1] + centers[k]) / 2;
      rightBound[k] = k === centers.length - 1 ? centers[k] + Math.max(20, centers[k] - (centers[k - 1] || centers[k] - 40)) / 2 : (centers[k] + centers[k + 1]) / 2;
    }
    var items = [];
    for (var r = headerIdx + 1; r < rows.length; r++) {
      var row = rows[r];
      var leftWords = row.filter(function (w) { return cx(w) < leftBound[0]; });
      var leftText = leftWords.map(function (w) { return w.text; }).join(' ');
      var rowAll = row.map(function (w) { return w.text; }).join(' ');
      var rowTime = timeOf(leftText) || timeOf(rowAll);
      var rowWd = weekdayOf(leftText);
      for (var c = 0; c < cols.length; c++) {
        var cell = row.filter(function (w) { var x = cx(w); return x >= leftBound[c] && x < rightBound[c]; });
        if (!cell.length) continue;
        var s = norm(cell.map(function (w) { return w.text; }).join(' '));
        if (!s) continue;
        var t = timeOf(s) || rowTime;
        var loc = locOf(s);
        var name = cleanName(s, loc);
        if (!name || !t) continue;
        var wd = cols[c].wd || rowWd;
        if (!wd) continue;
        var wk = weeksOf(s) || {};
        items.push({ name: name, weekday: wd, start: t.start, end: t.end, location: loc, teacher: '待定', weekStart: wk.weekStart, weekEnd: wk.weekEnd, parity: wk.parity });
      }
    }
    return finalize(items, totalWeeks);
  }

  function normTime(v) {
    var m = String(v == null ? '' : v).match(/(\d{1,2})\s*[:：]\s*(\d{1,2})/);
    if (!m) return '';
    var h = parseInt(m[1], 10), mi = parseInt(m[2], 10);
    if (h > 23 || mi > 59) return '';
    return pad(h) + ':' + pad(mi);
  }

  function parseAIJSON(text) {
    var s = String(text == null ? '' : text).replace(/```[a-zA-Z]*\n?/g, '').trim();
    var a = s.indexOf('['), b = s.lastIndexOf(']');
    if (a < 0 || b <= a) return [];
    var arr;
    try { arr = JSON.parse(s.slice(a, b + 1)); } catch (e) { return []; }
    if (!Array.isArray(arr)) return [];
    var out = [];
    arr.forEach(function (o) {
      if (!o || typeof o !== 'object') return;
      var name = String(o.name || o.course || o.courseName || '').replace(/\s+/g, '').trim();
      if (!name) return;
      var wd = parseInt(o.weekday, 10);
      if (!(wd >= 1 && wd <= 7)) wd = weekdayOf(String(o.weekday || ''));
      if (!(wd >= 1 && wd <= 7)) return;
      var st = normTime(o.start || o.startTime || o.time || '');
      if (!st) return;
      var en = normTime(o.end || o.endTime || '') || addMin(st, 100);
      var ws = parseInt(o.weekStart, 10), we = parseInt(o.weekEnd, 10);
      var par = o.parity === 'odd' || o.parity === 'even' ? o.parity : 'all';
      out.push({
        name: name.slice(0, 30), weekday: wd, start: st, end: en,
        location: String(o.location || o.room || '').trim(),
        teacher: String(o.teacher || '').trim() || '待定',
        weekStart: ws >= 1 && ws <= 30 ? ws : 1,
        weekEnd: we >= 1 && we <= 30 ? we : 0,
        parity: par
      });
    });
    return out;
  }

  global.OCR = { parseCourses: parseCourses, parseWords: parseWords, parseAIJSON: parseAIJSON, _timeOf: timeOf, _locOf: locOf };
})(typeof window !== 'undefined' ? window : this);