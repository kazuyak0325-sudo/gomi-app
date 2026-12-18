// 青コース・容プラ(青)のページには目印を付ける(収集済みの色を、style.cssで青用の濃い色にする)
if (typeof COURSE_ID === "string" && /^(youpura_)?ao-/.test(COURSE_ID)) document.body.classList.add("course-ao");
if (typeof COURSE_ID === "string" && /^kuro-/.test(COURSE_ID)) document.body.classList.add("course-kuro");
if (typeof COURSE_ID === "string" && /^murasaki-/.test(COURSE_ID)) document.body.classList.add("course-murasaki");

// 裏モード(その日だけ有効)のときは、コースの画面も背景をダークグレーにする
(function(){
  function check(){ var on = false; try { var v = localStorage.getItem("gomi_admin_nav"), d = new Date(), t = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); on = v === "1" || v === t; } catch (e) {} document.body.classList.toggle("ura", on); }
  check(); window.addEventListener("pageshow", check);
})();

let tapAudioCtx = null;
function playTapSound(){
  try {
    if (!tapAudioCtx) tapAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (tapAudioCtx.state === "suspended") tapAudioCtx.resume();
    const osc = tapAudioCtx.createOscillator();
    const gain = tapAudioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, tapAudioCtx.currentTime);
    gain.gain.setValueAtTime(0.15, tapAudioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, tapAudioCtx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(tapAudioCtx.destination);
    osc.start();
    osc.stop(tapAudioCtx.currentTime + 0.12);
  } catch (e) {}
}

function formatDateJp(d){
  const days = ["日","月","火","水","木","金","土"];
  return d.getFullYear() + "年" + (d.getMonth()+1) + "月" + d.getDate() + "日(" + days[d.getDay()] + ")";
}

// このページがslide.html等のiframe内で表示されている場合、location.hrefへの
// 相対パス代入だとiframeの中だけが遷移してしまい、画面が壊れて見える。
// iframe内では一番上のウィンドウごと遷移させることで、普通に画面全体が切り替わるようにする。
function navigateTop(relativePath){
  const target = new URL(relativePath, location.href).href;
  if (window.top !== window) { window.top.location.href = target; }
  else { location.href = target; }
}
try {
  const courseNames = JSON.parse(localStorage.getItem("gomi_course_names") || "{}");
  courseNames[COURSE_ID] = COURSE_NAME;
  localStorage.setItem("gomi_course_names", JSON.stringify(courseNames));
} catch (e) {}

(function(){
  const header = document.querySelector("header");
  const actions1 = document.querySelector(".actions:not(.actions-2)");
  const actions2 = document.querySelector(".actions-2");
  if (!header || !actions1 || !actions2) return;

  const topRow = document.createElement("div");
  topRow.className = "hdr-top";
  topRow.id = "hdrTop";
  const topLeft = document.createElement("div");
  topLeft.className = "hdr-left";
  const backLink = document.createElement("a");
  backLink.href = "../";
  backLink.className = "back-link";
  backLink.textContent = "← 戻る";
  const dateVersion = document.getElementById("dateVersion");
  topLeft.appendChild(backLink);
  topLeft.appendChild(dateVersion);
  const topRight = document.createElement("div");
  topRight.className = "hdr-right";
  const menuToggle = document.createElement("button");
  menuToggle.className = "menu-toggle";
  menuToggle.setAttribute("aria-label", "メニュー");
  menuToggle.textContent = "☰";
  topRight.appendChild(menuToggle);
  topRow.appendChild(topLeft);
  topRow.appendChild(topRight);
  header.insertBefore(topRow, header.firstChild);

  const statusRow = document.createElement("div");
  statusRow.className = "hdr-status";
  const progress = document.getElementById("progress");
  header.insertBefore(statusRow, progress);
  statusRow.appendChild(progress);

  const menuPanel = document.createElement("div");
  menuPanel.className = "menu-panel";

  const topBtn = document.createElement("button");
  topBtn.className = "violation-filter-btn";
  topBtn.textContent = "トップ画面に戻る";
  topBtn.addEventListener("click", () => { navigateTop("../../"); });
  menuPanel.appendChild(topBtn);

  const violationFilterBtn = document.createElement("button");
  violationFilterBtn.id = "violationFilterBtn";
  violationFilterBtn.className = "violation-filter-btn";
  violationFilterBtn.textContent = "違反ステーションの表示";
  violationFilterBtn.addEventListener("click", () => {
    violationFilterOn = !violationFilterOn;
    violationFilterBtn.textContent = violationFilterOn ? "すべて表示に戻す" : "違反ステーションの表示";
    violationFilterBtn.classList.toggle("on", violationFilterOn);
    render(document.getElementById("filter").value);
  });
  menuPanel.appendChild(violationFilterBtn);

  const nippouBtn = document.createElement("button");
  nippouBtn.id = "nippouBtn";
  nippouBtn.className = "violation-filter-btn";
  nippouBtn.textContent = "収集日報を入力";
  nippouBtn.addEventListener("click", () => {
    navigateTop("../../nippou-test/?course=" + encodeURIComponent(COURSE_ID));
  });
  menuPanel.appendChild(nippouBtn);

  const saveBtn = document.getElementById("saveBtn");
  if (saveBtn) { saveBtn.className = "violation-filter-btn"; menuPanel.appendChild(saveBtn); }

  // ステーション編集・今日の記録をリセット are rarely needed day-to-day, so
  // they're tucked behind their own toggle at the bottom of the menu
  // instead of sitting in the main list.
  const editBtn = document.getElementById("editBtn");
  const resetBtn = document.getElementById("resetBtn");
  if (editBtn || resetBtn) {
    const moreToggle = document.createElement("button");
    moreToggle.className = "violation-filter-btn menu-more-toggle";
    moreToggle.textContent = "▶ その他の操作";
    const moreSection = document.createElement("div");
    moreSection.className = "menu-more-section";
    if (editBtn) { editBtn.className = "violation-filter-btn"; moreSection.appendChild(editBtn); }
    if (resetBtn) { resetBtn.className = "violation-filter-btn"; moreSection.appendChild(resetBtn); }
    moreToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const showing = moreSection.classList.toggle("open");
      moreToggle.textContent = showing ? "▼ その他の操作" : "▶ その他の操作";
    });
    menuPanel.appendChild(moreToggle);
    menuPanel.appendChild(moreSection);
  }

  actions1.remove();
  actions2.remove();
  header.appendChild(menuPanel);

  menuToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    menuPanel.classList.toggle("open");
  });
  menuPanel.addEventListener("click", (e) => {
    if (e.target.tagName === "BUTTON") {
      menuPanel.classList.remove("open");
    }
  });
  document.addEventListener("click", (e) => {
    if (!menuPanel.contains(e.target) && e.target !== menuToggle) {
      menuPanel.classList.remove("open");
    }
  });
})();

function dateStrFor(d){
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
}

function todayDateStr(){
  return dateStrFor(new Date());
}

function keyFor(dateStr){ return "gomi_" + COURSE_ID + "_" + dateStr; }
function violationKeyFor(dateStr){ return "gomi_v_" + COURSE_ID + "_" + dateStr; }
function savedKeyFor(dateStr){ return "gomi_saved_" + COURSE_ID + "_" + dateStr; }
function cardboardKeyFor(dateStr){ return "gomi_cb_" + COURSE_ID + "_" + dateStr; }
function cardboardTimeKeyFor(dateStr){ return "gomi_ct_" + COURSE_ID + "_" + dateStr; }
function cardboardViolationKeyFor(dateStr){ return "gomi_cv_" + COURSE_ID + "_" + dateStr; }

