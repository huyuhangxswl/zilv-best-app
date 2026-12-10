(function (global) {
  'use strict';

  var STOP = {};
  '的了是在和与及或对将为把被由以等这那有其之也都就又不很更最可个种些并而于从向按照让使给到去来我你他她它们'
    .split('').forEach(function (c) { STOP[c] = true; });
  ['我们', '你们', '他们', '一个', '一种', '进行', '通过', '课堂', '老师', '同学', '内容', '问题', '方法',
    '时候', '需要', '应该', '可以', '以及', '同时', '如果', '因为', '所以', '这样', '那样', '不是', '没有',
    '对于', '关于', '根据', '目前', '然后', '起来', '一些', '这些', '那些', '自己', '大家', '什么', '怎么',
    '这个', '那个', '继续', '本节', '本次', '今天', '强调', '理解', '记住', '掌握', '注意', '课后', '上课',
    '此次', '其中', '之后', '之前', '不要', '就是', '还是', '还有', '各种', '不同', '非常']
    .forEach(function (w) { STOP[w] = true; });

  var FORMULA_HINT = /(=|公式|定理|定律|推论|推导|计算|证明|近似|误差|复杂度|概率|∑|∫|O\(|\d+(\.\d+)?%|\d+\s*(次|阶|条|个|种))/;
  var CONCEPT_HINT = /(是指|称为|定义为|概念|本质|指的是|也就是|是一种|属于|刻画)/;
  var TASK_HINT = /(作业|练习|提交|预习|复习|阅读|小组|报告|实验|截止|第\s*\d+\s*[节章题])/;
  var EXAM_HINT = /(考点|重点|必考|考试|易错|注意|掌握|高频|会考|核心)/;

  function unique(arr) {
    var seen = {}, out = [];
    arr.forEach(function (x) { if (!seen[x]) { seen[x] = 1; out.push(x); } });
    return out;
  }

  function splitSentences(text) {
    var src = String(text || '').replace(/\s+/g, ' ');
    var out = [], buf = '';
    for (var i = 0; i < src.length; i++) {
      var ch = src.charAt(i);
      buf += ch;
      if ('。！？!?；;'.indexOf(ch) !== -1) { out.push(buf); buf = ''; }
    }
    if (buf) out.push(buf);
    return out
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length >= 6; });
  }

  function segments(text) {
    return (text || '').match(/[\u4e00-\u9fa5]+/g) || [];
  }

  function tokens(text) {
    var out = [];
    segments(text).forEach(function (seg) {
      for (var n = 2; n <= 3; n++) {
        for (var i = 0; i + n <= seg.length; i++) {
          var w = seg.slice(i, i + n);
          if (STOP[w]) continue;
          out.push(w);
        }
      }
      if (seg.length === 1) out.push(seg);
    });
    ((text || '').match(/[A-Za-z][A-Za-z0-9+\-#.]{1,}/g) || []).forEach(function (w) {
      if (!/^(the|and|for|with|from|that|this)$/i.test(w)) out.push(w);
    });
    return out;
  }

var VOCAB = ('概念 定义 性质 结论 定理 定律 推论 公式 推导 证明 计算 方法 步骤 例子 案例 应用 场景 条件 范围 区别 联系 错误 规范 ' +
    '核心 本质 重点 考点 难点 高频 考试 作业 练习 提交 预习 复习 阅读 小组 报告 实验 截止 章节 课堂 笔记 内容 问题 分析 综合 ' +
    '理解 记忆 掌握 注意 易错 必考 会考 要求 目标 计划 时间 复杂度 效率 质量 ' +
    '函数 展开 多项式 逼近 近似 误差 余项 泰勒 泰勒公式 麦克劳林 麦克劳林公式 拉格朗日 拉格朗日余项 导数 微分 积分 极限 收敛 发散 ' +
    '级数 矩阵 向量 特征值 概率 条件概率 全概率 全概率公式 贝叶斯 贝叶斯公式 先验 后验 先验概率 后验概率 事件 样本 期望 方差 分布 ' +
    '随机变量 独立 互斥 假设 检验 统计 参数 估计 零点 特例 展开点 通项 阶数 二阶 三阶 书写规范 ' +
    '数据结构 算法 红黑树 二叉搜索树 二叉 搜索树 平衡 自平衡 节点 颜色 颜色约束 左旋 右旋 变色 插入 删除 查找 数组 链表 栈 ' +
    '队列 哈希 散列 图 树 遍历 排序 递归 动态规划 贪心 分治 空间 路径 最长路径 最短路径 失衡 调整方案 连续红节点 测试报告 实现 ' +
    '计算机网络 网络 协议 连接 连接管理 握手 三次握手 挥手 四次挥手 序列号 初始序列号 客户端 服务端 服务器 报文 状态 状态迁移 ' +
    '迁移图 半关闭 拥塞 拥塞控制 慢启动 拥塞避免 快重传 快恢复 往返时延 窗口 路由 分组 传输 应用层 传输层 网络层 链路层 资源浪费 收发能力 历史连接 ' +
    'TCP UDP HTTP IP SYN ACK TIME_WAIT ' +
    '学术写作 主题句 段落 写作 词汇 语法 摘要 提纲 reading writing essay paragraph summary assignment practice vocabulary grammar ' +
    '实践 认识 真理 矛盾 普遍性 特殊性 量变 质变 辩证 辩证关系 规律 主体 客体 价值 材料 理论 发展 ' +
    '商业模式 画布 价值主张 客户细分 渠道 收入 成本 资源 活动 合作 最小可行产品 需求 验证 规模 假设 路演 创业 创新 ' +
    '羽毛球 发球 步法 体能 训练')
    .split(/\s+/).filter(Boolean);

  var VOCAB_SET = {};
  VOCAB.forEach(function (w) { VOCAB_SET[w] = true; });

  function dictWords(text) {
    var out = [];
    ((text || '').match(/[\u4e00-\u9fa5]+/g) || []).forEach(function (seg) {
      var i = 0;
      while (i < seg.length) {
        var hit = null;
        var max = Math.min(7, seg.length - i);
        for (var len = max; len >= 2; len--) {
          var cand = seg.slice(i, i + len);
          if (VOCAB_SET[cand]) { hit = cand; break; }
        }
        if (hit) { out.push(hit); i += hit.length; }
        else { i += 1; }
      }
    });
    ((text || '').match(/[A-Za-z][A-Za-z0-9_\-#.+]{1,}/g) || []).forEach(function (w) {
      if (!/^(the|and|for|with|from|that|this|are|you|your|its)$/i.test(w)) out.push(w);
    });
    return out;
  }

  function keywordTable(text) {
    var freq = {};
    var words = dictWords(text);
    words.forEach(function (w) {
      freq[w] = (freq[w] || 0) + (w.length >= 3 ? 1.25 : 1);
    });
    if (Object.keys(freq).length === 0) {
      tokens(text).forEach(function (w) {
        freq[w] = (freq[w] || 0) + (w.length >= 3 ? 1.35 : 1);
      });
    }
    return Object.keys(freq).map(function (w) {
      return { word: w, count: freq[w], score: freq[w] * Math.pow(w.length, 1.8) };
    }).sort(function (a, b) { return b.score - a.score; });
  }

  function badEdge(w) {
    var bad = '的了是在和与及或对将为把被由以等这那有其之也都就又不很更最可个种些并而于从向按照让使给到去来我你他她它们';
    return bad.indexOf(w.charAt(0)) !== -1 || bad.indexOf(w.charAt(w.length - 1)) !== -1;
  }

  function sharedFragment(a, b) {
    for (var len = Math.min(a.length, b.length); len >= 2; len--) {
      for (var i = 0; i + len <= a.length; i++) {
        if (b.indexOf(a.slice(i, i + len)) !== -1) return len;
      }
    }
    return 0;
  }

  function keywords(text, n) {
    var table = keywordTable(text);
    var picked = [];
    var limit = n || 8;
    table.forEach(function (row) {
      if (picked.length >= limit) return;
      var w = row.word;
      if (badEdge(w)) return;
      var conflict = picked.some(function (p) {
        if (p.word.indexOf(w) !== -1 || w.indexOf(p.word) !== -1) return true;
        return Math.abs(p.word.length - w.length) <= 1 && sharedFragment(p.word, w) >= 2;
      });
      if (!conflict) picked.push(row);
    });
    return picked.map(function (r) { return r.word; });
  }

  function summarize(text, maxSentences) {
    var sents = splitSentences(text);
    if (sents.length <= (maxSentences || 3)) return sents.join(' ');
    var kw = keywordTable(text).slice(0, 30);
    var weight = {};
    kw.forEach(function (r) { weight[r.word] = r.score; });
    var scored = sents.map(function (s, i) {
      var hit = 0;
      Object.keys(weight).forEach(function (w) {
        if (s.indexOf(w) !== -1) hit += weight[w];
      });
      var pos = i === 0 ? 1.35 : (i < sents.length * 0.3 ? 1.12 : 1);
      return { s: s, i: i, score: (hit / Math.sqrt(s.length)) * pos };
    });
    var top = scored.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, maxSentences || 3);
    top.sort(function (a, b) { return a.i - b.i; });
    return top.map(function (x) { return x.s; }).join(' ');
  }

  function pickBy(sents, re, limit) {
    return unique(sents.filter(function (s) { return re.test(s); })).slice(0, limit);
  }

  function extractPoints(text) {
    var sents = splitSentences(text);
    return {
      concepts: pickBy(sents, CONCEPT_HINT, 3),
      formulas: pickBy(sents, FORMULA_HINT, 3),
      tasks: pickBy(sents, TASK_HINT, 3),
      exams: pickBy(sents, EXAM_HINT, 4)
    };
  }

  function makeQuiz(text, n) {
    var sents = splitSentences(text);
    var table = keywordTable(text).filter(function (r) {
      return r.word.length >= 2 && /[\u4e00-\u9fa5]/.test(r.word);
    });
    var used = {};
    var quiz = [];
    table.forEach(function (row) {
      if (quiz.length >= (n || 3)) return;
      var w = row.word;
      if (used[w]) return;
      for (var i = 0; i < sents.length; i++) {
        var s = sents[i];
        if (s.length < 12 || s.length > 90) continue;
        if (s.indexOf(w) === -1) continue;
        used[w] = 1;
        quiz.push({
          type: '填空',
          question: s.replace(w, '＿＿＿＿'),
          answer: w
        });
        break;
      }
    });
    return quiz;
  }

  function courseReport(courseName, notes) {
    var allText = notes.map(function (n) { return n.text; }).join(' ');
    var sents = splitSentences(allText);
    var outline = notes.map(function (n, i) {
      var ks = n.keywords && n.keywords.length ? n.keywords.slice(0, 2) : keywords(n.text, 2);
      var title = (n.summary || n.text || '').slice(0, 18).replace(/[，。；]/g, '');
      return {
        index: i + 1,
        date: n.date,
        title: title + (title.length >= 18 ? '…' : ''),
        topics: ks
      };
    });
    var keypoints = keywords(allText, 10);
    var examFocus = pickBy(sents, EXAM_HINT, 6);
    if (examFocus.length < 3) {
      examFocus = examFocus.concat(pickBy(sents, FORMULA_HINT, 6 - examFocus.length));
    }
    return {
      courseName: courseName,
      noteCount: notes.length,
      outline: outline,
      keypoints: keypoints,
      examFocus: unique(examFocus).slice(0, 6),
      concepts: pickBy(sents, CONCEPT_HINT, 5),
      tasks: pickBy(sents, TASK_HINT, 4)
    };
  }

  function studyPlan(exams, today) {
    var now = today ? new Date(today) : new Date();
    var list = (exams || []).slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
    return list.map(function (e) {
      var d = new Date(e.date + 'T00:00:00');
      var days = Math.ceil((d - now) / 86400000);
      var advice;
      if (days < 0) advice = '考试已结束，可回看错题与总结';
      else if (days === 0) advice = '今天考试，先快速过一遍重点清单';
      else if (days <= 3) advice = '进入冲刺：只看重点与错题，不再开新内容';
      else if (days <= 7) advice = '完成两轮重点回顾，做一套限时真题';
      else if (days <= 14) advice = '按章节过笔记，整理高频考点卡片';
      else advice = '保持课后重温节奏，先打牢概念与公式';
      return { course: e.course, date: e.date, days: days, advice: advice };
    });
  }

  function sampleLecture(courseName) {
    var presets = {
      '高等数学 A': '本节继续讨论泰勒公式的应用。函数在某一点附近可以用多项式逼近，展开阶数越高，余项越小。做题时先判断展开点，再写出通项与余项。考试重点是二阶与三阶展开，以及用拉格朗日余项估计误差，注意书写规范。作业是教材 3.4 节第 5、7、9 题，请在下节课前提交。',
      '数据结构与算法': '本节讲红黑树的插入调整。红黑树是一种自平衡二叉搜索树，通过颜色约束保证最长路径不超过最短路径的两倍，因此查找与删除的时间复杂度稳定在 O(log n)。插入后如果出现连续红节点，需要用左旋、右旋与变色恢复性质。考点是三种失衡情况对应的调整方案，作业是实现插入并提交测试报告。',
      '计算机网络': '本节课讲 TCP 连接管理。三次握手的目标是同步双方初始序列号并确认收发能力，客户端发送 SYN，服务端回复 SYN+ACK，客户端再发送 ACK。为什么不能两次握手，是因为无法防止历史连接请求造成资源浪费。四次挥手用于半关闭连接，考试会考状态迁移图与 TIME_WAIT 的作用。',
      '概率论与数理统计': '本次课讲条件概率与贝叶斯公式。条件概率刻画在已知事件发生的前提下另一事件发生的可能性，全概率公式把复杂事件分解为若干互斥情形。贝叶斯公式用于由结果反推原因，是考试高频考点，需要熟练掌握先验概率与后验概率的换算。作业是课后习题第 12 至 15 题。',
      '大学英语（三）': 'This session focuses on academic writing. A clear topic sentence tells the reader what the paragraph is about, and supporting details should stay relevant. Pay attention to cohesive devices such as however, therefore and in addition. The final exam includes a short essay, so practice outlining before writing. Assignment: finish the reading passage and submit your summary before Friday.',
      '马克思主义基本原理': '本节讨论实践与认识的关系。实践是认识的基础，认识对实践具有反作用。真理是具体的、有条件的，检验真理的唯一标准是实践。考试重点是矛盾的普遍性与特殊性，以及量变与质变的辩证关系，需要结合材料分析。',
      '创新创业基础': '本节课讲商业模式画布。一个清晰的商业模式需要回答价值主张、客户细分、渠道与收入来源四个问题。先用最小可行产品验证需求，再考虑规模化。小组作业是完成一页画布并在下节课路演，注意说明你的核心假设。'
    };
    var base = presets[courseName] ||
      ('本节围绕' + courseName + '的核心概念展开。先梳理基本定义与适用条件，再通过案例说明方法的使用场景。重点掌握概念之间的区别与联系，注意常见错误。考试会考查综合应用，作业是完成课后练习并整理本节笔记。');
    return base + ' 老师强调，理解概念比记住结论更重要，课后请用三句话复述今天的内容。';
  }

  global.AI = {
    splitSentences: splitSentences,
    tokens: tokens,
    keywords: keywords,
    summarize: summarize,
    extractPoints: extractPoints,
    makeQuiz: makeQuiz,
    courseReport: courseReport,
    studyPlan: studyPlan,
    sampleLecture: sampleLecture
  };
})(window);