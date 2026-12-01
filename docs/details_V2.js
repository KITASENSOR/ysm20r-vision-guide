const detailGroups = [
  ["shape", "形狀與編輯"],
  ["leads", "引腳與檢查線"],
  ["balls", "錫球與凸點"],
  ["pads", "端子與座標"],
  ["rules", "演算法檢查"]
];

const sides = ["N", "S", "E", "W"];

const positionCheck = "以機台辨識圖確認原點與正負方向，一次微調一軸；重跑辨識後核對標記位置與補正量。";
const packageOnly = "語言包有此欄位。適用組合、單位或生效條件依當前機台畫面核對。";
const noSettingChange = "語言包列有此項，參考手冊未交代數值對應。先保留原值，查到對應軟體版的欄位說明後再調整。";

function detailField(id, category, name, meaning, adjust, art, options = {}) {
  const {unit = "", source = "", alias = "", applies = "", caution = ""} = options;
  return {id, category, name, meaning, adjust, art, unit, source, alias, applies, caution};
}

const geometry = [
  detailField("edit-mode", "shape", "編輯模式", "特殊演算法可依模式顯示必要欄位或展開形狀設定。手冊指出，詳細模式中校正組與校正類型無法直接修改。", "切換前先備份元件資料。要重選校正組或類型時，先確認目前組合可切回簡易模式，再核對切換後哪些欄位被重新帶入。", {kind:"edit"}, {source:"程式手冊 A-17～A-19", alias:"詳細模式 詳細編輯 簡易模式"}),
  detailField("base-alignment", "shape", "基準校正類型", "詳細模式下供演算法搭配的基礎形狀辨識類型。", "先核對該演算法支援的組合，再用相機圖驗證。選項呈灰色時保留目前配置。", {kind:"base"}, {source:"程式手冊 A-17、A-20、A-58"}),
  detailField("surface", "shape", "元件表面類型", "依元件辨識面區分反光或不反光的表面。", "以辨識面搭配使用中的光源觀察。切換後對照輪廓擷取，若適用條件未確認就維持原值。", {kind:"illum"}, {caution:packageOnly}),
  detailField("body-diameter", "shape", "元件直徑", "圓形元件在辨識方向的外徑。", "量測圓形截面或外輪廓的直徑。先排除光暈或橢圓投影，再依實際外徑填入。", {kind:"diameter"}, {unit:"mm", source:"程式手冊 2-17", applies:"圓柱型、圓形元件"}),
  ...["X", "Y", "R"].map(axis => detailField("center-" + axis.toLowerCase(), "shape", "元件中心偏移量" + axis, axis === "R" ? "座標基準與偏移特徵之間的角度差。" : "元件中心與偏移特徵之間的 " + axis + " 向距離。完整 BGA 參照吸取位置，連接器 E 參照引腳位置。", positionCheck, {kind:axis === "R" ? "rotation" : "offset", axis}, {unit:axis === "R" ? "°" : "mm", source:"程式手冊 2-40～2-41", applies:"完整 BGA、連接器 E"})),
  ...["X", "Y", "Z"].map(axis => detailField("align-size-" + axis.toLowerCase(), "shape", "元件識別尺寸 " + (axis === "Z" ? "高度" : axis), "辨識所用的 " + (axis === "Z" ? "高度參考" : axis + " 向尺寸") + "欄位。", "先查該校正類型採用外框、端子亮區或高度資料。由相機圖或該模式的示教結果確認後再填。", {kind:axis === "Z" ? "height" : "size", axis}, {unit:"mm", caution:packageOnly})),
  detailField("side-standing", "shape", "側立檢測", "可用於區分平放與側立零件的高度檢測。繁體編輯器另有「側立檢測（鐳射）」選項。", "先確認目前頭別與檢測方式支援此欄。以平放件與可安全測試的側立樣品比較量測差異，依實際啟用的機台指引設定。", {kind:"height", mode:"upright"}, {unit:"微米", caution:packageOnly}),
  ...[1, 2, 3, 4].map(slot => detailField("vision-option-" + slot, "shape", "識別選項" + slot, "詳細形狀資料的第 " + slot + " 個演算法選項欄位。選項含義隨組合而異。", noSettingChange, {kind:"slots", slot}, {source:"程式手冊 A-58 列出欄位", caution:"手冊只列出選項欄位，數值對照須查機台版本。"}))
];

