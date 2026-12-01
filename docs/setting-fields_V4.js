const detailById = new Map(detailedFields.map(param => [param.id, param]));
const settingsById = new Map(settings.map(item => [item.id, item]));

function detailed(...ids) {
  return ids.map(id => {
    const param = detailById.get(id);
    if (!param) throw new Error("找不到詳細參數 " + id);
    return param;
  });
}

function fromSetting(id, name) {
  const param = settingsById.get(id).params.find(item => item.en === name);
  if (!param) throw new Error(id + " 找不到欄位 " + name);
  return param;
}

function shownAs(param, name, art = param.art) {
  return {...param, name, art};
}

const sotShape = sotFields.map(({example, key, ...param}) => param);
const simpleBallShape = [
  shownAs(ballTotal, "BGA端子總數", {kind:"ballgrid"}),
  shownAs(ballCount("N"), "BGA端子列數 N", {kind:"ballgrid",mode:"row"}),
  shownAs(ballCount("E"), "BGA端子列數 E", {kind:"ballgrid",mode:"column"})
];
const fullBgaShape = [
  ...body, ...detailed("center-x", "center-y", "center-r"), ...simpleBallShape,
  ...["N","E"].map(side => shownAs(ballPitch(side), "BGA端子間距" + side, {kind:"ballgrid",mode:"pitch"})),
  shownAs(ballDiameter, "BGA端子直徑", {kind:"ballgrid",mode:"diameter"})
];
function connectorLead(param, side, mode) {
  return {...param, art:{kind:"lead", side, mode}};
}

const connectorOffsets = detailed("center-x","center-y","center-r").map((param,i) => ({
  ...param,
  meaning:i === 2 ? "連接器引腳排列的基準方向相對元件基準的角度差。" :
    "引腳排列的參考位置相對元件中心的 " + ["X","Y"][i] + " 向偏移。",
  applies:"連接器E",
  source:"程式手冊 2-41"
}));
const connectorEShape = [
  ...body,
  ...connectorOffsets,
  connectorLead(rulerOffset,"E","ruler"),
  connectorLead(rulerWidth,"E","ruler-width"),
  connectorLead({...count(""), meaning:"辨識影像 E 側那一排應出現的引腳根數。"},"E","count"),
  connectorLead(pitch(""),"E","pitch"),
  connectorLead(leadWidth,"E","width"),
  connectorLead(reflect,"E","reflect")
].map((param,i) => ({...param, key:"ABCDEFGHIJKL"[i]}));

const connectorNsewShape = [
  ...body,
  ...detailed(...sides.map(side => "ruler-" + side)),
  rulerWidth,
  ...sides.map(side => connectorLead(count(side),side,"count")),
  ...sides.map(side => connectorLead(pitch(side),side,"pitch")),
  ...detailed(...sides.map(side => "lead-width-" + side)),
  ...detailed(...sides.map(side => "lead-reflect-" + side))
];
const connectorOddShape = [
  ...body,
  ...detailed("off-lead-E-0", "off-lead-E-1").map(param => ({
    ...param,
    source:"程式手冊 2-19、A-60 核對類型",
    applies:"E 側有設計空腳位的異形連接器",
    caution:"此欄名稱依語言包。實際使用的起訖欄、腳位編號及有效範圍，以機台版本確認。"
  }))
];

const shapeByType = {
  chip: [...body, rulerOffset],
  bare: body,
  ends: [...body, rulerOffset, leadWidth, reflect],
  sot: sotShape,
  sop: settingsById.get("sop-0").params,
  qfp: [...settingsById.get("qfp-0").params.slice(0,-1), ...detailed("corner-mask")],
  plcc: body,
  simple: [...body, ...simpleBallShape,
    shownAs(ballPitch(""), "BGA端子間距", {kind:"ballgrid",mode:"pitch"}),
    shownAs(ballDiameter, "BGA端子直徑", {kind:"ballgrid",mode:"diameter"})],
  bga: fullBgaShape,
  perimeter: [...body, ...detailed(...sides.map(side => "bump-count-" + side), ...sides.map(side => "bump-diameter-" + side))],
  flip: body,
  "con-e": connectorEShape,
  "con-nsew": connectorNsewShape,
  "con-odd": connectorOddShape,
  special: body,
  mark: body,
  quad: body
};