const IS_CARDBOARD_COURSE = /-pet\d/.test(COURSE_ID);
const IS_RESOURCE_COURSE = /^kurobane_funen/.test(COURSE_ID);
const IS_CONTAINER_COURSE = /^kurobane_container/.test(COURSE_ID);
const HAS_SECONDARY = IS_CARDBOARD_COURSE || IS_RESOURCE_COURSE;
const SAVE_BTN_LABEL = IS_CONTAINER_COURSE ? "コンテナ設置データを送信"
  : IS_RESOURCE_COURSE ? "不燃収集データを送信"
  : "本日の収集データを送信";
const SECONDARY_LABEL = IS_RESOURCE_COURSE ? "資源" : "ダンボール";
const SECONDARY_ICON = IS_RESOURCE_COURSE ? "♻️" : "📦";

const RESOURCE_VIOLATION_ITEMS = ["ビン", "カン", "不燃", "ペット", "雑誌・新聞", "ダンボール・紙パック"];
function sumByItem(byItem){
  if (!byItem) return 0;
  return RESOURCE_VIOLATION_ITEMS.reduce((sum, k) => sum + (byItem[k] || 0), 0);
}
function encodeByItem(byItem){
  if (!byItem) return "";
  return RESOURCE_VIOLATION_ITEMS.filter(k => byItem[k]).map(k => k + byItem[k]).join(",");
}

const PHOTO_DB_NAME = "gomi_photos";
const PHOTO_STORE = "photos";

function openPhotoDb(){
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) { reject(new Error("indexedDB unsupported")); return; }
    const req = indexedDB.open(PHOTO_DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(PHOTO_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function photoKey(dateStr, st){
  return COURSE_ID + "|" + dateStr + "|" + st;
}

async function savePhoto(dateStr, st, blob){
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE, "readwrite");
    tx.objectStore(PHOTO_STORE).put(blob, photoKey(dateStr, st));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getPhoto(dateStr, st){
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE, "readonly");
    const req = tx.objectStore(PHOTO_STORE).get(photoKey(dateStr, st));
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function deletePhoto(dateStr, st){
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE, "readwrite");
    tx.objectStore(PHOTO_STORE).delete(photoKey(dateStr, st));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function listPhotoStationsForDate(dateStr){
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PHOTO_STORE, "readonly");
    const req = tx.objectStore(PHOTO_STORE).getAllKeys();
    req.onsuccess = () => {
      const prefix = COURSE_ID + "|" + dateStr + "|";
      resolve(req.result.filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length)));
    };
    req.onerror = () => reject(req.error);
  });
}

function compressImage(file){
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const maxW = 1000;
      const scale = Math.min(1, maxW / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(url);
        if (blob) resolve(blob); else reject(new Error("compress failed"));
      }, "image/jpeg", 0.7);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("image load failed")); };
    img.src = url;
  });
}

function todayKey(){
  return keyFor(todayDateStr());
}

function todayViolationKey(){
  return violationKeyFor(todayDateStr());
}

function todaySavedKey(){
  return savedKeyFor(todayDateStr());
}

function markSavedForDate(dateStr){
  try {
    localStorage.setItem(savedKeyFor(dateStr), "1");
  } catch (e) {}
}

function markSavedToday(){
  markSavedForDate(todayDateStr());
}

function isSavedForDate(dateStr){
  try {
    return localStorage.getItem(savedKeyFor(dateStr)) === "1";
  } catch (e) {
    return false;
  }
}

function isSavedToday(){
  return isSavedForDate(todayDateStr());
}

function stationsOverrideKey(){
  return "gomi_stations_" + COURSE_ID;
}

function loadStations(){
  try {
    const saved = JSON.parse(localStorage.getItem(stationsOverrideKey()) || "null");
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch (e) {}
  return DEFAULT_STATIONS.slice();
}

function saveStationsOverride(){
  try {
    localStorage.setItem(stationsOverrideKey(), JSON.stringify(stations));
  } catch (e) {}
}

function renumberStations(){
  stations.forEach((s, i) => { s.no = i + 1; });
}

function resetStationsToDefault(){
  showConfirm("編集内容をすべて取り消して、最初のステーション一覧に戻しますか？", () => {
    stations = DEFAULT_STATIONS.slice();
    try { localStorage.removeItem(stationsOverrideKey()); } catch (e) {}
    render(document.getElementById("filter").value);
    showToast("元のステーション一覧に戻しました。");
  });
}

let stations = loadStations();
let editMode = false;

let records = {};
try {
  records = JSON.parse(localStorage.getItem(todayKey()) || "{}");
} catch (e) {
  records = {};
}

let violations = {};
try {
  violations = JSON.parse(localStorage.getItem(todayViolationKey()) || "{}");
} catch (e) {
  violations = {};
}

let cardboard = {};
try {
  cardboard = JSON.parse(localStorage.getItem(cardboardKeyFor(todayDateStr())) || "{}");
} catch (e) {
  cardboard = {};
}

let cardboardTimes = {};
try {
  cardboardTimes = JSON.parse(localStorage.getItem(cardboardTimeKeyFor(todayDateStr())) || "{}");
} catch (e) {
  cardboardTimes = {};
}

let cardboardViolations = {};
try {
  cardboardViolations = JSON.parse(localStorage.getItem(cardboardViolationKeyFor(todayDateStr())) || "{}");
} catch (e) {
  cardboardViolations = {};
}

let cardboardFilterOn = false;
let violationFilterOn = false;

function activeViolations(){
  if (IS_RESOURCE_COURSE) return violations;
  return (HAS_SECONDARY && cardboardFilterOn) ? cardboardViolations : violations;
}

let photoStations = new Set();
listPhotoStationsForDate(todayDateStr()).then(sts => {
  photoStations = new Set(sts);
  render(document.getElementById("filter").value);
}).catch(() => {});

async function savePhotoBlob(s, blob){
  try {
    const compressed = await compressImage(blob);
    await savePhoto(todayDateStr(), s.st, compressed);
    photoStations.add(s.st);
    showToast('「' + s.target + '」の写真を保存しました。');
    render(document.getElementById("filter").value);
  } catch (e) {
    showToast("写真の保存に失敗しました。");
  }
}

function openCameraFileFallback(s){
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.capture = "environment";
  input.addEventListener("change", () => {
    const file = input.files && input.files[0];
    if (file) savePhotoBlob(s, file);
  });
  input.click();
}

async function openCameraFor(s){
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    openCameraFileFallback(s);
    return;
  }

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
  } catch (e) {
    openCameraFileFallback(s);
    return;
  }

  let devices = [];
  let deviceIndex = 0;
  try {
    devices = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === "videoinput");
    const activeId = stream.getVideoTracks()[0] && stream.getVideoTracks()[0].getSettings().deviceId;
    if (activeId) {
      const idx = devices.findIndex(d => d.deviceId === activeId);
      if (idx >= 0) deviceIndex = idx;
    }
  } catch (e) {}

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay camera-overlay";
  const box = document.createElement("div");
  box.className = "camera-box";

  const video = document.createElement("video");
  video.autoplay = true;
  video.playsInline = true;
  video.muted = true;
  video.srcObject = stream;
  box.appendChild(video);

  const actions = document.createElement("div");
  actions.className = "camera-actions";
  const cancelBtn = document.createElement("button");
  cancelBtn.className = "modal-btn-cancel";
  cancelBtn.textContent = "キャンセル";
  const switchBtn = document.createElement("button");
  switchBtn.className = "camera-switch-btn";
  switchBtn.textContent = "🔄 カメラ切替";
  const shotBtn = document.createElement("button");
  shotBtn.className = "camera-shutter-btn";
  shotBtn.textContent = "📷 撮影";
  actions.appendChild(cancelBtn);
  if (devices.length > 1) actions.appendChild(switchBtn);
  actions.appendChild(shotBtn);
  box.appendChild(actions);
  overlay.appendChild(box);
  document.body.appendChild(overlay);

  function closeCamera(){
    stream.getTracks().forEach(t => t.stop());
    overlay.remove();
  }

  cancelBtn.addEventListener("click", closeCamera);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeCamera(); });

  switchBtn.addEventListener("click", async () => {
    if (devices.length < 2) return;
    deviceIndex = (deviceIndex + 1) % devices.length;
    stream.getTracks().forEach(t => t.stop());
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: devices[deviceIndex].deviceId } }, audio: false });
      video.srcObject = stream;
    } catch (e) {
      showToast("カメラを切り替えられませんでした。");
    }
  });

  shotBtn.addEventListener("click", () => {
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    closeCamera();
    canvas.toBlob((blob) => {
      if (blob) savePhotoBlob(s, blob);
      else showToast("撮影に失敗しました。");
    }, "image/jpeg", 0.9);
  });
}

