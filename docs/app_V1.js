const byId = id => document.getElementById(id);
const active = {page: "catalog", group: "all", selected: "sot-0", key: "A"};
const search = byId("search");
const detail = byId("detail");
const list = byId("setting-list");
const select = byId("setting-select");
const groupButtons = byId("groups");
const clear = byId("clear-search");

function searchText(value) {
  return value.normalize("NFKC").toLowerCase().replace(/[\s\p{P}]/gu, "");
}

const searchable = settings.map(setting => ({
  setting,
  text: searchText([
    ...groups.find(([id]) => id === setting.group).slice(1), setting.label, setting.englishType,
    setting.number ? String(setting.number) : "", setting.name, setting.en, setting.use, setting.aliases,
    ...setting.params.flatMap(p => [p.name, p.en])
  ].join(" "))
}));

function matchSettings(query, group) {
  const tokens = query.trim().split(/\s+/).map(searchText).filter(Boolean);
  return searchable.filter(({setting, text}) =>
    (group === "all" || setting.group === group) && tokens.every(token => text.includes(token)))
    .map(({setting}) => setting);
}

function makeButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function escapeHtml(value) {
  const holder = document.createElement("span");
  holder.textContent = value;
  return holder.innerHTML;
}

function parameterRow(param, open = false) {
  const row = document.createElement("details");
  row.className = "param";
  row.open = open;
  row.dataset.key = param.key;
  row.innerHTML = `
    <summary>${param.key ? `<span class="param-letter">${escapeHtml(param.key)}</span>` : ""}
      <span class="param-name">${escapeHtml(param.name)} ${param.unit ? `<span class="param-unit">(${escapeHtml(param.unit)})</span>` : ""}</span>
    </summary>
    <div class="param-body">
      <p class="english">${escapeHtml(param.en)}</p>
      <p><strong>欄位意義</strong>${escapeHtml(param.meaning)}</p>
      <p><strong>調整方向</strong>${escapeHtml(param.adjust)}</p>
      ${param.example ? `<p><strong>截圖範例值</strong>${escapeHtml(param.example + (param.unit ? " " + param.unit : ""))}</p>` : ""}
    </div>`;
  return row;
}

function titleFor(setting) {
  return setting.number ? setting.number + " " + setting.name : setting.name;
}

function findInFields(item, query) {
  const text = searchText(query);
  if (!text) return undefined;
  return item.params.find(p => [p.name, p.en].some(name => searchText(name).includes(text)));
}

function renderDetail(item) {
  if (!item) {
    detail.innerHTML = "<h2>沒有符合的設定</h2><p>試試縮短關鍵字，或切回「全部」校正組。</p>";
    return;
  }
  const example = item.type === "sot" && item.number === 0;
  const found = findInFields(item, search.value);
  if (example && found?.key) active.key = found.key;
  const group = groups.find(([id]) => id === item.group)[1];
  detail.innerHTML = `
    <p class="crumb">${escapeHtml(group)}　/　${escapeHtml(item.label)}</p>
    <h2 tabindex="-1" id="setting-title">${escapeHtml(item.label)}　${escapeHtml(titleFor(item))}</h2>
    <p class="english">${escapeHtml(item.englishType)} / ${escapeHtml(item.en)}</p>
    <p class="use"><strong>適用零件</strong>${escapeHtml(item.use)}</p>
    ${example ? '<h3 class="param-title">A–K 參數對照</h3><div class="param-keys"></div>' : ""}
    <figure class="package-figure">
      <canvas width="960" height="520" role="img" aria-label="${escapeHtml(item.label)}辨識示意圖" aria-describedby="diagram-caption"></canvas>
      <figcaption id="diagram-caption">${escapeHtml(captions[item.diagram])} 圖例未依比例繪製。</figcaption>
    </figure>
    ${item.note ? `<p class="notice">${escapeHtml(item.note)}</p>` : ""}
    <h3 class="param-title">${item.number ? "演算法主要參數" : "主要形狀參數"}</h3>

    <div class="param-list"></div>
    ${item.number && standard.some(other => other.type === item.type) ? `<p class="reference"><a href="#${item.type}-0">查看同一類型的標準形狀參數</a></p>` : ""}
    <p class="reference">${escapeHtml(item.source)}</p>`;
  const canvas = detail.querySelector("canvas");
  const rows = item.params.map((p, index) => parameterRow(p, found ? found === p : index === 0));
  detail.querySelector(".param-list").replaceChildren(...rows);
  drawPackage(canvas, item.diagram, found?.key || (example ? active.key : ""));
  if (!example) return;
  const keys = detail.querySelector(".param-keys");
  const markers = item.params.map(p => {
    const btn = makeButton(p.key, "param-key", () => selectParameter(p.key));
    btn.setAttribute("aria-label", p.key + " " + p.name);
    btn.dataset.key = p.key;
    return btn;
  });
  keys.replaceChildren(...markers);

  function selectParameter(key) {
    active.key = key;
    markers.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.key === key)));
    rows.forEach(row => { row.open = row.dataset.key === key; });
    drawPackage(canvas, item.diagram, key);
    canvas.setAttribute("aria-label", "微型Tr/SOT 辨識示意圖，標示 " + key + " " + item.params.find(p => p.key === key).name);
  }
  rows.forEach(row => row.querySelector("summary").addEventListener("click", event => {
    event.preventDefault();
    selectParameter(row.dataset.key);
  }));
  selectParameter(active.key);
}

