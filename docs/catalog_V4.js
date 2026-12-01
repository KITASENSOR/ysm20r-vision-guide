const groups = [
  ["all", "全部"], ["ic", "IC元件"], ["chip", "晶片元件"],
  ["ball", "Ball元件", "焊球元件"], ["connector", "連接器元件"], ["special", "特殊元件"]
];

const types = {
  sot: ["ic", "微型Tr/SOT", "Mini-Tr/SOT"],
  ends: ["ic", "2端子", "2 Ends"],
  sop: ["ic", "SOP", "Small Outline Package"],
  qfp: ["ic", "QFP", "Quad Flat Package"],
  plcc: ["ic", "PLCC", "Plastic Leaded Chip Carrier"],
  chip: ["chip", "標準晶片", "Std. Chip"],
  bare: ["chip", "裸晶片", "Bare Chip"],
  simple: ["ball", "簡易BGA", "Simple BGA"],
  bga: ["ball", "BGA", "Ball Grid Array"],
  perimeter: ["ball", "簡易倒裝晶片", "Simple FlipChip"],
  flip: ["ball", "倒裝晶片", "FlipChip"],
  "con-e": ["connector", "連接器E", "Con-E"],
  "con-nsew": ["connector", "連接器NSEW", "Con-NSEW"],
  "con-odd": ["connector", "異形連接器", "Odd Con"],
  special: ["special", "特殊形狀", "Special"],
  mark: ["special", "標記型", "AsMark"],
  quad: ["special", "特殊長方形", "Sp. Quad"]
};

function field(name, en, meaning, adjust, unit = "", key = "", example = "") {
  return {name, en, meaning, adjust, unit, key, example};
}

const x = field("外形尺寸X", "Body Size X", "機台基準方向下，元件左右的最大外形跨度。外伸引腳納入量測。", "用機構圖或游標卡尺確認 X 向外形。比設定值大就往上修，比設定值小就往下修。", "mm");
const y = field("外形尺寸Y", "Body Size Y", "機台基準方向下，元件上下的最大外形跨度。外伸引腳納入量測。", "確認相機方向後，填入 Y 向實測外形。轉了 90° 時，先對照形狀基準角度。", "mm");
const z = field("外形尺寸 元件厚度", "Body Size Z", "元件由頂面到底部的整體厚度，從側面量測。", "依零件規格圖或實測厚度修正，確認吸取及辨識高度。", "mm");
const rulerOffset = field("檢查線位置", "Ruler Offset", "從引腳末端往本體內側量到檢測線的位置。", "檢查線落在引腳尖端外側時，增大位置設定確認是否往內移。若壓到本體邊或腳根，往回減小。以機台的檢測線顯示確認。");
const rulerWidth = field("檢查線寬度", "Ruler Width", "用來量測引腳寬度與間距的檢測帶寬度設定。", "檢測帶跨到本體或背景時試縮小。亮帶斷裂時可小幅試加寬，並重測相鄰引腳是否仍能分開。");
const count = side => field("引腳根數" + side, "Lead Number " + side, "辨識影像 " + (side || "單") + " 側應出現的引腳數。", "依底視影像逐支數。若少一支，先確認是腳數設定錯誤，或實際引腳遭遮蔽、漏辨。", "根");
const pitch = side => field("引腳間距" + side, "Lead Pitch " + side, "相鄰兩支引腳中心到中心的距離。", "量測多個間距後取平均，依實際位置修正。只有一支引腳的一側，依機台該欄的有效狀態確認填法。", "mm");
const leadWidth = field("引腳寬度", "Lead Width", "沿引腳排列方向量得的單支引腳寬度。", "用封裝圖或校正後的影像確認。若影像看起來過寬，先檢查反射是否使兩腳黏在一起。", "mm");
const reflect = field("反光引腳長", "ReflectLL", "相機影像中，單支引腳反射出來的有效投影長度。", "先確認光源及檢測線位置，再比對穩定可見的反光區。亮段長於設定值就上修，短於設定值就下修。", "mm");
const body = [x, y, z];
const leads = [rulerOffset, rulerWidth, count(""), pitch(""), leadWidth, reflect];
const sotFields = [x, y, z, rulerOffset, rulerWidth, count("N"), count("S"), pitch("N"), pitch("S"), leadWidth, reflect]
  .map((item, i) => ({...item, key: "ABCDEFGHIJK"[i], example: ["1.600", "1.600", "0.500", "1", "3", "3", "3", "0.500", "0.500", "0.220", "0.280"][i]}));