function save(){
  try {
    localStorage.setItem(todayKey(), JSON.stringify(records));
  } catch (e) {}
  syncStationVehicles();
}

function saveViolations(){
  try {
    localStorage.setItem(todayViolationKey(), JSON.stringify(violations));
  } catch (e) {}
  syncStationVehicles();
}

function saveCardboardViolations(){
  try {
    localStorage.setItem(cardboardViolationKeyFor(todayDateStr()), JSON.stringify(cardboardViolations));
  } catch (e) {}
  syncStationVehicles();
}

function saveCardboard(){
  try {
    localStorage.setItem(cardboardKeyFor(todayDateStr()), JSON.stringify(cardboard));
  } catch (e) {}
  syncStationVehicles();
}

function saveCardboardTimes(){
  try {
    localStorage.setItem(cardboardTimeKeyFor(todayDateStr()), JSON.stringify(cardboardTimes));
  } catch (e) {}
  syncStationVehicles();
}

function toggleCardboard(s){
  if (cardboard[s.st]) {
    if (HAS_SECONDARY && cardboardFilterOn) {
      showConfirm('「' + s.target + '」の「' + SECONDARY_LABEL + 'あり」を解除します。絞り込み表示から消えますが、よろしいですか？', () => {
        delete cardboard[s.st];
        saveCardboard();
        render(document.getElementById("filter").value);
      });
      return;
    }
    delete cardboard[s.st];
  } else {
    cardboard[s.st] = true;
  }
  saveCardboard();
  render(document.getElementById("filter").value);
}

function fmtTime(d){
  return String(d.getHours()).padStart(2,"0") + ":" + String(d.getMinutes()).padStart(2,"0");
}

function showConfirm(message, onConfirm){
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  const box = document.createElement("div");
  box.className = "modal-box";
  const p = document.createElement("p");
  p.textContent = message;
  const actions = document.createElement("div");
  actions.className = "modal-actions";
  const cancelBtn = document.createElement("button");
  cancelBtn.className = "modal-btn-cancel";
  cancelBtn.textContent = "キャンセル";
  cancelBtn.addEventListener("click", () => overlay.remove());
  const okBtn = document.createElement("button");
  okBtn.className = "modal-btn-ok";
  okBtn.textContent = "実行";
  okBtn.addEventListener("click", () => {
    overlay.remove();
    onConfirm();
  });
  actions.appendChild(cancelBtn);
  actions.appendChild(okBtn);
  box.appendChild(p);
  box.appendChild(actions);
  overlay.appendChild(box);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
}

function adminServerKey(){
  return "gomi_admin_server";
}

function getAdminServer(){
  try {
    return localStorage.getItem(adminServerKey()) || "";
  } catch (e) {
    return "";
  }
}

function setAdminServer(v){
  try {
    localStorage.setItem(adminServerKey(), v);
  } catch (e) {}
}

const ADMIN_PRESETS = [
  { label: "常務のPC", url: "https://192.168.11.34:8788" },
  { label: "みんなのPC", url: "https://192.168.11.16:8788" }
];

function openDestinationPicker(onChoose){
  const current = getAdminServer();
  const matchedPreset = ADMIN_PRESETS.find(p => p.url === current);
  // 両PCのデータがずれないよう、個別送信は一時的に無効化し「両方」のみ選べるようにしている。
  const options = ADMIN_PRESETS.map(p => ({ label: p.label, value: p.url, disabledForNow: true }));
  if (current && !matchedPreset) {
    options.push({ label: "設定済みのアドレス（" + current + "）", value: current });
  }
  if (ADMIN_PRESETS.length > 1) {
    options.push({ label: "両方（" + ADMIN_PRESETS.map(p => p.label).join("・") + "）", value: ADMIN_PRESETS.map(p => p.url) });
  }

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  const box = document.createElement("div");
  box.className = "modal-box";
  const p = document.createElement("p");
  p.textContent = "送信先を選んでください";
  box.appendChild(p);
  options.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "dest-picker-btn";
    btn.textContent = opt.label + "に送信";
    if (opt.disabledForNow) {
      btn.disabled = true;
      btn.style.opacity = "0.4";
      btn.style.cursor = "not-allowed";
    } else {
      btn.addEventListener("click", () => {
        overlay.remove();
        onChoose(opt.value);
      });
    }
    box.appendChild(btn);
  });
  const actions = document.createElement("div");
  actions.className = "modal-actions";
  actions.style.marginTop = "10px";
  const cancelBtn = document.createElement("button");
  cancelBtn.className = "modal-btn-cancel";
  cancelBtn.textContent = "キャンセル";
  cancelBtn.addEventListener("click", () => overlay.remove());
  actions.appendChild(cancelBtn);
  box.appendChild(actions);
  overlay.appendChild(box);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
}

function showToast(message){
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = message;
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => t.remove(), 300);
  }, 2500);
}

function showStationEditor(existing, onSave){
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  const box = document.createElement("div");
  box.className = "modal-box";

  const title = document.createElement("p");
  title.textContent = existing ? "ステーションを編集" : "ステーションを追加";
  box.appendChild(title);

  function mkField(labelText, value, type){
    const wrap = document.createElement("div");
    wrap.className = "field-group";
    const label = document.createElement("label");
    label.textContent = labelText;
    const input = document.createElement("input");
    input.type = type || "text";
    input.value = value || "";
    input.className = "field-input";
    wrap.appendChild(label);
    wrap.appendChild(input);
    box.appendChild(wrap);
    return input;
  }

  const maxPos = existing ? stations.length : stations.length + 1;
  const posDefault = existing ? existing.no : stations.length + 1;
  const posInput = mkField(
    (existing ? "何番目に移動しますか？" : "何番目に追加しますか？") + "（1〜" + maxPos + "）",
    String(posDefault),
    "number"
  );
  const stInput = mkField("ST番号", existing ? existing.st : "");
  const mapInput = mkField("地図番号", existing ? existing.map : "");
  const targetInput = mkField("目標物（名称）", existing ? existing.target : "");

  const actions = document.createElement("div");
  actions.className = "modal-actions";
  const cancelBtn = document.createElement("button");
  cancelBtn.className = "modal-btn-cancel";
  cancelBtn.textContent = "キャンセル";
  cancelBtn.addEventListener("click", () => overlay.remove());
  const okBtn = document.createElement("button");
  okBtn.className = "modal-btn-ok";
  okBtn.textContent = "保存";
  okBtn.addEventListener("click", () => {
    const st = stInput.value.trim();
    const map = mapInput.value.trim();
    const target = targetInput.value.trim();
    let position = parseInt(posInput.value, 10);
    if (!st || !target) {
      showToast("ST番号と目標物は必須です。");
      return;
    }
    if (!position || position < 1 || position > maxPos) {
      showToast("番号は1〜" + maxPos + "の範囲で入力してください。");
      return;
    }
    const dup = stations.some(s => s.st === st && s !== existing);
    if (dup) {
      showToast("そのST番号は既に使われています。");
      return;
    }
    overlay.remove();
    onSave({ st, map, target }, position);
  });
  actions.appendChild(cancelBtn);
  actions.appendChild(okBtn);
  box.appendChild(actions);

  overlay.appendChild(box);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
  document.body.appendChild(overlay);
  posInput.focus();
  posInput.select();
}

