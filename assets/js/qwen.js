/* 通义千问客户端：未填 Key 时走共享代理（服务端持有 Key）；填了个人 Key 则直连 */
(function (global) {
  'use strict';
  var KEY = 'zhishi.qwenKey';
  var ENDPOINT = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
  var PROXY = 'https://super-pastelito-159a1e.netlify.app/.netlify/functions/qwen';
  var PROXYKEY = 'zhishi.qwenProxy';
  function getProxy() { try { return localStorage.getItem(PROXYKEY) || ''; } catch (e) { return ''; } }
  function setProxy(u) { try { if (u) localStorage.setItem(PROXYKEY, String(u).trim()); else localStorage.removeItem(PROXYKEY); } catch (e) {} }
  function proxyURL() { return getProxy() || PROXY; }

  function getKey() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function setKey(k) { try { if (k) localStorage.setItem(KEY, k); else localStorage.removeItem(KEY); } catch (e) {} }
  function hasKey() { var k = getKey(); return !!(k && k.length > 20); }
  function canUse() { return true; }
  function canTry() {
    if (hasKey()) return true;
    if (getProxy()) return true;
    var loc = global.location || {};
    if (loc.protocol !== 'http:' && loc.protocol !== 'https:') return false;
    var h = loc.hostname || '';
    if (/\.(catbox\.moe|github\.io|gitee\.io)$/.test(h)) return false;
    return true;
  }


  function parseResult(t, ok, status) {
    var d;
    try { d = JSON.parse(t); } catch (e) { throw new Error(ok ? '返回解析失败' : ('HTTP ' + status)); }
    if (!ok || (d && d.error)) {
      var msg = (d && d.error && d.error.message) ? d.error.message : ('HTTP ' + status);
      throw new Error(msg);
    }
    var txt = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
    if (typeof txt !== 'string') throw new Error('没有返回文本');
    return txt;
  }

  function chat(messages, opts) {
    opts = opts || {};
    var useDirect = hasKey();
    var isFile = global.location && global.location.protocol === 'file:';
    var customProxy = !!getProxy();
    if (!useDirect && isFile && !customProxy) {
      return Promise.reject(new Error('本地直接打开时用不了共享 AI：它需要站点部署到 https 才能访问。可以在「我的 → 千问 AI」填自己的 Key，或把源码部署到 Netlify 后再用。'));
    }
    var url, headers, payload;
    if (useDirect) {
      url = ENDPOINT;
      headers = { 'Authorization': 'Bearer ' + getKey(), 'Content-Type': 'application/json' };
      payload = { model: opts.model || 'qwen-plus', messages: messages, temperature: opts.temperature != null ? opts.temperature : 0.5 };
      if (opts.maxTokens) payload.max_tokens = opts.maxTokens;
    } else {
      url = proxyURL();
      headers = { 'Content-Type': 'application/json' };
      payload = { messages: messages, opts: { model: opts.model || 'qwen-plus', temperature: opts.temperature != null ? opts.temperature : 0.5, maxTokens: opts.maxTokens || 0 } };
    }
    return fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(payload) })
      .then(function (r) { return r.text().then(function (t) { return parseResult(t, r.ok, r.status); }); })
      .catch(function (e) {
        var msg = (e && e.message) || String(e);
        if (msg === 'Failed to fetch' || msg === 'NetworkError when attempting to fetch resource.' || msg === 'Load failed') {
          throw new Error(useDirect
            ? '请求千问失败：网络不通或被浏览器跨域拦截，请检查网络与 Key'
            : '请求 AI 代理失败：当前站点没有部署代理函数，或网络不通');
        }
        throw e;
      });
  }

  function ask(system, user, opts) {
    return chat([{ role: 'system', content: system }, { role: 'user', content: user }], opts);
  }

  global.Qwen = { getKey: getKey, setKey: setKey, hasKey: hasKey, canUse: canUse, chat: chat, ask: ask, getProxy: getProxy, setProxy: setProxy, canTry: canTry };
})(window);