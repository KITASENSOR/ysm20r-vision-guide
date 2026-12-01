const byId = id => document.getElementById(id);
const narrow = window.matchMedia("(max-width: 720px)");
const active = {page:"catalog", setting:"sot-0", group:"all"};
const search = byId("search");
const list = byId("setting-list");
const catalogPage = byId("catalog-page");
const result = byId("detail");
const filters = byId("groups");

function searchText(value) {
  return value.normalize("NFKC").toLowerCase().replace(/[\s\p{P}]/gu, "");
}

function tokens(text) {
  return text.trim().split(/\s+/).map(searchText).filter(Boolean);
}

function groupName(group) {
  return groups.find(([id]) => id === group)[1];
}

function algorithmName(item) {
  return (item.number ? item.number + " " : "") + item.name;
}

function settingTitle(item) {
  return item.label + "　" + algorithmName(item);
}

const settingIndex = settings.map(item => {
  const {shape, algorithm} = layoutFor(item);
  const query = [
    settingTitle(item), groupName(item.group), item.use, item.aliases,
    ...(item.group === "ball" ? ["焊球元件"] : []),
    ...[...shape, ...algorithm].flatMap(param => [param.name, param.alias || ""])
  ];
  return {item, query:searchText(query.join(" "))};
});

function matchedSettings() {
  const terms = tokens(search.value);
  return settingIndex.filter(({item, query}) =>
    (active.group === "all" || item.group === active.group) &&
    terms.every(term => query.includes(term))).map(({item}) => item);
}

function html(value) {
  const holder = document.createElement("span");
  holder.textContent = value;
  return holder.innerHTML.replaceAll('"', "&quot;");
}

function note(text) {
  return text ? `<p class="notice">${html(text)}</p>` : "";
}

function heading(param) {
  return html(param.name) + (param.unit ? ` <span class="param-unit">（${html(param.unit)}）</span>` : "");
}

function makeButton(label, className, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
}

function parameterMarkup(param) {
  const condition = param.conditionalGroup ? "機台 " + param.conditionalSide + " 側啟用第 " + param.conditionalGroup + " 組時使用。" : "";
  const caption = condition || (param.applies ? "適用條件　" + param.applies : "橘色標示取樣、量測或調整的位置。");
  return `
    ${yfactPhoto(param.yfactImage, param.name + "原廠圖解", "YFacT 內建說明圖")}
    ${!param.yfactImage && param.yfactScreen ? yfactPhoto(param.yfactScreen, "手冊中的頁籤畫面", "頁籤畫面。點圖可放大。", "screen-photo") : ""}
    ${!param.yfactImage && !param.yfactScreen ? `<figure class="figure">
      <canvas width="${drawingWidth * 2}" height="${drawingHeight * 2}" role="img" aria-label="${html(param.name)}的圖解"></canvas>
      <figcaption>${html(caption)}</figcaption>
    </figure>` : ""}
    <div class="param-text">
      <div><h3>欄位意義</h3><p>${html(param.meaning)}</p></div>
      <div><h3>調整方向</h3><p>${html(param.adjust)}</p></div>
      ${param.example ? `<p><strong>截圖範例值</strong>${html(param.example + (param.unit ? " " + param.unit : ""))}</p>` : ""}
    </div>
    ${note(param.caution)}
    ${param.source ? `<p class="reference">${html(param.source)}${param.yfactScreen ? "" : "、專案語言包"}</p>` : param.caution ? '<p class="reference">專案語言包</p>' : ""}`;
}

function parameterRow(param, open = false, diagram = "") {
  const row = document.createElement("details");
  row.className = "param";
  row.dataset.key = param.key || "";
  row.dataset.fieldId = param.id || "";
  row.innerHTML = `
    <summary>${param.key ? `<span class="param-letter">${html(param.key)}</span>` : ""}<span>${heading(param)}</span></summary>
    <div class="param-card"></div>`;
  const card = row.querySelector(".param-card");
  const draw = () => {
    if (!row.open || card.hasChildNodes()) return;
    card.innerHTML = parameterMarkup(param);
    const canvas = card.querySelector("canvas");
    if (!canvas) return;
    if (param.key && diagram === "sot") {
      canvas.width = 960;
      canvas.height = 520;
      drawPackage(canvas, diagram, param.key);
    } else {
      drawField(canvas, fieldArt(param));
    }
  };
  row.addEventListener("toggle", draw);
  row.open = open;
  draw();
  return row;
}