function mkEditBtn(label, className, onClick){
  const b = document.createElement("button");
  b.className = className;
  b.textContent = label;
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick();
  });
  return b;
}

function addStationFlow(){
  showStationEditor(null, (newStation, position) => {
    const idx = Math.min(Math.max(position - 1, 0), stations.length);
    stations.splice(idx, 0, newStation);
    renumberStations();
    saveStationsOverride();
    render(document.getElementById("filter").value);
    showToast(position + "番目に追加しました。");
  });
}

function editStationAt(idx){
  const original = stations[idx];
  showStationEditor(original, (updated, position) => {
    if (updated.st !== original.st) {
      if (records[original.st] !== undefined) {
        records[updated.st] = records[original.st];
        delete records[original.st];
        save();
      }
      if (violations[original.st] !== undefined) {
        violations[updated.st] = violations[original.st];
        delete violations[original.st];
        saveViolations();
      }
      if (cardboard[original.st] !== undefined) {
        cardboard[updated.st] = cardboard[original.st];
        delete cardboard[original.st];
        saveCardboard();
      }
      if (cardboardTimes[original.st] !== undefined) {
        cardboardTimes[updated.st] = cardboardTimes[original.st];
        delete cardboardTimes[original.st];
        saveCardboardTimes();
      }
      if (cardboardViolations[original.st] !== undefined) {
        cardboardViolations[updated.st] = cardboardViolations[original.st];
        delete cardboardViolations[original.st];
        saveCardboardViolations();
      }
    }
    const updatedStation = { no: original.no, st: updated.st, map: updated.map, target: updated.target };
    stations.splice(idx, 1);
    const newIdx = Math.min(Math.max(position - 1, 0), stations.length);
    stations.splice(newIdx, 0, updatedStation);
    renumberStations();
    saveStationsOverride();
    render(document.getElementById("filter").value);
  });
}

function deleteStationAt(idx){
  const s = stations[idx];
  showConfirm('「' + s.target + '」を削除しますか？関連する収集記録・違反ゴミ記録も削除されます。', () => {
    delete records[s.st];
    delete violations[s.st];
    delete cardboard[s.st];
    delete cardboardTimes[s.st];
    delete cardboardViolations[s.st];
    stations.splice(idx, 1);
    renumberStations();
    save();
    saveViolations();
    saveCardboard();
    saveCardboardTimes();
    saveCardboardViolations();
    saveStationsOverride();
    render(document.getElementById("filter").value);
  });
}

function mkStepperBtn(label, onClick){
  const b = document.createElement("button");
  b.className = "stepper-btn";
  b.textContent = label;
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    onClick();
  });
  return b;
}

const RED_NO_FROM = { "youpura_kiiro-higashi": 284, "youpura_murasaki-higashi": 223 };

// 黒羽・湯津上 不燃コースは1コースを2台で分担しており、番号のこの位置から
// 2台目の担当に切り替わる(元のExcelでの色分けの境目と一致)。
const GROUP_B_FROM = {
  "kurobane_funen-1": 17,
  "kurobane_funen-2": 15,
  "kurobane_funen-3": 17,
  "kurobane_funen-4": 22,
  "kurobane_funen-5": 20,
  "kurobane_funen-6": 17,
  "kurobane_funen-7": 18,
  "kurobane_funen-8": 17,
  "kurobane_funen-9": 20,
  "kurobane_funen-10": 22
};