const groupedLeadShape = [
  ...body, ...detailed(...sides.map(side => "ruler-" + side)), rulerWidth,
  ...detailed(...sides.map(side => "lead-group-" + side)),
  ...["count", "pitch", "width", "reflect", "find-x", "find-y"].flatMap(mode =>
    sides.flatMap(side => [1,2].map(group => {
      const [param] = detailed("lead-" + mode + "-" + side + group);
      return {...param, conditionalSide:side, conditionalGroup:group};
    })))
];

const shapeOverrides = {
  "sot-0": sotFields,
  "bga-0": [...fullBgaShape, ...detailed("ball-bin")],
  "special-1": groupedLeadShape
};

const polarFields = [
  ...direction.slice(0,4),
  ...detailed("mark-circle-X", "mark-circle-Y")
];
const faceThresholds = detailed("face-sigma","face-average");
const faceTrip = [upside.at(-1)];
const faceArea = detailed("face-area-size-X", "face-area-size-Y", "face-area-offset-X", "face-area-offset-Y");
const upsideFields = [
  ...faceThresholds, ...detailed("face-offset-on"), ...faceTrip, ...faceArea
];
const plccBaseSearch = [...detailed("lead-search"), extraLeads];
const plccLeadMatch = [...plccBaseSearch, ...detailed("lead-filter", "right-angle")];
const noiseFields = detailed("noise-cut-1", "noise-cut-0");
const noiseOrder = detailed("noise-order");
const padDimensions = side => detailed("asmark-width-" + side, "asmark-length-" + side);
const padCenter = side => ({
  ...fromSetting("mark-2","Find PosY N/S"),
  id:"asmark-center-" + side,
  name:"檢查位置Y " + side,
  meaning:side + " 側端子重心相對元件中心的 Y 向偏移。",
  art:{kind:"pad", side, mode:"find-y", axis:"Y"},
  source:"程式手冊 A-38、A-41"
});
const quadCircle = [direction[3],...detailed("mark-circle-X","mark-circle-Y")];