function preferredField(layout, identifier) {
  const params = [...layout.shape, ...layout.algorithm];
  if (identifier) return params.find(param => param.id === identifier);
  const terms = tokens(search.value);
  return terms.length ? params.find(param => {
    const text = searchText(param.name + " " + (param.alias || ""));
    return terms.every(term => text.includes(term));
  }) : undefined;
}

function renderSetting(item, fieldId = "", missingField = false) {
  const layout = layoutFor(item);
  const selected = preferredField(layout, fieldId);
  const hasAlgorithm = Boolean(layout.algorithm.length);
  result.hidden = false;
  result.innerHTML = `
    <div class="result-tools">
      <h2 tabindex="-1">${html(settingTitle(item))}</h2>
      <button type="button" class="return-button" data-return>回清單</button>
    </div>
    <dl class="machine-fields">
      <div><dt>校正組</dt><dd>${html(groupName(item.group))}</dd></div>
      <div><dt>校正類型</dt><dd>${html(item.label)}</dd></div>
      <div><dt>演算法</dt><dd>${html(algorithmName(item))}</dd></div>
    </dl>
    <details class="package-panel"${narrow.matches ? "" : " open"}>
      <summary>適用零件與封裝圖</summary>
      <p class="use">${html(item.use)}</p>
      ${item.id === "sot-0" ? yfactPhoto("screen_sot_standard_V5.png", "微型 Tr／SOT 標準 A 至 K 欄位", "使用者提供的 YSM20R 畫面。點圖可放大。", "screen-photo") : ""}
      ${yfactPhoto(yfactSettingIllustration(item), item.label + "辨識圖", "YFacT 內建說明圖")}
      <figure class="figure">
        <canvas class="package-image" width="960" height="520" role="img" aria-label="${html(item.label)}辨識示意圖"></canvas>
        <figcaption>${html(captions[item.diagram])}</figcaption>
      </figure>
    </details>
    <div class="guide-links"><a href="#algorithms">${html(yfactResources.ABU62)}</a></div>
    <section id="setting-parameters" aria-label="詳細參數">
      <h3 class="param-title" tabindex="-1">詳細參數</h3>
      <p class="reference order-source">${html(layout.order)}</p>
      ${missingField ? note("舊連結指向的欄位目前沒有可核對的設定組合。以下是目前選定設定的欄位。") : ""}
      ${hasAlgorithm ? '<h4 class="field-section-title">形狀欄位</h4>' : ""}
      <div class="param-list" data-parameter-section="shape"></div>
      ${hasAlgorithm ? '<h4 class="field-section-title">演算法欄位</h4><div class="param-list" data-parameter-section="algorithm"></div>' : ""}
    </section>
    ${note(item.note)}
    <p class="reference">${html([layout.shapeSource, item.source].filter((source, i, sources) => source && sources.indexOf(source) === i).join("、"))}</p>`;

  result.querySelector("[data-return]").addEventListener("click", () => {
    catalogPage.classList.remove("show-result");
    list.querySelector("[aria-current]")?.focus({preventScroll:true});
    byId("search").closest(".picker").scrollIntoView({block:"start"});
  });

  const allRows = [];
  for (const section of ["shape", "algorithm"]) {
    const region = result.querySelector('[data-parameter-section="' + section + '"]');
    if (!region) continue;
    const rows = layout[section].map(param => {
      const suppliedImage = yfactSettingIllustration(item,param);
      const row = parameterRow({...param, yfactImage:suppliedImage}, param === selected, item.diagram);
      allRows.push(row);
      return row;
    });
    region.replaceChildren(...rows);
  }

  const packagePanel = result.querySelector(".package-panel");
  const canvas = packagePanel.querySelector("canvas");
  const drawPackageView = () => {
    if (packagePanel.open) drawPackage(canvas,item.diagram,allRows.find(row => row.open && row.dataset.key)?.dataset.key || "");
  };
  packagePanel.addEventListener("toggle",drawPackageView);
  allRows.filter(row => row.dataset.key).forEach(row => row.addEventListener("toggle",drawPackageView));
  drawPackageView();
}

function switchSetting(item) {
  active.setting = item.id;
  for (const button of list.querySelectorAll("button")) {
    if (button.dataset.id === item.id) button.setAttribute("aria-current","true");
    else button.removeAttribute("aria-current");
  }
  renderSetting(item);
  catalogPage.classList.add("show-result");
  updateHash();
  result.querySelector("h2").focus({preventScroll:true});
  if (narrow.matches) result.scrollIntoView({block:"start"});
}