function render(filterText){
  const list = document.getElementById("list");
  list.innerHTML = "";

  if (stations.length === 0 && !editMode) {
    list.innerHTML = '<li class="empty-state">このコースはまだ準備中です。<br>ステーションデータが追加されるとここに一覧が表示されます。</li>';
    document.getElementById("progress").textContent = "準備中";
    return;
  }

  let doneCount = 0;
  let violationStations = 0;
  let violationItems = 0;
  let cardboardCount = 0;
  let cardboardDoneCount = 0;
  let totalBrown = 0;
  let totalWhite = 0;
  let totalGreen = 0;
  const ft = (filterText || "").trim();

  const violationsInView = activeViolations();
  stations.forEach((s, idx) => {
    const time = records[s.st];
    const v = violationsInView[s.st];
    const hasCardboard = !!cardboard[s.st];
    const cbTime = cardboardTimes[s.st];
    if (time) doneCount++;
    if (v) {
      violationStations++;
      violationItems += v.count;
    }
    if (hasCardboard) cardboardCount++;
    if (cbTime) cardboardDoneCount++;
    if (IS_CONTAINER_COURSE) {
      totalBrown += s.brown || 0;
      totalWhite += s.white || 0;
      totalGreen += s.green || 0;
    }
    if (ft && !(s.target.includes(ft) || String(s.st).includes(ft) || String(s.no).includes(ft))) return;
    if (HAS_SECONDARY && cardboardFilterOn && !hasCardboard) return;
    if (violationFilterOn && !v) return;

    const isDone = (HAS_SECONDARY && cardboardFilterOn) ? !!cbTime : !!time;
    const groupFrom = GROUP_B_FROM[COURSE_ID];
    const groupClass = groupFrom === undefined ? "" : (s.no >= groupFrom ? " group-b" : " group-a");
    const li = document.createElement("li");
    li.className = "item" + (isDone ? " done" : "") + (v ? " violation" : "") + groupClass;

    const rowMain = document.createElement("div");
    rowMain.className = "row-main";
    const noHighlight = (RED_NO_FROM[COURSE_ID] !== undefined && s.no >= RED_NO_FROM[COURSE_ID]) ? " no-highlight" : "";
    const containerInfo = (s.brown !== undefined)
      ? '<span class="container-counts">' +
          (s.brown ? '<span class="container-count brown">茶' + s.brown + '</span>' : '') +
          (s.white ? '<span class="container-count white">白' + s.white + '</span>' : '') +
          (s.green ? '<span class="container-count green">緑' + s.green + '</span>' : '') +
        '</span>'
      : '';
    rowMain.innerHTML =
      '<span class="no' + noHighlight + '">' + s.no + '</span>' +
      '<span class="target">' + s.target + '<small>' + s.map + ' / ST' + s.st + '</small>' + containerInfo + '</span>' +
      '<span class="time' + (time ? ' filled' : '') + '">' + (IS_CARDBOARD_COURSE ? '<img src="../../pet-icon.png" class="pet-icon-img" alt="">' : "") + (time || "--:--") + '</span>' +
      (HAS_SECONDARY ? '<span class="time cb-time' + (cbTime ? ' filled' : '') + '">' + SECONDARY_ICON + (cbTime || "--:--") + '</span>' : '');
    rowMain.addEventListener("click", () => onTap(s));
    li.appendChild(rowMain);

    const vRow = document.createElement("div");
    vRow.className = "violation-row";
    const showResourceDetail = IS_RESOURCE_COURSE;
    if (v) {
      if (showResourceDetail) {
        const countSpan = document.createElement("span");
        countSpan.className = "count-display";
        countSpan.textContent = v.count + "個";
        vRow.appendChild(countSpan);
        const detailBtn = document.createElement("button");
        detailBtn.className = "mark-btn";
        detailBtn.textContent = "内訳を編集";
        detailBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          openResourceViolationModal(s);
        });
        vRow.appendChild(detailBtn);
      } else {
        vRow.appendChild(mkStepperBtn("－", () => changeViolationCount(s, -1)));
        const countSpan = document.createElement("span");
        countSpan.className = "count-display";
        countSpan.textContent = v.count + "個";
        vRow.appendChild(countSpan);
        vRow.appendChild(mkStepperBtn("＋", () => changeViolationCount(s, 1)));
      }
      const clearBtn = document.createElement("button");
      clearBtn.className = "clear-btn";
      clearBtn.textContent = "解除";
      clearBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        clearViolation(s);
      });
      vRow.appendChild(clearBtn);
      const hasPhoto = photoStations.has(s.st);
      const photoBtn = document.createElement("button");
      photoBtn.className = "photo-btn" + (hasPhoto ? " has-photo" : "");
      photoBtn.textContent = hasPhoto ? "📷あり" : "📷撮影";
      photoBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openCameraFor(s);
      });
      vRow.appendChild(photoBtn);
    } else {
      const markBtn = document.createElement("button");
      markBtn.className = "mark-btn";
      markBtn.textContent = "違反ゴミあり";
      markBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (showResourceDetail) {
          openResourceViolationModal(s);
        } else {
          markViolation(s);
        }
      });
      vRow.appendChild(markBtn);
    }
    li.appendChild(vRow);

    if (HAS_SECONDARY) {
      const cbRow = document.createElement("div");
      cbRow.className = "cardboard-row";
      const cbBtn = document.createElement("button");
      cbBtn.className = "cardboard-btn" + (hasCardboard ? " on" : "");
      cbBtn.textContent = hasCardboard ? (SECONDARY_LABEL + "あり") : (SECONDARY_LABEL + "なし");
      cbBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleCardboard(s);
      });
      cbRow.appendChild(cbBtn);
      li.appendChild(cbRow);
    }

    if (editMode) {
      const editRow = document.createElement("div");
      editRow.className = "edit-row";
      editRow.appendChild(mkEditBtn("編集", "edit-btn", () => editStationAt(idx)));
      editRow.appendChild(mkEditBtn("削除", "delete-btn", () => deleteStationAt(idx)));
      li.appendChild(editRow);
    }

    list.appendChild(li);
  });

  if (editMode) {
    const resetLi = document.createElement("li");
    resetLi.style.textAlign = "center";
    const resetBtn2 = document.createElement("button");
    resetBtn2.className = "reset-stations-btn";
    resetBtn2.textContent = "編集を元に戻す";
    resetBtn2.addEventListener("click", resetStationsToDefault);
    resetLi.appendChild(resetBtn2);
    list.appendChild(resetLi);
  }

  document.getElementById("progress").textContent =
    doneCount + " / " + stations.length + " 完了　違反ゴミ " + violationStations + "箇所（計" + violationItems + "個）" +
    (HAS_SECONDARY ? "　" + SECONDARY_LABEL + " " + cardboardDoneCount + " / " + cardboardCount + "箇所 回収済み" : "");

  if (IS_CONTAINER_COURSE) {
    let totalEl = document.getElementById("containerTotal");
    if (!totalEl) {
      totalEl = document.createElement("div");
      totalEl.id = "containerTotal";
      totalEl.className = "container-total";
      document.getElementById("progress").insertAdjacentElement("afterend", totalEl);
    }
    totalEl.innerHTML =
      '<span class="container-total-label">コンテナ合計</span>' +
      '<span class="container-count brown">茶' + totalBrown + '</span>' +
      '<span class="container-count white">白' + totalWhite + '</span>' +
      '<span class="container-count green">緑' + totalGreen + '</span>';
  }
}

function onTap(s){
  if (HAS_SECONDARY && cardboardFilterOn) {
    onTapCardboardTime(s);
    return;
  }
  if (records[s.st]) {
    showConfirm('「' + s.target + '」の記録(' + records[s.st] + ')を取り消しますか？', () => {
      delete records[s.st];
      save();
      render(document.getElementById("filter").value);
    });
    return;
  }
  records[s.st] = fmtTime(new Date());
  save();
  playTapSound();
  render(document.getElementById("filter").value);
}

function onTapCardboardTime(s){
  if (cardboardTimes[s.st]) {
    showConfirm('「' + s.target + '」の' + SECONDARY_LABEL + '回収時刻(' + cardboardTimes[s.st] + ')を取り消しますか？', () => {
      delete cardboardTimes[s.st];
      saveCardboardTimes();
      render(document.getElementById("filter").value);
    });
    return;
  }
  cardboardTimes[s.st] = fmtTime(new Date());
  saveCardboardTimes();
  playTapSound();
  render(document.getElementById("filter").value);
}

function saveActiveViolations(){
  if (IS_RESOURCE_COURSE) {
    saveViolations();
  } else if (HAS_SECONDARY && cardboardFilterOn) {
    saveCardboardViolations();
  } else {
    saveViolations();
  }
}

function markViolation(s){
  activeViolations()[s.st] = { count: 1, time: fmtTime(new Date()) };
  saveActiveViolations();
  render(document.getElementById("filter").value);
}

function openResourceViolationModal(s){
  const existing = violations[s.st];
  const byItem = Object.assign({}, existing && existing.byItem);
  RESOURCE_VIOLATION_ITEMS.forEach(k => { if (!byItem[k]) byItem[k] = 0; });

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  const box = document.createElement("div");
  box.className = "modal-box violation-detail-box";
  const p = document.createElement("p");
  p.textContent = "「" + s.target + "」の違反の内容を選んでください";
  box.appendChild(p);

  const itemList = document.createElement("div");
  itemList.className = "violation-item-list";
  const totalP = document.createElement("p");
  totalP.className = "violation-total";

  function renderItems(){
    itemList.innerHTML = "";
    RESOURCE_VIOLATION_ITEMS.forEach(item => {
      const row = document.createElement("div");
      row.className = "violation-item-row";
      const label = document.createElement("span");
      label.className = "violation-item-label";
      label.textContent = item;
      row.appendChild(label);
      row.appendChild(mkStepperBtn("－", () => {
        byItem[item] = Math.max(0, byItem[item] - 1);
        renderItems();
      }));
      const countSpan = document.createElement("span");
      countSpan.className = "count-display";
      countSpan.textContent = byItem[item] + "個";
      row.appendChild(countSpan);
      row.appendChild(mkStepperBtn("＋", () => {
        byItem[item] = byItem[item] + 1;
        renderItems();
      }));
      itemList.appendChild(row);
    });
    totalP.textContent = "合計 " + sumByItem(byItem) + "個";
  }
  renderItems();
  box.appendChild(itemList);
  box.appendChild(totalP);

  const actions = document.createElement("div");
  actions.className = "modal-actions";
  const closeBtn = document.createElement("button");
  closeBtn.className = "modal-btn-ok";
  closeBtn.textContent = "閉じる";
  closeBtn.addEventListener("click", () => {
    const total = sumByItem(byItem);
    overlay.remove();
    if (total === 0) {
      delete violations[s.st];
    } else {
      violations[s.st] = {
        count: total,
        byItem: byItem,
        time: (existing && existing.time) || fmtTime(new Date())
      };
    }
    saveViolations();
    render(document.getElementById("filter").value);
  });
  actions.appendChild(closeBtn);
  box.appendChild(actions);

  overlay.appendChild(box);
  document.body.appendChild(overlay);
}