const leadMeasures = [
  ["count", "引腳根數", "根", "應辨識的引腳數。", "逐支清點，辨識漏抓時先修正影像及檢測帶。"],
  ["pitch", "引腳間距", "mm", "同組相鄰引腳的中心距。", "按規格或量測多個間距；大小不同的端子列應先核對分組。"],
  ["width", "引腳寬度", "mm", "單支引腳沿該排引腳排列方向的寬度。", "依規格圖或校正影像實測。亮斑黏在一起時先調光源或二值化。"],
  ["reflect", "反光引腳長", "mm", "引腳可穩定反光的投影長度。", "用檢測區內連續、可重複的亮段作為量測值，先排除光暈。"],
  ["find-x", "檢查位置X", "mm", "引腳檢查位置的 X 向座標。", positionCheck],
  ["find-y", "檢查位置Y", "mm", "引腳檢查位置的 Y 向座標。", positionCheck]
];

const leadFields = sides.flatMap(side => {
  const label = side + " 側";
  const applies = "四側分開定義的引腳元件";
  const base = [
    detailField("ruler-" + side, "leads", "檢查線位置" + side, label + "的檢查線相對腳尖、往內的落點。", "先保留穩定側。該側檢測帶太外時往內試移，壓到本體或腳根時往外回調。", {kind:"lead", side, mode:"ruler"}, {source:"程式手冊 2-37、A-58", applies}),
    detailField("lead-group-" + side, "leads", "引腳組數" + side, "設定 " + label + "要使用幾組引腳資料。特殊形狀邊端匹配在手冊中每側可設兩組。", "同側腳形、間距相同可用一組。間距或腳形不同且演算法支援時，分別設定兩組並逐組核對。", {kind:"lead", side, mode:"groups"}, {source:"程式手冊 A-35、A-58", alias:"引腳組" + side, applies:"特殊形狀 1 邊端引腳匹配"})
  ];
  const each = [0, 1, 2].flatMap(group => leadMeasures
    .filter(([mode]) => group || !(mode === "count" || mode === "pitch") || (side !== "N" && side !== "S"))
    .map(([mode, name, unit, meaning, adjust]) => {
      const id = "lead-" + mode + "-" + side + (group || "");
      const fieldName = name + (group || mode.startsWith("find") ? " " : "") + side + (group || "");
      const alias = group ? "引腳組" + group + " " + name + side + " " +
        name.replace("檢查", "檢測").replace("反光", "反射").replace("引腳寬度", "引腳寬") + side + group : "";
      const art = {kind:"lead", side, group, mode, axis:mode.endsWith("-x") ? "X" : mode.endsWith("-y") ? "Y" : ""};
      return detailField(id, "leads", fieldName, label + (group ? "第 " + group + " 組的" : "的") + meaning, adjust, art, {
        unit, alias, applies:group ? "兩側或四側有分組引腳的特殊形狀。欄位依演算法顯示。" : applies,
        source:"程式手冊 " + (mode.startsWith("find") ? "A-58" : group ? "2-37、A-35、A-58" : "2-37～2-38、A-58"),
        caution:mode.startsWith("find") ? "圖以標記點說明軸向。實際定位點依演算法及機台圖示核對。" : ""
      });
    }));
  const gaps = ["開始", "結束"].map((end, index) =>
    detailField("off-lead-" + side + "-" + index, "leads", "引腳缺少 " + end + side, label + "設計留空腳位區段的" + (index ? "末端" : "起始") + "位置。", "依原始腳位圖與機台腳序確認該端點。用良品和實際缺腳件試辨識，避免把缺陷設成允許留空。", {kind:"lead", side, mode:index ? "gap-end" : "gap-start"}, {source:"程式手冊 2-19、A-59 列出引腳缺少類型", caution:"起訖編號及包含範圍依現場軟體。"}));
  return [...base, ...each, ...gaps];
});