function renderCatalog(fieldId = "", missingField = false) {
  const items = matchedSettings();
  const selected = items.find(item => item.id === active.setting) || items[0];
  byId("clear-search").hidden = !search.value;
  byId("result-count").textContent = items.length + " 種設定";
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.group === active.group));
  }
  if (!selected) {
    list.innerHTML = '<p class="no-result">找不到符合的設定，請縮短關鍵字或切換校正組。</p>';
    result.hidden = true;
    return;
  }
  active.setting = selected.id;
  list.replaceChildren(...items.map(item => {
    const button = makeButton(settingTitle(item), "entry", () => switchSetting(item));
    button.dataset.id = item.id;
    button.innerHTML = `<strong>${html(settingTitle(item))}</strong><span aria-hidden="true">›</span>`;
    if (item === selected) button.setAttribute("aria-current","true");
    return button;
  }));
  renderSetting(selected,fieldId,missingField);
}

function bindCatalog() {
  filters.replaceChildren(...groups.map(([id,label]) => {
    const button = makeButton(label,"",() => {
      active.group = id;
      renderCatalog();
      list.scrollTop = 0;
      updateHash();
    });
    button.dataset.group = id;
    return button;
  }));
  const inputChanged = () => {
    if (search.value.trim()) active.group = "all";
    renderCatalog();
    list.scrollTop = 0;
  };
  search.addEventListener("input",event => { if (!event.isComposing) inputChanged(); });
  search.addEventListener("compositionend",inputChanged);
  byId("clear-search").addEventListener("click",() => {
    search.value = "";
    inputChanged();
    search.focus();
  });
}

function setPage(page) {
  active.page = page;
  for (const button of document.querySelectorAll("[data-page]")) {
    const selected = button.dataset.page === page;
    if (selected) button.setAttribute("aria-current","page");
    else button.removeAttribute("aria-current");
    byId(button.dataset.page + "-page").hidden = !selected;
  }
}

function updateHash() {
  history.replaceState(null, "", "#" + (active.page === "catalog" ? active.setting : active.page));
}

function route() {
  const fragment = location.hash.slice(1);
  const tab = /^yfact(?:-([a-z]+)(?:-([A-Z0-9]+))?)?$/.exec(fragment);
  if (tab) {
    setPage("yfact");
    renderYfact(tab[1], tab[2]);
    return;
  }
  if (fragment === "algorithms") {
    setPage("algorithms");
    renderYfactAlgorithms();
    window.scrollTo(0,0);
    return;
  }
  if (fragment === "common" || fragment === "trouble") {
    setPage(fragment);
    window.scrollTo(0,0);
    return;
  }
  const fieldId = fragment.startsWith("field-") ? fragment.slice(6) : "";
  const supports = item => {
    const {shape, algorithm} = layoutFor(item);
    return [...shape,...algorithm].some(param => param.id === fieldId);
  };
  const requested = fieldId ? settings.find(item => supports(item)) : settingsById.get(fragment);
  if (fragment && fragment !== "fields" && !fieldId && !requested) return;
  if (requested) active.setting = requested.id;
  search.value = "";
  active.group = "all";
  catalogPage.classList.toggle("show-result",Boolean(fragment));
  setPage("catalog");
  renderCatalog(fieldId, Boolean(fieldId && !requested));
  const goTo = fieldId && requested ? result.querySelector(".param[open] summary") :
    fragment === "fields" ? byId("setting-parameters").querySelector("h3") : null;
  if (goTo) {
    goTo.focus({preventScroll:true});
    goTo.scrollIntoView({block:"start"});
  } else if (fragment) {
    window.scrollTo(0,0);
  }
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
      <li><strong>${html(title)}</strong>${html(action)}
        ${link ? `<div><a href="${link}">開啟對應設定</a></div>` : ""}</li>`).join("")}</ul>
    <p class="notice">量產前用合格件及適當的異常樣品連續試辨識，確認 X／Y、R、極性、翻面判定與首件貼裝位置。</p>
    <p class="reference">錯誤碼名稱對照機台語言資源。若機台縮寫或截去前綴，請以完整代碼和訊息核對。</p>`;
}

bindCatalog();
renderCommon();
renderTrouble();
route();

for (const button of document.querySelectorAll("[data-page]")) {
  button.addEventListener("click", () => {
    setPage(button.dataset.page);
    if (active.page === "catalog") {
      catalogPage.classList.remove("show-result");
      if (!list.childElementCount) renderCatalog();
    }
    if (active.page === "yfact") renderYfact();
    if (active.page === "algorithms") renderYfactAlgorithms();
    updateHash();
    window.scrollTo(0,0);
  });
}
window.addEventListener("hashchange",route);
