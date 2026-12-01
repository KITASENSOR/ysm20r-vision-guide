const byId = id => document.getElementById(id);
const narrow = window.matchMedia("(max-width: 720px)");
const active = {page:"catalog", setting:"sot-0", field:"edit-mode"};
const catalog = {
  items: settings, groups, selected:"setting", input:"search", clear:"clear-search",
  filters:"groups", list:"setting-list", count:"result-count", result:"detail", unit:"種設定", group:"all"
};
const fieldPicker = {
  items: detailedFields, groups:[["all","全部"], ...detailGroups], selected:"field", input:"field-search", clear:"clear-field-search",
  filters:"field-groups", list:"field-list", count:"field-count", result:"field-detail", unit:"個欄位", group:"all"
};

function searchText(value) {
  return value.normalize("NFKC").toLowerCase().replace(/[\s\p{P}]/gu, "");
}

function tokens(value) {
  return value.trim().split(/\s+/).map(searchText).filter(Boolean);
}

function groupName(picker, group) {
  return picker.groups.find(([id]) => id === group)[1];
}

function settingTitle(item) {
  return item.label + "　" + (item.number ? item.number + " " : "") + item.name;
}

function itemSearch(picker, item) {
  if (picker === catalog) {
    return [settingTitle(item), groupName(picker,item.group), item.use, item.aliases,
      ...(item.group === "ball" ? ["焊球元件"] : []), ...item.params.map(p => p.name)];
  }
  return [item.name, item.alias, item.applies, groupName(picker,item.category)];
}

for (const picker of [catalog, fieldPicker]) {
  picker.index = picker.items.map(item => ({item, search:searchText(itemSearch(picker,item).join(" "))}));
}

function matched(picker) {
  const terms = tokens(byId(picker.input).value);
  return picker.index.filter(({item,search}) =>
    (picker.group === "all" || picker.group === (item.group || item.category)) &&
    terms.every(term => search.includes(term))).map(({item}) => item);
}

function html(value) {
  const buffer = document.createElement("span");
  buffer.textContent = value;
  return buffer.innerHTML;
}

function note(text) {
  return text ? `<p class="notice">${html(text)}</p>` : "";
}

function heading(param) {
  return html(param.name) + (param.unit ? ` <span class="param-unit">（${html(param.unit)}）</span>` : "");
}

function newButton(label, className, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
}

function parameterMarkup(param) {
  const caption = param.applies ? "適用條件　" + param.applies : "橘色標示取樣、量測或調整的位置。";
  return `
    <figure class="figure">
      <canvas width="${drawingWidth * 2}" height="${drawingHeight * 2}" role="img" aria-label="${html(param.name)}的圖解"></canvas>
      <figcaption>${html(caption)}</figcaption>
    </figure>
    <div class="param-text">
      <div><h3>欄位意義</h3><p>${html(param.meaning)}</p></div>
      <div><h3>調整方向</h3><p>${html(param.adjust)}</p></div>
      ${param.example ? `<p><strong>截圖範例值</strong>${html(param.example + (param.unit ? " " + param.unit : ""))}</p>` : ""}
    </div>
    ${note(param.caution)}
    ${param.source ? `<p class="reference">${html(param.source)}、專案語言包</p>` : param.caution ? '<p class="reference">專案語言包</p>' : ""}`;
}

