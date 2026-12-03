// コース画面で下へスクロールして見出しが隠れたら、上に細い帯を出して
// 「車両番号・完了数・時刻・電池残量・圏外」(タブレットは全画面ボタンも)を見えるままにする。
(function () {
  var header = document.querySelector('header');
  var progress = document.getElementById('progress');
  if (!header || !progress || document.getElementById('topBar')) return;

  var st = document.createElement('style');
  st.textContent = '#topBar{position:fixed;left:0;right:0;top:0;z-index:25;display:none;align-items:center;gap:10px;'
    + 'padding:calc(6px + env(safe-area-inset-top, 0px)) 10px 6px;background:var(--accent,#333);color:var(--accent-contrast,#fff);'
    + 'box-shadow:0 2px 6px rgba(0,0,0,0.3);font-weight:700;font-size:16px;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,0.45)}'
    + '#topBar.on{display:flex}'
    + '#topBar button{border:none;border-radius:8px;background:rgba(255,255,255,0.18);color:inherit;font:inherit;padding:0 10px;height:34px;cursor:pointer;flex:none}'
    + '#tbVehicle{border:1px dashed rgba(255,255,255,0.7)!important}'
    + '#tbProgress{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;text-align:center}'
    + '#tbOff{background:#d32f2f;color:#fff;border-radius:8px;padding:2px 8px;text-shadow:none}'
    + '#tbFs{width:40px;padding:0!important;display:none;align-items:center;justify-content:center}'
    + '@media (max-width:420px){#topBar{font-size:14px;gap:6px}}';
  document.head.appendChild(st);

  var bar = document.createElement('div'); bar.id = 'topBar';
  bar.innerHTML = '<button type="button" id="tbVehicle"></button><span id="tbProgress"></span>'
    + '<span id="tbOff" style="display:none">圏外</span><span id="tbTime"></span><span id="tbBattery"></span>'
    + '<button type="button" id="tbFs"></button>';
  document.body.appendChild(bar);
  var el = function (id) { return document.getElementById(id); };

  // 車両番号を押すと、見出しの車両ボタンと同じ(車両の入力・変更)
  el('tbVehicle').addEventListener('click', function () { var b = el('vehicleBtn'); if (b) b.click(); });
  el('tbFs').addEventListener('click', function (e) { e.stopPropagation(); var b = el('bFs'); if (b) b.click(); setTimeout(draw, 300); });

  var battery = null;
  function draw() {
    if (!bar.classList.contains('on')) return;
    var v = el('vehicleBtn');
    el('tbVehicle').style.display = v ? '' : 'none';
    if (v) el('tbVehicle').textContent = v.textContent;
    var m = progress.textContent.match(/\d+\s*\/\s*\d+\s*完了/);
    el('tbProgress').textContent = m ? m[0] : '';
    var d = new Date();
    el('tbTime').textContent = d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2);
    el('tbBattery').textContent = battery ? (battery.charging ? '⚡' : '🔋') + Math.round(battery.level * 100) + '%' : '';
    el('tbOff').style.display = navigator.onLine === false ? '' : 'none';
    var fs = el('bFs');
    var showFs = !!fs && getComputedStyle(fs).display !== 'none';
    el('tbFs').style.display = showFs ? 'inline-flex' : 'none';
    if (showFs && el('tbFs').innerHTML !== fs.innerHTML) el('tbFs').innerHTML = fs.innerHTML;
  }
  function check() {
    // 見出しの上の段(戻る・車両・メニュー)が見えなくなったら帯を出す
    var top = el('hdrTop') || header;
    bar.classList.toggle('on', top.getBoundingClientRect().bottom <= 0);
    draw();
  }
  window.addEventListener('scroll', check, { passive: true });
  window.addEventListener('resize', check);
  window.addEventListener('online', draw); window.addEventListener('offline', draw);
  document.addEventListener('visibilitychange', draw);
  document.addEventListener('fullscreenchange', function () { setTimeout(check, 200); });
  document.addEventListener('click', function () { setTimeout(draw, 100); });
  setInterval(draw, 3000);
  if (navigator.getBattery) navigator.getBattery().then(function (bt) { battery = bt; bt.addEventListener('levelchange', draw); bt.addEventListener('chargingchange', draw); draw(); }).catch(function () {});
  check();
})();