function chooseSetting(id, focus = false) {
  if (active.selected !== id) active.key = "A";
  active.selected = id;
  history.replaceState(null, "", "#" + id);
  renderCatalog();
  if (focus) detail.querySelector("h2")?.focus();
}

function renderCatalog() {
  const query = search.value;
  const matches = matchSettings(query, active.group);
  let current = matches.find(s => s.id === active.selected);
  if (!current) {
    current = matches[0];
    active.selected = current?.id || active.selected;
    active.key = "A";
  }
  clear.hidden = !query;
  byId("catalog-page").classList.toggle("searching", Boolean(query.trim()));
  byId("result-count").textContent = matches.length + " 種設定";
  groupButtons.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.group === active.group)));

  const listing = matches.map(item => {
    const button = makeButton(item.label, "setting-button", () => chooseSetting(item.id, true));
    const meta = document.createElement("small");
    meta.textContent = titleFor(item);
    button.append(meta);
    if (item === current) button.setAttribute("aria-current", "true");
    return button;
  });
  list.replaceChildren(...listing);
  select.replaceChildren(...matches.map(item => new Option(item.label + " ／ " + titleFor(item), item.id)));
  if (current) select.value = current.id;
  select.disabled = !current;
  renderDetail(current);
}

const common = [
  field("特殊照明設定 主", "Light Main", "主光源影響元件外框和金屬區的明暗差。", "先保持其他光源不變，再比較有無主光的外框完整度。"),
  field("特殊照明設定 同軸", "Light Coax", "沿接近相機光軸的方向照明，平面金屬可能反射較強。", "平坦端子太暗時比較同軸光。端子亮成一片時下調或換光源。"),
  field("特殊照明設定 側面", "Light Side", "從側方照亮端子、焊球或邊緣。", "焊球與基板亮度接近時測試側光，以相機實際擷取區域判定。"),
  field("元件照明級別", "Lighting Level", "調整辨識影像的照明強度。", "太暗漏邊時適度提高，發白或出現光暈時降低。光源每次調一項。"),
  field("元件界限值", "Comp. Threshold", "部分模式用來將灰階影像分成辨識區與背景。", "在取亮區的模式，提高界限會讓白區縮小，降低會讓白區擴大。BGA 等類型可能使用不同二值化欄位。"),
  field("元件識別亮度", "Comp. Intensity", "機台用亮度條件判斷是否辨識到有效零件。", "比較正常品、暗件與吸嘴圖像，調到能分開的界限，再以不同批次重測。"),
  field("公差", "Comp. Tolerance", "允許辨識結果與已定義尺寸之間的差距。", "先量尺寸並排除光暈。增加會放寬，減小會加嚴。以錯料樣品確認仍可判退。"),
  field("引腳檢查範圍", "Search Area", "限制引腳搜尋與擷取的範圍。", "實際端子被裁切時依機台影像擴大。若納進背景反光，縮回到可涵蓋正常品的位置。", "mm"),
  field("形狀基準角度", "Datum Angle", "定義元件形狀資料的參考角度。", "先確認送料方向、辨識影像與元件規格圖，再修正角度並驗證首件。", "°"),
  binary, binaryAdjust,
  field("辨識相機", "Alignment Camera", "依機台組態選擇擷取零件辨識影像的相機。", "遇到零件截切、解析度不足或需透過不同光源辨識時，先核對硬體與機台的相機選項。"),
  field("辨識面補償", "Recognition Surface Offset", "修正實際參與辨識的表面與設定基準面的高度差。", "量測辨識面高度，按機台座標正負定義做少量調整，再比較影像清晰度。")
];

const problems = [
  ["未發現元件（11415）", "先確認吸取成功且相機拍到整顆元件。其次確認光源、二值化、搜尋區域以及辨識類型。"],
  ["元件尺寸錯誤（11417）", "比對實測外形、引腳跨度及相機基準方向。若輪廓被光暈放大，先調照明再檢查公差。", "#sot-0"],
  ["引腳漏辨或多辨", "檢查線先對準腳尖到腳根之間的穩定亮帶，確認檢測帶沒有移到本體或背景。", "#sot-0"],
  ["R 角度偏移", "比對影像主軸與端子角度。標記型有兩個亮區時，可比較 2 對象與端子角度的結果。", "#mark-8"],
  ["無法區分 0°／180°", "確認相機能看到方向標記，再核對檢查圓的位置、明暗及可辨識角度。", "#mark-6"],
  ["翻面仍通過", "以正反面各數顆建立亮度分布，確認取樣框只包含有識別力的特徵。", "#sot-4"],
  ["省略球位或多球沒有判退", "核對設計球位及檢查能力。白色基板且要逐球驗證時，對照完整球位演算法。", "#bga-4"]
];

