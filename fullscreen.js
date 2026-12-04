// 全画面ボタン（ごみ収集ナビと同じ形）。タブレット・パソコンだけ、☰の左に出す。
// 下のタスクバーや上の時計の帯を隠して、画面を広く使う。対応していない端末(iPhone)や画面の小さい端末では出さない。
// 画面を切り替える(コースを開く・戻る)と、ホームページの決まりで全画面はいったん解除されるので、
// 「全画面にしている」ことを覚えておき、切り替えた先で最初にタップしたときに、自動で全画面に戻す。
(function () {
  var root = document.documentElement;
  if (!document.fullscreenEnabled || !root.requestFullscreen) return;
  var KEY = 'gomi_fs';
  // Windowsのタブレットは、文字の拡大設定で画面の高さが小さく計算されることがあるので、大きさに関係なく出す
  var WIN = /Windows/.test(navigator.userAgent);
  function wide(css) { return WIN ? css : '@media (min-width:600px) and (min-height:500px){' + css + '}'; }
  function wanted() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function want(on) { try { if (on) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch (e) {} }
  function enter() { var p = root.requestFullscreen({ navigationUI: 'hide' }); if (p && p.catch) p.catch(function () {}); }
  var leaving = false;
  window.addEventListener('pagehide', function () { leaving = true; });
  window.addEventListener('pageshow', function () { leaving = false; });
  // 切り替えた先の画面で、最初のタップ(どこでも)で全画面に戻す。タップした操作もそのまま行われる
  if (WIN || (window.matchMedia && window.matchMedia('(min-width:600px) and (min-height:500px)').matches)) {
    document.addEventListener('click', function (e) {
      if (!wanted() || document.fullscreenElement) return;
      if (e.target && e.target.closest && e.target.closest('#bFs')) return;
      enter();
    }, true);
  }
  // 使う人が全画面をやめた場合(戻る操作など)は、覚えを消す。画面の切り替えで外れた場合は残す
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement) setTimeout(function () { if (!document.fullscreenElement && !leaving) want(false); }, 1000);
  });
  var menu = document.getElementById('topMenuBtn') || document.querySelector('header .menu-toggle');
  if (!menu || document.getElementById('bFs')) return;
  var isTop = menu.id === 'topMenuBtn';
  var inRow = !!(menu.parentNode && menu.parentNode.classList && menu.parentNode.classList.contains('hdr-right'));
  var path = function (d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="' + d + '"/></svg>'; };
  var OPEN = path('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5'), CLOSE = path('M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5');

  var base = '#bFs{display:none;align-items:center;justify-content:center;width:42px;height:42px;padding:0;cursor:pointer;flex:none}';
  var place;
  if (isTop) {
    place = '#bFs{position:fixed;top:calc(12px + env(safe-area-inset-top, 0px));right:62px;border:1px solid #ccc;border-radius:9px;background:#fff;color:#333;z-index:20}';
  } else {
    place = '#bFs{border:none;border-radius:8px;background:rgba(255,255,255,0.16);color:var(--accent-contrast,#fff)}'
      + (inRow ? '' : '#bFs{position:absolute;top:calc(10px + env(safe-area-inset-top, 0px));right:62px}');
  }
  var st = document.createElement('style');
  st.textContent = base + place
    + '#fsStat{display:none;align-items:center;gap:10px;font-size:15px;font-weight:bold;white-space:nowrap}'
    + '#fsStat .off{background:#d32f2f;color:#fff;border-radius:8px;padding:2px 8px;text-shadow:none}'
    + (isTop ? '#fsStat{position:fixed;top:calc(22px + env(safe-area-inset-top, 0px));right:114px;color:#333;background:rgba(255,255,255,0.9);border-radius:8px;padding:2px 8px;z-index:20}'
             : (inRow ? '' : '#fsStat{position:absolute;top:calc(20px + env(safe-area-inset-top, 0px));right:114px;color:var(--accent-contrast,#fff)}'))
    + wide('#bFs{display:inline-flex}#fsStat.on{display:flex}'
    + (!isTop && !inRow ? 'header h1{padding-right:104px}' : ''));
  document.head.appendChild(st);

  var b = document.createElement('button'); b.id = 'bFs'; b.type = 'button';
  function draw() { var on = !!document.fullscreenElement; b.innerHTML = on ? CLOSE : OPEN; b.setAttribute('aria-label', on ? '全画面をやめる' : '全画面表示'); }
  b.addEventListener('click', function (e) {
    e.stopPropagation();
    if (document.fullscreenElement) { want(false); var p = document.exitFullscreen(); if (p && p.catch) p.catch(function () {}); }
    else { want(true); enter(); }
  });
  document.addEventListener('fullscreenchange', draw);
  draw();
  menu.parentNode.insertBefore(b, menu);

  // 全画面中は上の帯(時計など)が隠れるので、時刻・電池残量・圏外を、ボタンの左に出す
  var info = document.createElement('span'); info.id = 'fsStat'; b.parentNode.insertBefore(info, b);
  var battery = null, timer = null;
  function show() {
    var on = !!document.fullscreenElement; info.className = on ? 'on' : '';
    if (!on) return;
    var d = new Date(), h = '';
    if (navigator.onLine === false) h += '<span class="off">圏外</span>';
    h += '<span>' + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2) + '</span>';
    if (battery) h += '<span>' + (battery.charging ? '⚡' : '🔋') + Math.round(battery.level * 100) + '%</span>';
    info.innerHTML = h;
  }
  if (navigator.getBattery) navigator.getBattery().then(function (bt) { battery = bt; bt.addEventListener('levelchange', show); bt.addEventListener('chargingchange', show); show(); }).catch(function () {});
  window.addEventListener('online', show); window.addEventListener('offline', show);
  document.addEventListener('visibilitychange', show);
  document.addEventListener('fullscreenchange', function () { clearInterval(timer); if (document.fullscreenElement) timer = setInterval(show, 5000); show(); });
})();