const ballTotal = field("錫球總數", "Dot Amount", "元件底部實際存在的焊球總數。", "對照元件球位圖逐排清點，空球位不列入球數。", "顆");
const ballCount = side => field("錫球數" + side, "Dot Number " + side, "辨識影像 " + side + " 方向的球排數量欄位。", "依球位圖與相機方向填入。各排球數不同時，程式手冊指的是該方向球數最多的一排。", "顆");
const ballPitch = side => field("錫球間距" + side, "BGA Pitch " + side, "相鄰焊球的中心距。", "依球位圖修正，使用分方向欄位時分別核對 N 與 E。", "mm");
const ballDiameter = field("錫球直徑", "BGA Diameter", "焊球的直徑，供辨識演算法比對球體形狀。", "先核對規格與光源，再觀察影像球徑。若亮斑膨大或產生光暈，先處理照明或二值化。", "mm");
const ballShape = [ballTotal, ballCount("N"), ballCount("E")];
const electrode = field("電極尺寸", "Electrode Size", "晶片兩端可供相機辨識的金屬端子範圍。", "比對兩端金屬範圍與規格圖，優先取得兩端清楚、分離的影像。", "mm");

function setting(type, number, name, en, use, diagram, params, source, note = "", aliases = "") {
  const [group, label, englishType] = types[type];
  return {id: type + "-" + number, group, type, number, label, englishType, name, en, use, diagram, params, source, note, aliases};
}

const standard = [
  setting("sot", 0, "標準", "Normal", "小型電晶體、雙二極體與兩側有外伸引腳的小型封裝。先用相機影像確認兩側的引腳排列。", "sot", sotFields, "程式手冊 2-37、YSM20R 訓練手冊 2-5、機台截圖", "A–K 範例保留截圖中的 3＋3 腳設定。不同 SOT 料號請逐側清點並量測。圖中的 N／S 以示意方向呈現，機台須看相機影像及吸取角度。", "sot23 sot-23 sot-353 sot-363 電晶體 小信號"),
  setting("chip", 0, "標準", "Normal", "兩端金屬端子清楚的貼片電阻或 MLCC 電容。", "chip", [...body, electrode], "程式手冊 2.6", "", "0402 0603 電阻 電容 MLCC"),
  setting("ends", 0, "標準", "Normal", "兩端帶可見端子的片式二極體或小型盒狀元件。", "diode", [...body, leadWidth, reflect], "程式手冊 2.5、2.6", "", "SOD 二極體"),
  setting("sop", 0, "標準", "Normal", "外伸鷗翼腳分列兩側、兩側腳形與腳數相同的 IC。", "sop", [...body, ...leads], "程式手冊 2-37", "", "SOIC TSSOP SSOP"),
  setting("qfp", 0, "標準", "Normal", "四側均有外伸引腳的方形或長方形 IC，例如 LQFP。", "qfp", [...body, rulerOffset, rulerWidth, count("N"), count("E"), pitch(""), leadWidth, reflect, field("凸角遮罩", "Bumper Mask", "遮蔽封裝角落容易誤判為引腳的凸起。", "有凸角時按檢測線交點至遮蔽區的距離設定。一般無凸角的 QFP 依手冊設為 0。", "mm")], "程式手冊 2-38", "", "LQFP TQFP"),
  setting("simple", 0, "標準", "Normal", "規則排列、球數與位置可由矩陣表示的焊球封裝。", "bga", [...body, ...ballShape, ballPitch(""), ballDiameter], "程式手冊 2-39", "", "焊球 矩陣"),
  setting("bga", 0, "標準", "Normal", "以個別球位資料描述的 BGA，可處理設計上的空球位。", "bga-gap", [...body, ...ballShape, ballPitch("N"), ballPitch("E"), ballDiameter], "程式手冊 2-40", "球數和球位應一起對照規格圖。"),
  setting("con-e", 0, "標準", "Normal", "適用於辨識影像中只有 E 側（右側）具有同形引腳的連接器。", "connector-e", [], "程式手冊 2-19、2-41", "若零件有設計上的空腳位置，可查看異形連接器。", "單側引腳 接插件"),
  setting("con-nsew", 0, "標準", "Normal", "適用於四側都有引腳，各側可用一組腳形、腳數與間距描述的連接器。", "connector-nsew", [], "程式手冊 2-19、A-58～A-60", "若同一側有兩組不同腳形或間距，可比較特殊形狀的邊端引腳匹配。", "四側引腳 接插件"),
  setting("con-odd", 0, "標準", "Normal", "適用於原可用連接器E辨識、但 E 側引腳排列有設計空位的連接器。", "connector-odd", [], "程式手冊 2-19、A-60", "欄位名稱與缺腳起訖採語言包對照。完整欄位順序、編號起點與啟用條件，以對應機台畫面為準。", "缺腳 空腳位 不規則接插件"),
  setting("bare", 0, "標準", "Normal", "外輪廓清楚、沒有封膠外殼的裸晶粒。", "bare", body, "程式手冊 2.5、2.6", "", "晶粒 die")
];