function renderCommon() {
  const panel = byId("common-page");
  panel.innerHTML = `
    <h2>共通視覺參數</h2>
    <p>先確認零件尺寸和吸取姿態，再用相機影像調光、二值化並試辨識。</p>
    <div class="param-list"></div>
    <h3 class="param-title">二值化示意</h3>
    <p>滑動界限值，觀察同一張灰階圖在取亮區時如何改變。</p>
    <div class="demo-figure">
      <figure style="margin:0"><canvas width="200" height="110" role="img" aria-label="灰階圖，左右端子比中央亮"></canvas><figcaption>灰階影像</figcaption></figure>
      <figure style="margin:0"><canvas width="200" height="110" role="img" aria-label="二值影像，亮於界限的區域為白色"></canvas><figcaption>二值化影像</figcaption></figure>
    </div>
    <label for="threshold">模擬界限值</label>
    <div class="range"><input id="threshold" type="range" min="0" max="255" value="147"><output for="threshold" id="threshold-value"></output></div>
    <p class="reference">數值用於教學模擬。機台實際設定依相機、光源及所選演算法。</p>`;
  panel.querySelector(".param-list").replaceChildren(...common.map(param => parameterRow(param)));
  const [gray, binaryCanvas] = Array.from(panel.querySelectorAll("canvas"), canvas => canvas.getContext("2d"));
  const pixels = gray.createImageData(200, 110);
  for (let y = 0; y < 110; y++) {
    for (let x = 0; x < 200; x++) {
      const body = x > 27 && x < 173 && y > 29 && y < 81;
      const intensity = body ? (x < 62 || x > 137 ? 218 : 100) : 30;
      const index = (y * 200 + x) * 4;
      const value = intensity + (x * 11 + y * 7) % 34 - 17;
      pixels.data.set([value, value, value, 255], index);
    }
  }
  gray.putImageData(pixels, 0, 0);
  const threshold = byId("threshold");
  const mask = binaryCanvas.createImageData(200, 110);
  function update() {
    const value = Number(threshold.value);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const bit = pixels.data[i] >= value ? 255 : 0;
      mask.data.set([bit, bit, bit, 255], i);
    }
    binaryCanvas.putImageData(mask, 0, 0);
    byId("threshold-value").value = threshold.value;
  }
  threshold.addEventListener("input", update);
  update();
}

function renderTrouble() {
  byId("trouble-page").innerHTML = `
    <h2>辨識排查</h2>
    <p>修改前備份原元件資料。每次調整一個欄位，記錄原值與試辨識結果。</p>
    <ul class="trouble-list">${problems.map(([title, action, link]) => `
      <li><strong>${escapeHtml(title)}</strong>${escapeHtml(action)}
        ${link ? `<div><a href="${link}">開啟對應設定</a></div>` : ""}</li>`).join("")}</ul>
    <p class="notice">量產前用合格件及適當的異常樣品連續試辨識，確認 X／Y、R、極性、翻面判定與首件貼裝位置。</p>
    <p class="reference">錯誤碼名稱對照 VgErrMes 語言資源。若機台縮寫或截去前綴，請以完整代碼和訊息核對。</p>`;
}

function setPage(page) {
  active.page = page;
  for (const button of document.querySelectorAll("[data-page]")) {
    const on = button.dataset.page === page;
    if (on) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
    byId(button.dataset.page + "-page").hidden = !on;
  }
}

function route() {
  const fragment = location.hash.slice(1);
  const item = settings.find(setting => setting.id === fragment);
  if (item) {
    active.selected = item.id;
    active.key = "A";
    active.group = "all";
    search.value = "";
    setPage("catalog");
    renderCatalog();
    return true;
  }
  if (fragment === "common" || fragment === "trouble") {
    setPage(fragment);
    return true;
  }
  return false;
}

groupButtons.replaceChildren(...groups.map(([id, label]) => {
  const button = makeButton(label, "", () => {
    active.group = id;
    renderCatalog();
  });
  button.dataset.group = id;
  return button;
}));
search.addEventListener("input", event => {
  if (!event.isComposing) renderCatalog();
});
search.addEventListener("compositionend", renderCatalog);
clear.addEventListener("click", () => {
  search.value = "";
  renderCatalog();
  search.focus();
});
select.addEventListener("change", () => chooseSetting(select.value));
for (const button of document.querySelectorAll("[data-page]")) {
  button.addEventListener("click", () => {
    setPage(button.dataset.page);
    const hash = active.page === "catalog" ? active.selected : active.page;
    history.replaceState(null, "", "#" + hash);
  });
}
window.addEventListener("hashchange", () => {
  if (route()) window.scrollTo(0, 0);
});
renderCommon();
renderTrouble();
renderCatalog();
route();