function parameterRow(param, open = false, diagram = "") {
  const row = document.createElement("details");
  row.className = "param";
  row.dataset.key = param.key || "";
  row.innerHTML = `
    <summary>${param.key ? `<span class="param-letter">${html(param.key)}</span>` : ""}<span>${heading(param)}</span></summary>
    <div class="param-card"></div>`;
  const card = row.querySelector(".param-card");
  const draw = () => {
    if (!row.open || card.hasChildNodes()) return;
    card.innerHTML = parameterMarkup(param);
    const canvas = card.querySelector("canvas");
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

function resultHeading(group, anchor) {
  return `<div class="result-tools"><p class="crumb">${html(group)}</p><a href="#${anchor}" data-return>回清單</a></div>`;
}

function connectReturn(result, picker) {
  result.querySelector("[data-return]")?.addEventListener("click", event => {
    event.preventDefault();
    result.closest(".workbench").classList.remove("show-result");
    byId(picker.list).querySelector("[aria-current]")?.focus({preventScroll:true});
    byId(picker.input).closest(".picker").scrollIntoView({block:"start"});
  });
}

function renderSetting(item) {
  const region = byId(catalog.result);
  const terms = tokens(byId(catalog.input).value);
  const firstMatch = terms.length ? item.params.find(p => terms.every(term => searchText(p.name).includes(term))) : null;
  const hasLetters = item.type === "sot" && item.number === 0;
  region.innerHTML = `
    ${resultHeading(groupName(catalog,item.group), catalog.input)}
    <h2 tabindex="-1">${html(settingTitle(item))}</h2>
    <p class="use"><strong>適用零件</strong>${html(item.use)}</p>
    <figure class="figure">
      <canvas class="package-image" width="960" height="520" role="img" aria-label="${html(item.label)}辨識示意圖"></canvas>
      <figcaption>${html(captions[item.diagram])}</figcaption>
    </figure>
    <div class="result-tools"><h3 class="param-title">${hasLetters ? "A–K 參數" : "點選欄位看圖解"}</h3><a href="#fields" data-related>查詳細模式</a></div>
    ${hasLetters ? '<div class="param-keys" role="group" aria-label="A–K 欄位"></div>' : ""}
    <div class="param-list"></div>
    ${note(item.note)}
    ${item.number && standard.some(other => other.type === item.type) ? `<p class="reference"><a href="#${item.type}-0">同類型標準形狀參數</a></p>` : ""}
    <p class="reference">${html(item.source)}</p>`;
  connectReturn(region,catalog);
  region.querySelector("[data-related]").addEventListener("click", event => {
    event.preventDefault();
    fieldPicker.group = {ic:"leads",chip:"shape",ball:"balls",special:"pads"}[item.group];
    byId(fieldPicker.input).value = "";
    setPage("fields");
    byId("fields-page").classList.remove("show-result");
    renderPicker(fieldPicker);
    updateHash();
    byId("main").scrollIntoView();
  });
  const rows = item.params.map((p,i) => parameterRow(p,firstMatch ? firstMatch === p : i === 0,item.diagram));
  region.querySelector(".param-list").replaceChildren(...rows);
  const canvas = region.querySelector(".package-image");
  drawPackage(canvas,item.diagram,hasLetters ? (firstMatch?.key || "A") : "");
  if (!hasLetters) return;

  const keys = item.params.map((param,i) => {
    const btn = newButton(param.key,"param-key", () => {
      rows.forEach((row,index) => { row.open = index === i; });
      const summary = rows[i].querySelector("summary");
      summary.focus({preventScroll:true});
      rows[i].scrollIntoView({block:"nearest"});
    });
    btn.setAttribute("aria-label",param.key + " " + param.name);
    return btn;
  });
  region.querySelector(".param-keys").replaceChildren(...keys);
  function mark(index) {
    keys.forEach((btn,i) => btn.setAttribute("aria-pressed",String(i === index)));
    drawPackage(canvas,item.diagram,index < 0 ? "" : item.params[index].key);
  }
  mark(firstMatch ? item.params.indexOf(firstMatch) : 0);
  rows.forEach((row,index) => row.addEventListener("toggle", () => {
    if (row.open) {
      rows.forEach((other,i) => { if (i !== index) other.open = false; });
      mark(index);
    } else if (!rows.some(other => other.open)) {
      mark(-1);
    }
  }));
}

function renderField(item) {
  const region = byId(fieldPicker.result);
  region.innerHTML = `${resultHeading(groupName(fieldPicker,item.category),fieldPicker.input)}
    <h2 tabindex="-1">${heading(item)}</h2>${parameterMarkup(item)}`;
  connectReturn(region,fieldPicker);
  drawField(region.querySelector("canvas"), item.art);
}

function renderResult(picker,item) {
  const result = byId(picker.result);
  if (!item) {
    result.hidden = true;
  } else {
    result.hidden = false;
    if (picker === catalog) renderSetting(item);
    else renderField(item);
  }
}

function selectItem(picker,item) {
  active[picker.selected] = item.id;
  const list = byId(picker.list);
  list.querySelectorAll("button").forEach(btn => {
    if (btn.dataset.id === item.id) btn.setAttribute("aria-current","true");
    else btn.removeAttribute("aria-current");
  });
  renderResult(picker,item);
  updateHash();
  const result = byId(picker.result);
  result.closest(".workbench").classList.add("show-result");
  result.querySelector("h2").focus({preventScroll:true});
  if (narrow.matches) result.scrollIntoView({block:"start"});
}

function renderPicker(picker) {
  const list = byId(picker.list);
  const items = matched(picker);
  const selected = items.find(item => item.id === active[picker.selected]) || items[0];
  if (selected) active[picker.selected] = selected.id;
  byId(picker.clear).hidden = !byId(picker.input).value;
  byId(picker.count).textContent = items.length + " " + picker.unit;
  byId(picker.filters).querySelectorAll("button").forEach(btn =>
    btn.setAttribute("aria-pressed",String(btn.dataset.group === picker.group)));
  if (!items.length) {
    list.innerHTML = "<p class='no-result'>找不到符合項目，請縮短關鍵字或切換分類。</p>";
  } else {
    list.replaceChildren(...items.map(item => {
      const name = picker === catalog ? settingTitle(item) : item.name;
      const meta = item.unit || "";
      const btn = newButton(name,"entry",() => selectItem(picker,item));
      btn.dataset.id = item.id;
      btn.innerHTML = `<strong>${html(name)}</strong>${meta ? `<small>${html(meta)}</small>` : ""}<span aria-hidden="true">›</span>`;
      if (item === selected) btn.setAttribute("aria-current","true");
      return btn;
    }));

  }
  renderResult(picker,selected);
}

function bindPicker(picker) {
  byId(picker.filters).replaceChildren(...picker.groups.map(([id,label]) => {
    const btn = newButton(label,"",() => {
      picker.group = id;
      renderPicker(picker);
      byId(picker.list).scrollTop = 0;
      updateHash();
    });
    btn.dataset.group = id;
    return btn;
  }));
  const input = byId(picker.input);
  const inputChanged = () => {
    if (input.value.trim()) picker.group = "all";
    renderPicker(picker);
    byId(picker.list).scrollTop = 0;
  };
  input.addEventListener("input",event => { if (!event.isComposing) inputChanged(); });
  input.addEventListener("compositionend",inputChanged);
  byId(picker.clear).addEventListener("click",() => {
    input.value = "";
    inputChanged();
    input.focus();
  });
}

function setPage(page) {
  active.page = page;
  for (const button of document.querySelectorAll("[data-page]")) {
    const on = button.dataset.page === page;
    if (on) button.setAttribute("aria-current","page");
    else button.removeAttribute("aria-current");
    byId(button.dataset.page + "-page").hidden = !on;
  }
}

function updateHash() {
  const hash = active.page === "catalog" ? active.setting : active.page === "fields" ? "field-" + active.field : active.page;
  history.replaceState(null,"","#" + hash);
}

function route() {
  const fragment = location.hash.slice(1);
  const field = detailedFields.find(item => "field-" + item.id === fragment);
  const setting = settings.find(item => item.id === fragment);
  if (field || setting) {
    const picker = field ? fieldPicker : catalog;
    picker.group = "all";
    byId(picker.input).value = "";
    active[picker.selected] = (field || setting).id;
    setPage(field ? "fields" : "catalog");
    renderPicker(picker);
    byId(picker.result).closest(".workbench").classList.add("show-result");
    const selectedButton = byId(picker.list).querySelector("[aria-current]");
    if (selectedButton) byId(picker.list).scrollTop = selectedButton.offsetTop - byId(picker.list).offsetTop;
    return true;
  }
  if (["fields","common","trouble"].includes(fragment)) {
    setPage(fragment);
    return true;
  }
  if (!fragment) {
    setPage("catalog");
    return true;
  }
  return false;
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

for (const picker of [catalog, fieldPicker]) {
  bindPicker(picker);
  renderPicker(picker);
}
for (const button of document.querySelectorAll("[data-page]")) {
  button.addEventListener("click", () => {
    setPage(button.dataset.page);
    updateHash();
  });
}
window.addEventListener("hashchange", () => {
  if (route()) window.scrollTo(0,0);
});
renderCommon();
renderTrouble();
route();