const algorithmById = {
  "sot-0": [],
  "chip-0": [],
  "ends-0": [],
  "sop-0": [],
  "qfp-0": [],
  "simple-0": [],
  "bga-0": [],
  "bare-0": [],
  "con-e-0": [],
  "con-nsew-0": [],
  "con-odd-0": [],

  "chip-1": settingsById.get("chip-1").params,
  "chip-2": settingsById.get("chip-2").params,
  "chip-3": polarFields,
  "chip-4": [
    fromSetting("chip-4","Check Threshold"), markerCenter, fromSetting("chip-4","NG Type")
  ],
  "chip-5": settingsById.get("chip-5").params,
  "chip-8": settingsById.get("chip-8").params.slice(1),
  "bare-12": [],
  "simple-1": [
    ...detailed("polarity-ball-0", "polarity-ball-1"),
    fromSetting("simple-1", "Polarity Ball")
  ],
  "simple-3": detailed("ball-threshold"),
  "bga-4": detailed("ball-threshold"),
  "bga-7": [
    excessiveBall,
    {...detailById.get("ball-bin"), source:"程式手冊 A-26", meaning:"CGA 柱狀端子的二值化級別補正。"}
  ],
  "perimeter-1": [
    pitchCheck, binary, fromSetting("perimeter-1", "Check Bump Position"), retry,
    ...noiseFields, fromSetting("perimeter-1", "Object Type"), ...noiseOrder
  ],
  "flip-2": [...noiseFields, fromSetting("perimeter-1", "Object Type"), ...noiseOrder],
  "ends-3": polarFields,
  "ends-10": upsideFields,
  "sot-4": upsideFields,
  "sop-1": [extraLeads],
  "sop-5": [extraLeads],
  "sop-6": [fromSetting("sop-6", "Lead Bend Tolerance"), extraLeads],
  "sop-7": detailed("wide-lead-W", "wide-lead-E"),
  "qfp-1": [extraLeads],
  "qfp-4": detailed("lead-length-tolerance"),
  "plcc-1": plccLeadMatch,
  "plcc-2": plccBaseSearch,
  "plcc-3": plccBaseSearch,
  "plcc-4": [
    ...plccLeadMatch, ...polarFields.slice(0,2),
    shownAs(field("判定方法", "Judgment Method", "找到不同方向後，決定報錯或補正角度。", "先依元件的極性要求決定是否允許機台旋轉補正。用正常和反向樣品確認所選結果。"), "判定方法", {kind:"rotation"}),
    ...polarFields.slice(2)
  ],
  "special-1": [extraLeads, ...detailed("lead-length-tolerance")],
  "special-2": [...detailed("side-lead-count"), extraLeads],
  "mark-1": [fromSetting("mark-1","Detection Direction"), ...detailed("mark-line-offset-0","mark-line-offset-1","mark-line-offset-2","mark-line-offset-3")],
  "mark-2": [
    binary, shapePickup, fromSetting("mark-2","Detection Angle"), fromSetting("mark-2","Method of Size Check"),
    binaryAdjust, ...padDimensions("N"), padCenter("N"), ...padDimensions("S"), padCenter("S")
  ],
  "mark-3": [
    fromSetting("mark-3","Terminal Width"), fromSetting("mark-3","Terminal Length")
  ],
  "mark-4": [
    pitchCheck, binary, fromSetting("mark-4","Check Terminal Position"), ...detailed("terminal-choice"),
    retry, fromSetting("mark-4","Best Arrangement Angle Detection"), center
  ],
  "mark-6": [
    ...detailed("direction-line-N", "direction-line-S", "direction-line-W", "direction-line-E", "direction-angle"),
    ...polarFields
  ],
  "mark-8": [
    binary, binaryAdjust, ...detailed("max-angle", "asmark-width-N", "asmark-width-S",
      "asmark-length-N", "asmark-length-S"),
    padCenter("N"), padCenter("S")
  ],
  "quad-3": [...direction.slice(0,3), center, binary, ...quadCircle],
  "quad-8": [binary],
  "quad-10": [...faceThresholds, center, ...detailed("face-offset-on"), ...faceTrip, binary, ...faceArea],
  "quad-11": detailed("corner-edge-0", "corner-edge-1", "rectangle-X", "rectangle-Y")
};

const shapeOrderByType = {
  chip:"2-36",
  bare:"2-36",
  ends:"2-36",
  sot:"2-37",
  sop:"2-37～2-38",
  qfp:"2-38～2-39",
  simple:"2-39",
  bga:"2-40",
  "con-e":"2-41"
};

function layoutFor(item) {
  const isScreenshot = item.id === "sot-0";
  const shape = shapeOverrides[item.id] || shapeByType[item.type];
  const algorithm = algorithmById[item.id];
  if (!shape || !algorithm) throw new Error("缺少欄位順序 " + item.id);
  const order = isScreenshot ? "依提供的 YSM20R 畫面排列 A–K。" :
    item.id === "con-e-0" ? "依原廠程式手冊 2-41 的 A–L 順序。" :
    item.id === "con-nsew-0" ? "各側欄位依原廠 A-58 項目順序排列。完整機台欄位依軟體版本核對。" :
    item.id === "con-odd-0" ? "依原廠適用類型與語言包整理。實際欄位及順序請對照機台。" :
    item.id === "special-1" ? "引腳欄位依程式手冊 A-35、A-58 的項目順序。各組是否啟用以機台為準。" :
    "依原廠程式手冊表列順序。現場軟體版本的欄位排列可能不同。";
  const shapeSource = shapeOrderByType[item.type] ? "程式手冊 " + shapeOrderByType[item.type] : "";
  return {shape, algorithm, order, shapeSource};
}