// 名稱依繁體條目及語言資源鍵對照，解說依原廠手冊改寫。
const direction = [
  field("檢查對象", "Check Type", "比對檢查圓與對稱位置的平均亮度。", "標記區比對側亮選白，標記區比對側暗選黑。用相機畫面判斷亮暗。"),
  field("檢查角度", "Check Direction", "設定比對的方向數。", "只有 0°／180° 差異用兩方向。還需排除 90°／270° 時，確認零件及機台支援四方向。"),
  field("最小亮度差", "Min. Brightness Difference", "標記區與對照區須達到的亮度差。", "提高會加嚴判定。先記錄各方向的實測亮度差，再選能區分方向且保留批次變動空間的值。"),
  field("檢查圓直徑", "Direction Mark Diameter", "用來取樣亮度的圓形範圍。", "放大可涵蓋較大標記。背景或引腳混進來時縮小，讓圓圈留在穩定的標記區。", "mm"),
  field("檢查圓中心位置 X／Y", "Direction Mark Center X/Y", "由元件辨識中心到檢查圓中心的 X／Y 偏移。", "把圓心移到標記中央。先確認現場相機座標的正負方向，再分別微調 X、Y。", "mm")
];
const upside = [
  field("3σ界限值", "Threshold of 3-sigma", "檢查區域內的灰階變異界線。", "取多顆正常件和翻面件量測，界限放在兩群可分開的範圍。依異常件落在高端或低端選 NG 條件。"),
  field("平均值界限", "Threshold of Average", "亮度平均值的輔助判定條件。", "先取得正反面的平均值分布，確認平均值能輔助分開，再依機台顯示調整。"),
  field("判定區域尺寸X／Y", "Check-area Size X/Y", "用來比較正反面的取樣矩形。", "框住印字或可區分正反面的表面。若混入引腳、邊緣或吸嘴影像，縮小或重新移框。", "mm"),
  field("判定區域偏移有效", "Check-area Offset Enable", "控制是否使用檢查區域的偏移座標。", "辨識特徵偏離元件中心時啟用，以顯示框檢查定位。"),
  field("判定區域偏移量X／Y", "Check-area Offset X/Y", "取樣矩形中心相對元件中心的偏移。", "以辨識影像確認方向，逐軸移到可區別正反面的位置。", "mm"),
  field("NG判定條件", "NG Condition", "決定亮度變異落在界限哪側時報錯。", "翻面樣品的變異較大就選高側，較小就選低側。最後以翻面樣品驗證確實判退。")
];
const binary = field("自動2值化的方法", "Method of Auto Binarize", "以亮暗區分或已定義的端子面積分離物件。", "端子與背景對比清楚時先看亮度法。已知端子面積且其他區域反光少時，再比較面積法。");
const binaryAdjust = field("2值化級別補正", "Binary Level Correction", "修正自動二值化的判定結果，各辨識方式的尺度與方向可能不同。", "一次改一小格並比較擷取結果。亮區太大時選使其縮小的方向，亮區缺損時選使其恢復的方向。");
const extraLeads = field("多餘引腳檢查", "Excessive Lead Check", "比對實際擷取的引腳和定義數，檢出多出的引腳。", "具備功能時用合格件和錯料樣品測試。光暈誤判成多腳，先修正照明與檢測區。");
const retry = field("跟蹤重試", "Retry Trace", "首次輪廓擷取不完整時再搜尋。", "少量間歇漏抓可比較開啟後的結果與時間。反覆漏同一個位置時先調整光源、尺寸或形狀資料。");
const pitchCheck = field("間距檢查", "Check Pitch", "驗證端子或焊球之間的距離是否符合定義。", "需要確認排列時啟用。良品被判退先核對中心距、旋轉方向及擷取輪廓。");
const center = field("元件中心檢查方法", "Center Detection Algorithm", "依類型提供外接矩形、矩形頂點或重心等中心定義。", "依機台可選方式比較 XY 補正與首件位置。有倒角造成重心偏移時，測試輪廓定義允許的矩形中心。");