function changeViolationCount(s, delta){
  const v = activeViolations()[s.st];
  if (!v) return;
  const newCount = v.count + delta;
  if (newCount <= 0) {
    delete activeViolations()[s.st];
  } else {
    v.count = newCount;
  }
  saveActiveViolations();
  render(document.getElementById("filter").value);
}

function clearViolation(s){
  delete activeViolations()[s.st];
  saveActiveViolations();
  render(document.getElementById("filter").value);
}

document.getElementById("filter").addEventListener("input", e => render(e.target.value));

if (HAS_SECONDARY) {
  const h1ForWord = document.querySelector("header h1");
  if (h1ForWord && h1ForWord.textContent.includes(SECONDARY_LABEL)) {
    h1ForWord.innerHTML = h1ForWord.textContent.replace(SECONDARY_LABEL, '<span id="cbWord">' + SECONDARY_LABEL + '</span>');
  }

  const progressEl = document.getElementById("progress");
  const filterBtn = document.createElement("button");
  filterBtn.id = "cardboardFilterBtn";
  filterBtn.className = "cardboard-filter-btn";
  filterBtn.textContent = SECONDARY_ICON + " すべて表示中（押すと有のみ）";
  // ナビ(地図)に、「ありのみ表示」の状態を伝える（保存場所: gomi_cbf_<コース>_<日付> = "1" / "0"）
  const cbfKey = "gomi_cbf_" + COURSE_ID + "_" + todayDateStr();
  try { localStorage.setItem(cbfKey, "0"); } catch (e) {}
  filterBtn.addEventListener("click", () => {
    cardboardFilterOn = !cardboardFilterOn;
    try { localStorage.setItem(cbfKey, cardboardFilterOn ? "1" : "0"); } catch (e) {}
    filterBtn.textContent = cardboardFilterOn ? "✓ 有のみ表示中（押すと全部）" : (SECONDARY_ICON + " すべて表示中（押すと有のみ）");
    filterBtn.classList.toggle("on", cardboardFilterOn);
    const cbWord = document.getElementById("cbWord");
    if (cbWord) cbWord.classList.toggle("cardboard-mode", cardboardFilterOn);
    render(document.getElementById("filter").value);
  });
  progressEl.insertAdjacentElement("afterend", filterBtn);
}

const fabAdd = document.createElement("button");
fabAdd.className = "fab-add";
fabAdd.textContent = "＋";
fabAdd.setAttribute("aria-label", "ステーションを追加");
fabAdd.addEventListener("click", addStationFlow);
document.body.appendChild(fabAdd);

document.getElementById("editBtn").addEventListener("click", () => {
  editMode = !editMode;
  document.getElementById("editBtn").textContent = editMode ? "編集モードを終了" : "ステーションを編集";
  fabAdd.classList.toggle("show", editMode);
  document.getElementById("filter").value = "";
  render("");
});

function doReset(){
  records = {};
  violations = {};
  cardboard = {};
  cardboardTimes = {};
  cardboardViolations = {};
  save();
  saveViolations();
  saveCardboard();
  saveCardboardTimes();
  saveCardboardViolations();
  // 収集日報の入力内容(車両NO・搭乗者・重量など)は、送信後も残る作りになっているため、
  // 収集記録をリセットするときに、このコースの今日の分も一緒に消す。
  try { localStorage.removeItem("gomi_nippou_draft_" + COURSE_ID + "_" + todayDateStr()); } catch (e) {}
  // 「送信済み」フラグも一緒に消す(残したままだと、リセット後に送り忘れていても
  // スライド画面の✓送信済みマークがついたままになってしまうため)。
  try { localStorage.removeItem(savedKeyFor(todayDateStr())); } catch (e) {}
  render(document.getElementById("filter").value);
}

document.getElementById("resetBtn").addEventListener("click", () => {
  const hasData = Object.keys(records).length > 0 || Object.keys(violations).length > 0 ||
    Object.keys(cardboardTimes).length > 0 || Object.keys(cardboardViolations).length > 0;
  const message = (hasData && !isSavedToday())
    ? "本日のデータはまだ保存されていません。保存せずにリセットすると記録が失われます。本当にリセットしますか？"
    : "今日の記録（収集時刻・違反ゴミ・収集日報の入力内容）をすべてリセットしますか？";
  showConfirm(message, doReset);
});

function csvField(v){
  const s = String(v);
  if (/[",\r\n]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

function buildCsvFor(recordsObj, violationsObj, cardboardObj, cardboardTimesObj, cardboardViolationsObj, dateStr){
  const stationVehicles = getStationVehicles(dateStr);
  const fallbackVehicle = getVehicleFor(dateStr);
  const headers = ["番号", "ST番号", "地図番号", "目標物", "収集時刻", "違反ゴミ個数"];
  if (IS_RESOURCE_COURSE) headers.push("違反内訳");
  if (HAS_SECONDARY) headers.push(SECONDARY_LABEL + "あり", SECONDARY_LABEL + "回収時刻");
  if (HAS_SECONDARY && !IS_RESOURCE_COURSE) headers.push(SECONDARY_LABEL + "違反ゴミ個数");
  headers.push("車両番号");
  const rows = [headers];
  stations.forEach(s => {
    const v = violationsObj[s.st];
    const row = [
      String(s.no),
      s.st,
      s.map,
      s.target,
      recordsObj[s.st] || "",
      v ? String(v.count) : ""
    ];
    if (IS_RESOURCE_COURSE) row.push(v ? encodeByItem(v.byItem) : "");
    if (HAS_SECONDARY) {
      row.push((cardboardObj && cardboardObj[s.st]) ? "あり" : "");
      row.push((cardboardTimesObj && cardboardTimesObj[s.st]) || "");
      if (!IS_RESOURCE_COURSE) {
        const cv = cardboardViolationsObj && cardboardViolationsObj[s.st];
        row.push(cv ? String(cv.count) : "");
      }
    }
    const hasRecord = row.slice(4).some(v => v !== "");
    row.push(hasRecord ? (stationVehicles[s.st] || fallbackVehicle) : "");
    rows.push(row);
  });
  return "﻿" + rows.map(row => row.map(csvField).join(",")).join("\r\n");
}

function buildCsv(){
  return buildCsvFor(records, violations, cardboard, cardboardTimes, cardboardViolations, todayDateStr());
}

function downloadCsvFallback(csv, dateStr, reasonMessage){
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = COURSE_NAME + "_" + dateStr + ".csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  markSavedForDate(dateStr);
  showToast(reasonMessage + "保存先はOneDriveの「ゴミ収集データ／" + COURSE_NAME + "」フォルダを選んでください。");
}

async function uploadPhotosForDate(dateStr, server){
  let sts = [];
  try { sts = await listPhotoStationsForDate(dateStr); } catch (e) { return; }
  const base = (server.startsWith("http") ? server : "http://" + server).replace(/\/$/, "");
  for (const st of sts) {
    let blob = null;
    try { blob = await getPhoto(dateStr, st); } catch (e) {}
    if (!blob) continue;
    try {
      const url = base + "/api/collect-photo" +
        "?courseId=" + encodeURIComponent(COURSE_ID) +
        "&courseName=" + encodeURIComponent(COURSE_NAME) +
        "&date=" + encodeURIComponent(dateStr) +
        "&st=" + encodeURIComponent(st);
      await fetch(url, { method: "POST", body: blob });
    } catch (e) {}
  }
}

// トップ画面(index.html)の帯メッセージを、送信が成功した端末だけこっそり
// 取りに行ってlocalStorageに覚えておく(次回以降オフラインでも新しい内容を表示)。
// 失敗しても送信自体には影響させない(待たせない・エラーにしない)ためfire-and-forget。
function syncAppSettings(server){
  try {
    const base = (server.startsWith("http") ? server : "http://" + server).replace(/\/$/, "");
    fetch(base + "/api/app-settings", { cache: "no-store" })
      .then(res => res.json())
      .then(data => {
        if (data && data.tagline) {
          try { localStorage.setItem("gomi_app_tagline", data.tagline); } catch (e) {}
        }
      })
      .catch(() => {});
  } catch (e) {}
}

async function tryUploadToServer(csv, dateStr, server){
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    const url = (server.startsWith("http") ? server : "http://" + server).replace(/\/$/, "") + "/api/collect";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: COURSE_ID,
        courseName: COURSE_NAME,
        date: dateStr,
        csv: csv
      }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || "アップロードに失敗しました。");
    }
    await uploadPhotosForDate(dateStr, server);
    // 帯メッセージは「常務のPC(めいんPC)」だけを正としてそこから取りに行く。
    // 両方のPCに取りに行くと、片方が更新し忘れている時にどちらが表示されるか
    // 運次第になってしまうため。
    syncAppSettings(ADMIN_PRESETS[0].url);
    return true;
  } catch (e) {
    return false;
  }
}

