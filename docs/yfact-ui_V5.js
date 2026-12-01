function yfactPhoto(file, label, caption, style = "") {
  if (!file) return "";
  return `
    <figure class="yfact-photo ${style}">
      <a href="assets_V5/${encodeURIComponent(file)}" target="_blank" rel="noopener" aria-label="${html(label)}，開啟原圖">
        <img src="assets_V5/${encodeURIComponent(file)}" alt="${html(label)}" loading="lazy" decoding="async">
      </a>
      <figcaption>${html(caption)}</figcaption>
    </figure>`;
}

function renderYfact(tabId, fieldId) {
  const tab = yfactTabs.find(entry => entry.id === tabId) || yfactTabs[0];
  const panel = byId("yfact-page");
  const fields = yfactTabFields(tab);
  const caption = "P-Tool 手冊 " + tab.chapter + " 節，PDF 第 " + tab.page + " 頁。畫面保留原文，點圖可放大。";
  panel.innerHTML = `
    <h2>零件設定頁籤</h2>
    <nav class="tab-strip" aria-label="零件設定頁籤">
      ${yfactTabs.map(entry => `<a href="#yfact-${entry.id}"${entry === tab ? ' aria-current="page"' : ""}>${html(entry.title)}</a>`).join("")}
    </nav>
    <h3 tabindex="-1">${html(tab.title)}</h3>
    <p>${html(tab.intro)}</p>
    ${tab.id === "shape" ? `<div class="guide-links">
      <a class="action-link" href="#algorithms">${html(yfactResources.ABU62)}</a>
      <a href="#sot-0">查看封裝的詳細欄位</a>
    </div>` : ""}
    ${tab.id === "pick" ? `<div class="guide-links">
      <a href="#yfact-pick-ABA05">固定反向來料：吸附角度</a>
      <a href="#mark-4">混向來料：標記型 4 通用</a>
    </div>` : ""}
    ${yfactPhoto(yfactHelpFile("screen_" + tab.id), tab.title + "頁籤的手冊畫面", caption, "screen-photo")}
    <label for="tab-field-search">搜尋全部頁籤的欄位</label>
    <input id="tab-field-search" type="search" placeholder="例如：吸附角度、檢查線、送料器" autocomplete="off">
    <div id="tab-field-matches" class="field-matches" hidden></div>
    <h4>手冊欄位順序</h4>
    <div class="param-list" data-yfact-ordered></div>
    <details class="resource-extras"${fields.extra.some(field => field.id === fieldId) ? " open" : ""}>
      <summary>安裝版相關欄位（${fields.extra.length} 項）</summary>
      <p class="reference">依語言資源編號排列。顯示條件與欄位順序依機型、選配及設定組合確認。</p>
      <div class="param-list" data-yfact-extra></div>
    </details>`;

  function mountFields(key, rows) {
    panel.querySelector("[data-yfact-" + key + "]").replaceChildren(...rows.map(field =>
      parameterRow({...field, yfactScreen: yfactHelpFile("screen_" + tab.id)}, field.id === fieldId)
    ));
  }
  mountFields("ordered", fields.ordered);
  mountFields("extra", fields.extra);

  const box = byId("tab-field-search");
  const matches = byId("tab-field-matches");
  function findFields() {
    const terms = tokens(box.value);
    matches.hidden = !terms.length;
    if (!terms.length) return;
    const results = [];
    for (const entry of yfactTabs) {
      const {ordered, extra} = yfactTabFields(entry);
      for (const field of [...ordered, ...extra]) {
        const text = searchText(field.name + " " + field.id);
        if (terms.every(term => text.includes(term))) results.push({entry, field});
      }
    }
    matches.innerHTML = results.length ? `
      <p role="status">${results.length} 項符合${results.length > 40 ? "，顯示前 40 項" : ""}</p>
      ${results.slice(0,40).map(({entry,field}) => `<a href="#yfact-${entry.id}-${field.id}"><span>${html(entry.title)}</span>${html(field.name)}</a>`).join("")}`
      : '<p role="status">找不到相符欄位。</p>';
  }
  box.addEventListener("input", event => { if (!event.isComposing) findFields(); });
  box.addEventListener("compositionend", findFields);
  matches.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link?.hash === location.hash) renderYfact(tab.id, fieldId);
  });
  if (fieldId) {
    const target = panel.querySelector(".param[open] summary");
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:"start"});
  } else window.scrollTo(0,0);
}

function renderYfactAlgorithms() {
  const panel = byId("algorithms-page");
  panel.innerHTML = `
    <h2>${html(yfactResources.ABU62)}</h2>
    <p class="machine-path">元件　›　形狀　›　演算法</p>
    <p>原廠手冊的窗口右側是分類樹，左側顯示選項的說明與適用零件圖。選好後按「確定」套用。此窗口在詳細編輯模式停用。需要變更時，先備份元件資料，再確認可否切換到簡易模式。</p>
    <div class="guide-links"><a href="#yfact-shape">查看「形狀」頁籤畫面</a>
      <a href="https://www.scribd.com/document/726882811/EPP2158620-SMT-Programming-E" target="_blank" rel="noopener">原廠手冊 A‑16～A‑17</a></div>
    <p class="reference">下方按手冊的校正組順序整理安裝版圖例。手冊的窗口用來選特殊演算法。要回到「標準」，請用「形狀」頁的演算法欄位。實機選單項目及同組內順序依軟體版本確認。</p>
    <label for="algo-search">找校正組、類型或演算法</label>
    <input id="algo-search" type="search" placeholder="例如：連接器E、標記型、通用" autocomplete="off">
    <div id="algorithm-tree"></div>`;
  const box = byId("algo-search");
  const tree = byId("algorithm-tree");

  function drawTree() {
    const terms = tokens(box.value);
    const groups = new Map();
    for (const [id, group, label, , file, description] of yfactAlgorithms) {
      const setting = settingsById.get(id);
      const algorithm = setting ? algorithmName(setting) : description;
      const text = searchText(group + " " + label + " " + algorithm);
      if (!terms.every(term => text.includes(term))) continue;
      if (!groups.has(group)) groups.set(group, new Map());
      const families = groups.get(group);
      if (!families.has(label)) families.set(label, []);
      families.get(label).push({id, file, algorithm, setting});
    }

    tree.innerHTML = groups.size ? Array.from(groups, ([group, families]) => `
      <details class="algo-group"${terms.length ? " open" : ""}>
        <summary>${html(group)} <span>${Array.from(families.values()).flat().length} 項</span></summary>
        ${Array.from(families, ([label, entries]) => `
          <h3>${html(label)}</h3>
          <div class="algo-cards">
            ${entries.map(({id,file,algorithm,setting}) => `
              <article class="algo-card">
                ${yfactPhoto(file, label + " " + algorithm + "辨識圖", "YFacT 內建說明圖")}
                ${setting ? `<a href="#${id}" class="algo-open" aria-label="${html(label + " " + algorithm)}的詳細參數">${html(algorithm)} <span aria-hidden="true">›</span></a>`
                  : `<p><strong>${html(algorithm)}</strong><span class="reference">有圖例，現場欄位待核對</span></p>`}
              </article>`).join("")}
          </div>`).join("")}
      </details>`).join("")
      : '<p class="no-result" role="status">找不到相符的演算法。</p>';
  }
  box.addEventListener("input", event => { if (!event.isComposing) drawTree(); });
  box.addEventListener("compositionend", drawTree);
  drawTree();
}
