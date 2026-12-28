// Small search bar at the top of Holy Pascha: searches every piece in the Pascha,
// ignores diacritics and alef/yaa/taa-marbuta differences, and each result opens that item.
(function () {
  if (window.__pasqLoaded) return;
  window.__pasqLoaded = true;

  var CSS = ''
    + '#app .pasq{display:block;width:100%;min-width:0;flex:none;box-sizing:border-box;margin:10px 0 6px}'
    + '#app .pasq-form{display:flex;align-items:center;gap:8px;border:1px solid var(--pas-border);background:var(--pas-tile);border-radius:14px;padding:4px 10px;min-height:42px}'
    + '#app .pasq-form svg{inline-size:17px;block-size:17px;flex:none;stroke:#8a602b;stroke-width:2;fill:none}'
    + '#app .pasq-form input{flex:1;min-width:0;border:0;background:transparent;color:var(--pas-ink);font:inherit;font-size:14px;padding:7px 0}'
    + '#app .pasq-form input::placeholder{color:var(--pas-muted);opacity:.85}'
    + '#app .pasq-form input:focus{outline:none}'
    + '#app .pasq-form button{border:1px solid var(--pas-border);background:var(--pas-side);color:var(--pas-ink);border-radius:10px;min-width:32px;min-height:32px;font:700 15px/1 PeterCairo,sans-serif;cursor:pointer}'
    + '#app .pasq-list{list-style:none;margin:8px 0 0;padding:0;display:block;max-height:44vh;overflow-y:auto;overscroll-behavior:contain}'
    + '#app .pasq-list li{margin:0 0 6px}' + '#app .pasq-list a{display:block;width:100%;box-sizing:border-box;text-decoration:none;color:var(--pas-ink);border:1px solid var(--pas-border);background:var(--pas-tile);border-radius:12px;padding:8px 10px}'
    + '#app .pasq-list small{display:block;color:var(--pas-muted);font-size:11px;font-weight:700;line-height:1.5}'
    + '#app .pasq-list span{display:block;font-size:13px;line-height:1.75;overflow-wrap:anywhere}'
    + '#app .pasq-list mark{background:#f3e0b4;color:inherit;border-radius:3px;padding:0 1px}'
    + '#app .pasq-empty{margin:8px 2px 0;font-size:12.5px;color:var(--pas-muted)}'
    + 'html:is([data-th=dark],[data-th=passion]) #app .pasq-form svg{stroke:#ffd99c}'
    + 'html:is([data-th=dark],[data-th=passion]) #app .pasq-list mark{background:#6b5730;color:#fff3d6}'
    + '#app .pasq-hit{animation:pasqHit 1.6s ease-out 1}'
    + '@keyframes pasqHit{0%{background:#f3e0b4}100%{background:transparent}}'
    + 'html:is([data-th=dark],[data-th=passion]) #app .pasq-hit{animation-name:pasqHitDark}'
    + '@keyframes pasqHitDark{0%{background:#6b5730}100%{background:transparent}}';

  function style() {
    if (document.getElementById('pasq-css')) return;
    var s = document.createElement('style');
    s.id = 'pasq-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // diacritics, tatweel, alef/yaa/taa-marbuta differences, punctuation
  function nz(t) {
    return String(t == null ? '' : t)
      .replace(/[\u0640\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ئ/g, 'ي').replace(/ؤ/g, 'و')
      .replace(/ة/g, 'ه')
      .replace(/[\u200E\u200F\u202A-\u202E]/g, '')
      .replace(/[^\w\u0600-\u06FF ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  var IDX = null, LOADING = null;

  function entries() {
    var e = (typeof OCC !== 'undefined' && OCC.find ? OCC.find(function (x) { return x[0] === 'pascha'; }) : null);
    return e ? e[2] : [];
  }

  function build() {
    if (IDX) return Promise.resolve(IDX);
    if (LOADING) return LOADING;
    var list = entries(), out = [];
    LOADING = Promise.all(list.map(function (en, i) {
      return dvJson(en[1]).then(function (d) {
        (d || []).forEach(function (sec, si) {
          var title = sec.t || '';
          (sec.p || []).forEach(function (p, pi) {
            var text = p[1] || '';
            if (!text) return;
            out.push({ i: i, title: en[0], day: en[2] || '', sec: title, si: si, pi: pi, text: text, n: nz(text), nt: nz(title) });
          });
        });
      }).catch(function () { });
    })).then(function () {
      IDX = out;
      return out;
    });
    return LOADING;
  }

  function snippet(text, q) {
    var nt = nz(text), at = nt.indexOf(q);
    if (at < 0) return esc(text.slice(0, 90));
    // map the normalized hit back to the raw text roughly: show a window around it
    var ratio = text.length / Math.max(1, nt.length);
    var start = Math.max(0, Math.round(at * ratio) - 25);
    var raw = text.slice(start, start + 110);
    var m = raw.match(new RegExp('(' + q.split(' ').map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'i'));
    var safe = esc(raw);
    if (m) safe = safe.replace(new RegExp('(' + esc(m[0]) + ')'), '<mark>$1</mark>');
    return (start > 0 ? '…' : '') + safe;
  }

  function render(box, q) {
    var list = box.querySelector('.pasq-list');
    var empty = box.querySelector('.pasq-empty');
    list.innerHTML = '';
    empty.textContent = '';
    if (!q || q.length < 2) { empty.textContent = ''; return; }
    build().then(function (all) {
      var hits = [];
      for (var k = 0; k < all.length && hits.length < 14; k++) {
        var it = all[k];
        if (it.n.indexOf(q) >= 0 || it.nt.indexOf(q) >= 0) hits.push(it);
      }
      if (!hits.length) { empty.textContent = 'مفيش نتائج في البصخة.'; return; }
      hits.forEach(function (it) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#/occ/pascha/' + it.i;
        a.innerHTML = '<small>' + esc(PASCHA_NAMES[it.day] || it.day) + ' · ' + esc(it.title) + '</small><span>' + snippet(it.text, q) + '</span>';
        a.onclick = function (ev) {
          ev.preventDefault();
          pending = { q: q, text: it.n, si: it.si, pi: it.pi };
          location.hash = '#/occ/pascha/' + it.i;
          window.scrollTo(0, 0);
          setTimeout(function () { locate(); }, 120);
        };
        li.appendChild(a);
        list.appendChild(li);
      });
    });
  }

  var pending = null;

  function locate() {
    if (!pending) return;
    pending.tries = (pending.tries || 0) + 1;
    var root = document.querySelector('#app .pas-reader .read') || document.querySelector('#app .read');
    var target = null;
    if (root) {
      var ps = root.querySelectorAll('p, h3, li');
      for (var i = 0; i < ps.length; i++) {
        if (nz(ps[i].textContent).indexOf(pending.text.slice(0, 40)) >= 0) { target = ps[i]; break; }
      }
    }
    if (!target) {
      if (pending.tries < 40) { setTimeout(locate, 150); return; }
      pending = null;
      return;
    }
    target.scrollIntoView({ block: 'center' });
    target.classList.add('pasq-hit');
    setTimeout(function () { target.classList.remove('pasq-hit'); }, 1800);
    pending = null;
  }

  function mount() {
    var shell = document.querySelector('#app main.pas-shell');
    if (!shell || shell.classList.contains('pas-reader')) return;
    if (shell.querySelector('.pasq')) return;
    var bar = shell.querySelector('.pas-bar');
    if (!bar) return;
    style();
    var box = document.createElement('div');
    box.className = 'pasq';
    box.innerHTML = '<form class="pasq-form" role="search">'
      + '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="M16 16l4.5 4.5" stroke-linecap="round"></path></svg>'
      + '<input type="search" inputmode="search" autocomplete="off" placeholder="ابحث في البصخة كلها" aria-label="ابحث في البصخة كلها">'
      + '<button type="button" class="pasq-clear" aria-label="مسح البحث" hidden>×</button>'
      + '</form><ul class="pasq-list"></ul><p class="pasq-empty"></p>';
    var anchor = bar;
    while (anchor.parentNode && anchor.parentNode !== shell) anchor = anchor.parentNode;
    shell.insertBefore(box, anchor.nextSibling);
    var input = box.querySelector('input');
    var clear = box.querySelector('.pasq-clear');
    input.addEventListener('input', function () {
      clear.hidden = !input.value;
      render(box, nz(input.value));
    });
    box.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); });
    clear.onclick = function () { input.value = ''; clear.hidden = true; render(box, ''); input.focus(); };

  }

  function boot() {
    style();
    mount();
    var obs = new MutationObserver(function () { mount(); });
    obs.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('hashchange', function () { setTimeout(mount, 120); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