async function uploadOrDownload(csv, dateStr, servers, onDone){
  const serverList = (Array.isArray(servers) ? servers : [servers]).filter(Boolean);
  if (serverList.length === 0) {
    downloadCsvFallback(csv, dateStr, "送信先が未設定のため、ファイルをダウンロードしました。");
    if (onDone) onDone(false);
    return;
  }
  const results = await Promise.all(serverList.map(server => tryUploadToServer(csv, dateStr, server)));
  const successCount = results.filter(Boolean).length;
  if (successCount === 0) {
    downloadCsvFallback(csv, dateStr, "事務所PCに繋がらなかったため、ファイルをダウンロードしました。");
    if (onDone) onDone(false);
    return;
  }
  markSavedForDate(dateStr);
  if (successCount === serverList.length) {
    showToast(dateStr + "分を事務所PC" + (serverList.length > 1 ? "（" + serverList.length + "台）" : "") + "にアップロードしました！");
  } else {
    showToast(dateStr + "分を送信しました（" + (serverList.length - successCount) + "台には接続できませんでした）");
  }
  if (onDone) onDone(true);
}

document.getElementById("saveBtn").textContent = SAVE_BTN_LABEL;

document.getElementById("saveBtn").addEventListener("click", () => {
  if (stations.length === 0) {
    showToast("このコースはまだ準備中です。");
    return;
  }
  openDestinationPicker(async (server) => {
    const btn = document.getElementById("saveBtn");
    btn.disabled = true;
    btn.textContent = "アップロード中...";
    await uploadOrDownload(buildCsv(), todayDateStr(), server);
    btn.disabled = false;
    btn.textContent = SAVE_BTN_LABEL;
  });
});

function findUnsentPastDates(){
  const found = [];
  for (let i = 1; i <= 14; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = dateStrFor(d);
    if (isSavedForDate(dateStr)) continue;
    let recs = {};
    try { recs = JSON.parse(localStorage.getItem(keyFor(dateStr)) || "{}"); } catch (e) {}
    if (Object.keys(recs).length > 0) found.push(dateStr);
  }
  return found;
}

function checkUnsentPastData(){
  const dates = findUnsentPastDates();
  if (dates.length === 0) return;
  const header = document.querySelector("header");
  if (!header) return;
  const banner = document.createElement("div");
  banner.className = "past-data-banner";
  banner.textContent =
    dates.length + "日分（" + dates.join("、") + "）の未送信データがあります。";
  const btn = document.createElement("button");
  btn.className = "past-data-btn";
  btn.textContent = "送信する";
  btn.addEventListener("click", () => {
    openDestinationPicker(async (server) => {
      btn.disabled = true;
      btn.textContent = "送信中...";
      for (const dateStr of dates) {
        const recs = JSON.parse(localStorage.getItem(keyFor(dateStr)) || "{}");
        const viols = JSON.parse(localStorage.getItem(violationKeyFor(dateStr)) || "{}");
        const cbs = JSON.parse(localStorage.getItem(cardboardKeyFor(dateStr)) || "{}");
        const cbTimes = JSON.parse(localStorage.getItem(cardboardTimeKeyFor(dateStr)) || "{}");
        const cbViols = JSON.parse(localStorage.getItem(cardboardViolationKeyFor(dateStr)) || "{}");
        await uploadOrDownload(buildCsvFor(recs, viols, cbs, cbTimes, cbViols, dateStr), dateStr, server);
      }
      banner.remove();
    });
  });
  banner.appendChild(btn);
  header.insertBefore(banner, header.firstChild);
}
checkUnsentPastData();

render("");

// Handoff from the nippou report page: it already sent itself and picked a
// destination, so this just reuses that same destination for the
// collection data instead of asking again.
(function(){
  const params = new URLSearchParams(location.search);
  if (params.get("autosend") !== "1") return;
  let servers = null;
  try {
    const raw = sessionStorage.getItem("gomi_autosend_servers");
    if (raw) servers = JSON.parse(raw);
  } catch (e) {}
  try { sessionStorage.removeItem("gomi_autosend_servers"); } catch (e) {}
  try { history.replaceState(null, "", location.pathname); } catch (e) {}
  if (!servers || stations.length === 0) return;
  showToast("収集日報に続けて、収集データも送信しています...");
  uploadOrDownload(buildCsv(), todayDateStr(), servers, (ok) => {
    if (ok) {
      showToast("収集データも送信しました！トップ画面に戻ります...");
      setTimeout(() => { navigateTop("../../"); }, 1500);
    }
  });
})();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

function stationVehicleKey(dateStr){ return "gomi_sveh_" + COURSE_ID + "_" + dateStr; }

function getStationVehicles(dateStr){
  try { return JSON.parse(localStorage.getItem(stationVehicleKey(dateStr)) || "{}"); } catch (e) { return {}; }
}

function syncStationVehicles(){
  const today = todayDateStr();
  const current = getVehicleFor(today);
  const map = getStationVehicles(today);
  let changed = false;
  stations.forEach(s => {
    const hasRecord = !!(records[s.st] || violations[s.st] || cardboard[s.st] || cardboardTimes[s.st] || cardboardViolations[s.st]);
    if (hasRecord && !map[s.st] && current) { map[s.st] = current; changed = true; }
    if (!hasRecord && map[s.st]) { delete map[s.st]; changed = true; }
  });
  if (changed) {
    try { localStorage.setItem(stationVehicleKey(today), JSON.stringify(map)); } catch (e) {}
  }
}
function vehicleKeyFor(dateStr){ return "gomi_veh_" + COURSE_ID + "_" + dateStr; }

function getVehicleFor(dateStr){
  try { return localStorage.getItem(vehicleKeyFor(dateStr)) || ""; } catch (e) { return ""; }
}