const lumpMeasures = [
  ["count","凸點數","顆","給定側或群組內可辨識的凸點顆數。","對照晶粒凸點圖逐點計數，設計空位依圖處理。"],
  ["pitch","凸點間距","mm","同一排相鄰凸點的中心距。","依規格圖量測中心距，重跑間距檢查。"],
  ["diameter","凸點直徑","mm","凸點有效圓形輪廓的尺寸。","用校正後的相機影像核對直徑。亮區大於凸點輪廓時先調光。"]
];
const bumpFields = sides.flatMap(side => {
  const section = [detailField("bump-group-" + side, "balls", "凸點組數" + side, side + " 側的凸點群組數。", "依底視圖辨識各排的間距與連續區段，先核對設定畫面允許使用的組數。", {kind:"bump", side, mode:"groups"}, {source:"程式手冊 A-27 提供周邊辨識原理", caution:packageOnly})];
  return section.concat([0, 1, 2].flatMap(group => lumpMeasures.filter(([mode]) => group || mode !== "pitch").map(([mode,name,unit,meaning,adjust]) =>
    detailField("bump-" + mode + "-" + side + (group || ""), "balls", name + side + (group || ""), side + " 側" + (group ? "第 " + group + " 組。" : "。") + meaning, adjust, {kind:"bump", side, group, mode}, {unit, source:"程式手冊 A-27 提供周邊辨識原理", applies:"簡易倒裝晶片", caution:packageOnly}))));
});

const padMeasures = [
  ["count","端子數","個","實際金屬端子個數。","依封裝圖逐顆清點，先排除雜光黏合或端子漏擷取。"],
  ["pitch","端子間距","mm","同群組相鄰端子的中心距。","看相機方向，依實測中心距修正。間距不一時核對分組。"],
  ["width","端子寬度","mm","單一端子沿橫向的寬度或圓形直徑。","先確認檢查方向與端子形狀，再依規格或校正影像填入。"],
  ["length","端子長度","mm","單一端子沿縱向的長度。","矩形依實測長度，圓形只有在明確支援的辨識方式中才按手冊使用長度 0。"]
];
const padFields = sides.flatMap(side => [
  detailField("pad-group-" + side, "pads", "端子組數 " + side, side + " 側端子群組數。", "把同排列的端子分組，先核對機台接受的組數，再逐組比對亮區。", {kind:"pad", side, mode:"groups"}, {source:"程式手冊 A-37～A-40 提供端子辨識原理", caution:packageOnly}),
  ...[1, 2].flatMap(group => padMeasures.map(([mode,name,unit,meaning,adjust]) =>
    detailField("pad-" + mode + "-" + side + group, "pads", name + " " + side + group, side + " 側第 " + group + " 組的" + meaning, adjust, {kind:"pad", side, group, mode}, {unit, source:"程式手冊 A-37～A-40 提供端子辨識原理", caution:packageOnly}))),
  ...["始點", "終點"].flatMap((label, index) => ["X", "Y"].map(axis =>
    detailField("endpoint-" + side + "-" + index + "-" + axis, "pads", label + "位置" + axis + " " + side, side + " 側端點的 " + axis + " 向座標，用於描述辨識範圍的端點。", "先辨認該側的始點及終點，再依相機座標調整。調完確認範圍沒有截去端子或引入旁邊反光。", {kind:"endpoint", side, axis, mode:index ? "end" : "start"}, {unit:"mm", caution:packageOnly})))
]);