function refreshDateVersion(){
  const vehicle = getVehicleFor(todayDateStr());
  const now = new Date();
  const w = ["日","月","火","水","木","金","土"][now.getDay()];
  document.getElementById("dateVersion").textContent =
    (now.getMonth() + 1) + "/" + now.getDate() + "(" + w + ")　" + APP_VERSION;
  let btn = document.getElementById("vehicleBtn");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "vehicleBtn";
    btn.className = "vehicle-change-btn";
    btn.addEventListener("click", () => showVehicleModal(true));
    document.querySelector("#hdrTop .hdr-right").prepend(btn);
  }
  btn.textContent = vehicle ? "車両 " + vehicle : "車両を入力";
}

function showVehicleModal(fromHeader){
  const today = todayDateStr();
  let initial = getVehicleFor(today);
  if (!initial) { try { initial = localStorage.getItem("gomi_last_vehicle") || ""; } catch (e) {} }

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  const box = document.createElement("div");
  box.className = "modal-box";
  const title = document.createElement("p");
  title.textContent = "車両番号を入力してください（数字4桁まで）";
  const input = document.createElement("input");
  input.type = "text";
  input.inputMode = "numeric";
  input.pattern = "[0-9]*";
  input.maxLength = 4;
  input.value = initial;
  input.className = "vehicle-input";
  const actions = document.createElement("div");
  actions.className = "modal-actions";
  const cancelBtn = document.createElement("button");
  cancelBtn.className = "modal-btn-cancel";
  cancelBtn.textContent = "キャンセル";
  cancelBtn.addEventListener("click", () => {
    if (fromHeader) overlay.remove();
    else navigateTop("../../");
  });
  const okBtn = document.createElement("button");
  okBtn.className = "modal-btn-ok";
  okBtn.textContent = "決定";
  okBtn.addEventListener("click", () => {
    const v = input.value.trim();
    if (!/^\d{1,4}$/.test(v)) {
      showToast("車両番号は数字1〜4桁で入力してください。");
      return;
    }
    const padded = v.padStart(4, "0");
    try {
      localStorage.setItem(vehicleKeyFor(today), padded);
      localStorage.setItem("gomi_last_vehicle", padded);
    } catch (e) {}
    refreshDateVersion();
    overlay.remove();
  });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") okBtn.click(); });
  actions.appendChild(cancelBtn);
  actions.appendChild(okBtn);
  box.appendChild(title);
  box.appendChild(input);
  box.appendChild(actions);
  overlay.appendChild(box);
  document.body.appendChild(overlay);
  input.focus();
}

refreshDateVersion();
if (stations.length > 0 && !getVehicleFor(todayDateStr())) showVehicleModal();
// ナビ（地図アプリ）など、ほかの画面で記録が変わったら、この画面にも、すぐ反映する（サンプル）
(function () {
  function reloadRecords() {
    var r, rv; try { r = JSON.parse(localStorage.getItem(todayKey()) || "{}"); rv = JSON.parse(localStorage.getItem(todayViolationKey()) || "{}"); } catch (e) { return; }
    var cb = cardboard, ct = cardboardTimes, cbChanged = false;
    if (typeof HAS_SECONDARY !== "undefined" && HAS_SECONDARY) {
      try { cb = JSON.parse(localStorage.getItem(cardboardKeyFor(todayDateStr())) || "{}"); ct = JSON.parse(localStorage.getItem(cardboardTimeKeyFor(todayDateStr())) || "{}"); } catch (e) { return; }
      cbChanged = JSON.stringify(cb) !== JSON.stringify(cardboard) || JSON.stringify(ct) !== JSON.stringify(cardboardTimes);
      try { var fl = localStorage.getItem("gomi_cbf_" + COURSE_ID + "_" + todayDateStr()), fb = document.getElementById("cardboardFilterBtn"); if (fb && fl !== null && (fl === "1") !== cardboardFilterOn) fb.click(); } catch (e) {}
    }
    if (!cbChanged && JSON.stringify(r) === JSON.stringify(records) && JSON.stringify(rv) === JSON.stringify(violations)) return;
    records = r; violations = rv; cardboard = cb; cardboardTimes = ct;
    try { syncStationVehicles(); } catch (e) {}
    render(document.getElementById("filter").value);
  }
  window.addEventListener("storage", function (e) { if (e.key && (e.key === todayKey() || e.key === todayViolationKey() || e.key.indexOf("gomi_cb_") === 0 || e.key.indexOf("gomi_ct_") === 0 || e.key.indexOf("gomi_cbf_") === 0)) reloadRecords(); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) reloadRecords(); });
  window.addEventListener("focus", reloadRecords);
})();

// 管理者だけに、「ナビで開く」ボタンを出す（トップで、バージョンを7回タップして、管理者コードを入れた端末だけ）
(function () {
  var NAVI_COURSES = ["ao-getsumoku","ao-kakin","ao-pet1","ao-pet2","kiiro-getsumoku","kiiro-kakin","kiiro-pet1","kiiro-pet2","kuro-getsumoku","kuro-kakin","kuro-pet1","kuro-pet2","midori-getsumoku","midori-kakin","midori-pet1","midori-pet2","murasaki-getsumoku","murasaki-kakin","murasaki-pet1","murasaki-pet2","pink-getsumoku","pink-kakin","pink-pet1","pink-pet2","youpura_ao-nishi","youpura_kiiro-higashi","youpura_kiiro-kanada","youpura_kiiro-nishi","youpura_kiiro-sakuyama","youpura_murasaki-higashi","youpura_murasaki-kanada","youpura_murasaki-nishi","youpura_murasaki-sakuyama"];
  function isAdmin() {   // 裏モードは、その日だけ有効（次の日には、自動で解除）
    try {
      var v = localStorage.getItem("gomi_admin_nav"); if (!v) return false;
      var d = new Date(), t = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
      if (v === "1") { localStorage.setItem("gomi_admin_nav", t); return true; }
      if (v === t) return true;
      localStorage.removeItem("gomi_admin_nav"); return false;
    } catch (e) { return false; }
  }
  function apply() {
    var btn = document.getElementById("naviBtn");
    var show = isAdmin() && NAVI_COURSES.indexOf(COURSE_ID) >= 0;
    if (!show) { if (btn) btn.remove(); return; }
    if (btn) return;
    var right = document.querySelector("#hdrTop .hdr-right"); if (!right) return;
    btn = document.createElement("button");
    btn.id = "naviBtn"; btn.className = "vehicle-change-btn"; btn.textContent = "🗺 ナビで開く";
    btn.addEventListener("click", function () { location.href = "/gomi-map/course.html?c=" + encodeURIComponent(COURSE_ID); });
    right.prepend(btn);
  }
  apply();
  window.addEventListener("storage", function (e) { if (e.key === "gomi_admin_nav") apply(); });
})();

// 収集記録をリセットしたとき、裏モード（じゅもんで開いた設定）と、ナビの今日の分も、一緒にリセットする
(function () {
  var _r = doReset;
  doReset = function () {
    _r();
    try {
      localStorage.removeItem("gomi_admin_nav");
      var ymd = todayDateStr();
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf("gomi-map:") === 0 && k.slice(-ymd.length) === ymd) localStorage.removeItem(k); });
      var b = document.getElementById("naviBtn"); if (b) b.remove();
    } catch (e) {}
  };
})();

// 全画面ボタン(fullscreen.js)を読み込む
(function(){ var me = document.currentScript; if (!me || !me.src) return; var s = document.createElement("script"); s.src = me.src.replace(/app\.js.*$/, "fullscreen.js?v=3"); document.body.appendChild(s); var s2 = document.createElement("script"); s2.src = me.src.replace(/app\.js.*$/, "topbar.js?v=2"); document.body.appendChild(s2); var s3 = document.createElement("script"); s3.src = me.src.replace(/app\.js.*$/, "ura.js?v=1"); document.body.appendChild(s3); })();
