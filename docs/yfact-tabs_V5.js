const yfactTabs = [
  {id:"basic", title:"基本", page:43, chapter:"5.2", keys:"ABDA3 ABDA4 AAZ01 AAZ02 AAZ03 AAZ12 AAZ04 AAZ05 AAZ06 AAZ11 AAZ09 AAZ19 AAZ07 AAZ16 AAZ17 AAZ18", match:/^AAZ/, intro:"先決定辨識分類及供料方式，再查看吸附、貼裝與形狀欄位。"},
  {id:"pick", title:"吸附", page:54, chapter:"5.3", keys:"ABA01 ABA02 ABA03 ABA04 ABA05 ABA06 ABA07 ABA08 ABA09 ABA10 ABA11 ABA12 ABA13 ABA14 ABA15 ABA16 ABA18 ABA19 ABA22", match:/^ABA|^AAY75$/, intro:"吸附角度會改變元件進入辨識畫面時的基準方向。"},
  {id:"dip", title:"浸膠", page:57, chapter:"5.4", keys:"ABV20 ABV01 ABV02 ABV03 ABV04 ABV05 ABV06 ABV07 ABV08 ABV09 ABV10", match:/^ABV(?:[0123][0-9]|93)$/, intro:"安裝版也有「浸焊」與「針浸焊」文字。欄位依作業類型、裝置及頭別出現。"},
  {id:"mount", title:"貼裝", page:58, chapter:"5.5", keys:"ABB01 ABB02 ABB03 ABB04 ABB05 ABB06 ABB07 ABB08 ABB09 ABB10 ABB11 ABB12 ABA22", match:/^ABB/, intro:"部分真空、動作與速度設定和吸附頁共用。"},
  {id:"vision", title:"識別", page:59, chapter:"5.6", keys:"ABC01 ABC02 ABC03 ABC04 ABC05 ABC06 ABC16 ABC07 ABC19 ABC08 ABC09 ABC10 ABC17 ABC11 ABC12 ABC15 ABC14 ABC13 ABC18 ABC20 ABC21 ABC25 ABC26 ABC27 ABC28 ABC29", match:/^ABC|^AAY74$/, intro:"相機、光源與形狀共同決定影像。翹腳及三維欄位隨相機與選配顯示。"},
  {id:"shape", title:"形狀", page:61, chapter:"5.7", keys:"ABDA3 ABDA4 ABD85 ABDG8 ABD86 ABD07 ABD08 ABD09", match:/^ABD|^ADP|^ADY|^ADZ|^AEA|^AFE00$/, intro:"先選校正組、校正類型及演算法，再查看當前組合適用的形狀參數。"},
  {id:"tray", title:"托盤", page:66, chapter:"5.8", keys:"ABE01 ABE02 ABE03 ABE04 ABE05 ABE06 ABE07 ABE08 ABE09 ABE10 ABE11 ABE12 ABE13 ABE14 ABE15 ABE22 ABE16 ABE17 ABE18 ABE19 ABE20 ABE21", match:/^ABE|^ABV(?:5[1-9]|60|8[0-9]|9[0-2])$/, intro:"依料桿、固定托盤、交換載盤或晶圓供料顯示不同欄位。"},
  {id:"option", title:"選項", page:77, chapter:"5.9", keys:"ABF01 ABF02 ABF03 ABF04 ABF05", match:/^ABF(?:[0123][0-9]|[89][0-9])$/, intro:"替代料、群組與補正功能集中在此。其他方向辨別和測定項目依機型顯示。"},
  {id:"side", title:"側面視覺相機", page:80, chapter:"5.10", keys:"AAY53 AAY54 AAY55 AAY66", match:/^AAY56$/, intro:"適用已裝側面視覺相機且有啟用相應功能的機台。"},
  {id:"dispense", title:"點膠", page:81, chapter:"5.11", keys:"ABF51 ABF52 ABF53 ABF54 ABF55 ABF56 ABF57 ABF58 ABF59 ABF60", match:/^ABF(?:6[1-9]|7[0-4])$/, intro:"從點膠嘴、出膠量到圖樣基準、範圍與角度，按點膠選配顯示。"}
];

const yfactAssetSet = new Set(yfactAssets);
const yfactHelp = Object.create(null);
function yfactTopic(ids, meaning, adjust, image = "") {
  for (const id of ids.split(" ")) yfactHelp[id] = {meaning,adjust,image};
}
yfactTopic("ABC15","依機台配置提供的三維辨識或翹腳檢查項目。","核對實機的相機及選配設定，並使用已知樣品驗證檢測結果。");
yfactTopic("ABDA3 ABDA4","校正組是辨識的大類，校正類型對應腳位、端子或外形特徵。","先從相機的辨識面核對封裝，再選相符的類型。");
yfactTopic("AAZ01","選擇可吸住該元件的吸嘴。","依元件尺寸、吸附面和機台吸嘴表選擇，試吸後確認真空及姿態。");
yfactTopic("AAZ02 AAZ03","指定實際的供料形態及相容送料器。","核對料帶、料桿或托盤與送料器組態，再確認元件前進方向。");
yfactTopic("AAZ12 AAZ16 AAZ17 AAZ18","料帶進給距離、速度及捲盤或料帶規格。","依實際送料器及料帶規格填寫。進給異常先核對型號與送料間距。");
yfactTopic("AAZ04","辨識失敗後的零件處理方式。","依本機回收裝置與料件要求選擇，批量前確認落點。");
yfactTopic("AAZ05","吸附或供料失敗後的重試設定。","先排除送料及真空原因，再在現行工藝允許範圍內確認重試行為。");
yfactTopic("AAZ11 AAZ09 AAZ07","連結元件資料庫、資訊庫或固定元件的設定。","對照實際料號、封裝與機型，避免取用到方向或腳距不同的元件資料。");
yfactTopic("ABA01 ABA02","設定送料器安裝位與座標取得方式。","核對實際站位。料帶通常依機台自動定位，托盤或料桿按示教條件確認。");
yfactTopic("ABA03 ABA04","吸嘴吸附位置的 X、Y 座標。","在吸附示教畫面核對元件吸附面與基準。一次微調一軸，再確認實際落點。");
yfactTopic("ABA05","吸附時貼裝頭的旋轉角度，影響零件在辨識影像的基準方向。","固定反向的單側引腳連接器，調整吸附角度使影像引腳朝 E 側。以試辨識及首件核對。","parts_pick_1");
yfactTopic("ABA06 ABB01 ABV05 ABV15","分別設定吸附、貼裝或浸膠工序的下降高度。","參考原機台示教值、基準面及工藝規格。用對應高度示教核對，避免壓到元件、板面或裝置。");
yfactTopic("ABA07 ABB02 ABV06 ABV16","該工序在設定位置的等待時間。","先確認吸附、釋放或浸膠是否穩定，再依工藝與實際動作調整。");
yfactTopic("ABA08 ABA09 ABB03 ABB04 ABV04 ABV08","該工序或 XY 軸的動作速度。","依送料器、頭別及元件規格核對。掉件或位置不穩時先確認吸嘴、真空及姿態。");
yfactTopic("ABA10 ABB05 ABA11 ABB06","吸附與貼裝時的真空檢查方式及判定條件。","以良品、漏吸和帶回樣本驗證。真空不穩時先檢查吸嘴、吸附面與密封。");
yfactTopic("ABA12 ABA13 ABA14 ABA15 ABA16 ABB07 ABB08 ABB09 ABB10 ABV03 ABV07","設定各軸的動作時機、順序或軸停止選項。","確認使用的頭別、吸附或貼裝運動方式，再檢查單步動作。");
yfactTopic("ABA18 ABA19 ABB11 ABB12 ABV09 ABV10","控制接觸製程的負荷，目標負荷依支援頭別啟用。","依對應頭別校正、零件耐受規格與工藝文件設定。");
yfactTopic("ABA22","吸嘴接觸面相對基準的偏移量。","先以機台標準測量方式確認接觸點與符號，再做單項補償。");
yfactTopic("ABV20 ABV21 ABV01","選擇浸焊或針浸焊動作與實際裝置。","先核對工序和已安裝裝置，再設定下降、等待與上升欄位。");
yfactTopic("ABV02","浸焊流程中的識別檢查項目。","依當前軟體選項核對在什麼時點檢查，再比較正常樣品的流程結果。");
yfactTopic("ABC01 ABC02 ABC03 AAY74","選擇可用的識別裝置、光學方式或相機。","依頭別、零件尺寸、可見特徵及機台硬體確認。換相機後核對取景範圍與辨識結果。");
yfactTopic("ABC04 ABC05 ABC06 ABC16 ABC07 ABC36 ABC37 ABC38","使用主光、同軸光或側光，並調整照明級別。","一次調一項。亮區黏合或過曝時先減弱相應光源，端子對比太低時再測合適光源。");
yfactTopic("ABC19 ABC08","決定灰階影像分界的自動或手動設定。","在亮區模式用原圖與二值化圖對照。白區太大可試提高界限，太小可試降低。各演算法用法不同。");
yfactTopic("ABC09","辨識尺寸允許偏離元件資料的範圍。","優先核對實測尺寸及影像邊緣。增加可放寬，變更後用已知良品及異常樣品重測。");
yfactTopic("ABC10","指定擷取引腳的搜尋範圍。","端子超出框時移動或擴大。出現背景反光誤抓時縮回，並確保正常件端子全部在框內。");
yfactTopic("ABC11","元件形狀資料在辨識影像中的基準角度。","先核對吸附角度與定義外形。固定方向或混向來料，分別驗證角度補正及首件。");
yfactTopic("ABC12","用亮度判斷擷取結果是否為有效零件。","測正常元件、偏暗影像與只有吸嘴的畫面，再決定能分開兩者的界限。");
yfactTopic("ABC14 ABC13 ABC18 ABC20","量測接腳或錫球是否偏離參考平面，另有檢查線及靈敏度設定。","先確認相機和選配，核對良品的量測分布與翹腳樣品，再按品質規格設定。");
yfactTopic("ABC21 ABC25 ABC26 ABC27 ABC28 ABC29","指定三維檢查模式、影像界限或照明條件。","按配備與零件類型選擇，確認正常亮區可取樣，再以異常樣品驗證。");
yfactTopic("ABD85 ABDG8 ABD86","演算法與基準校正類型控制形狀頁顯示的欄位。編輯模式會影響可編輯的欄位。","依辨識特徵選擇。切換簡易與詳細之前備份元件資料，並逐項復核帶入值。");
yfactTopic("ABD07 ABD08 ABD09","元件在辨識基準下的 X、Y 外形跨度及整體厚度。","用機構圖或實測尺寸。外伸引腳依封裝定義納入外形，輸入前確認相機方位。");
yfactTopic("ABD70 ABD71 ABD72 ABD73 ABD74 ABD75 ADY52 ADY53 ADY54","檢查線的位置和寬度控制取樣帶在哪裡、覆蓋多少反光區。","先在試辨識把取樣帶移到穩定反光的引腳段。擦到本體或背景時縮窄，反光斷裂時小幅試加寬。對照所選封裝的圖例。");
yfactTopic("ADY63","依定義的端子或外形特徵找出最吻合的旋轉角度。","有不對稱特徵且方向可能混合時，逐一測試正向、反向和異常樣品。確認辨識角度及貼裝方向。","parts_algo_AsMark_04");
yfactTopic("ADY34 ADY35 ADY37 ADY38 ADY60","設定判定區域的偏移、涵蓋尺寸及偏移啟用狀態。","框住判定所需特徵並預留定位偏差。遇到鄰近反光誤判時縮小或調整區域位置。");
yfactTopic("ADY55 ADY56 ADY57 ADY58","指定哪些方向的邊緣提供角度計算資料。","選邊緣清楚且穩定的一側，對照同批元件的角度結果。");
yfactTopic("ABE01 ABE04 ABE05 ABE10 ABE11","當前供料方向的元件個數或托盤排列數。","按實物逐列清點，再核對行列方向與原點。");
yfactTopic("ABE06 ABE07 ABE12 ABE13 ABE21","相鄰元件位置或托盤位置之間的間距。","從規格或多個中心距取得可靠平均值，再在示教中驗證遠端位置。");
yfactTopic("ABE02 ABE08 ABE09 ABE14 ABE15 ABE18 ABE19 ABE20","設定從哪個序號、元件位置或載盤起始運行。","對照實物位置與機台編號方向。換盤時確認目前位置是否須重新設定。");
yfactTopic("ABE22","托盤在高度方向的尺寸設定。","依托盤規格及機台的高度基準核對，調整後確認吸附高度及干涉。");
yfactTopic("ABE03","計數到達末端時是否停止供料。","和剩餘元件數、換盤策略一起核對，測試末端與復歸起點。");
yfactTopic("ABF01 ABF02","指定替代元件或將元件編入群組。","確認替代料的規格、封裝與方向，再核對分組後的貼裝次序。");
yfactTopic("ABF03 ABF04","設定是否納入程式排列，以及特殊裝置的對應號碼。","依實際裝置與既有作業流程確認。");
yfactTopic("ABF05","使用吸附位置補正的設定。","確認本機所用的補正方式與影像定位資料，再比較實際吸附位置。");
yfactTopic("ABF12 ABF13 ABF14 ABF15","安裝版語言包列有供料方向判定、重試與辨別失敗動作。","先核對對應機型、選配與動作選項。單憑這些欄名尚無法確認反向後會執行 180° 補正。");
yfactTopic("AAY53 AAY54 AAY55 AAY66","使用側面影像檢查厚度、帶回或翻轉。","先確認機台支援的檢查型式。用正常與異常樣品確認厚度與側面形狀的差異。");
yfactTopic("ABF51 ABF52 ABF53","選擇使用的點膠嘴及單點出膠條件。","依膠材、嘴徑、點膠工藝規格核對，使用試片確認膠點外形。");
yfactTopic("ABF54 ABF55 ABF56 ABF57 ABF58 ABF59 ABF60","指定點膠圖樣的原點、範圍、點數及旋轉角度。","對照板上焊墊及元件方向，先在試片驗證位置與點數。");

function yfactHelpFile(stem) {
  return stem && yfactAssetSet.has(stem + "_V5.jpg") ? stem + "_V5.jpg" : "";
}

function yfactField(id, tab, isOrdered) {
  const name = yfactResources[id];
  if (!name) return null;
  const info = yfactHelp[id] || {};
  return {
    id, name, en:"",
    meaning:info.meaning || "本機語言包登錄的「" + name + "」欄位。",
    adjust:info.adjust || "先在相同軟體版本與機台組態核對說明、單位及啟用條件，再依既有元件資料比較。",
    source:isOrdered ? "P-Tool 手冊 " + tab.chapter + "、本機繁體語言包" : "本機繁體語言包 " + id,
    caution:isOrdered ? "" : "此處依資源編號核對名稱。是否顯示與畫面順序以實機為準。",
    yfactImage:yfactHelpFile(info.image || "")
  };
}

function yfactTabFields(tab) {
  const ids = tab.keys.split(" ");
  return {
    ordered:ids.map(id => yfactField(id,tab,true)).filter(Boolean),
    extra:Object.keys(yfactResources).filter(id => tab.match.test(id) && !ids.includes(id)).map(id => yfactField(id,tab,false)).filter(Boolean)
  };
}

function yfactSettingIllustration(item, param) {
  const known = yfactAlgorithms.find(([id]) => id === item.id);
  if (!known) return "";
  const [, , , family, file] = known;
  if (!param) return file;
  const grouped = param.name.match(/([NSEW][12])$/);
  const code = item.number ? "_" + String(item.number).padStart(2,"0") : "";
  const stem = "parts_shape_" + family;
  const term = param.en || "";
  const name = param.name;
  const side = name.match(/([NSEW])$/)?.[1] || "";
  let candidates = [];
  if (grouped) candidates.push(stem + code + "_" + grouped[1]);
  if (/Body Size X|外形尺寸X/.test(term + " " + name)) candidates.push(stem + "_size_x", stem + code + "_size", stem + "_size");
  if (/Body Size Y|外形尺寸Y/.test(term + " " + name)) candidates.push(stem + "_size_y", stem + code + "_size", stem + "_size");
  if (/Body Size Z|元件厚度/.test(term + " " + name)) candidates.push(stem + "_size_z", stem + code + "_size", stem + "_size");
  if (/檢查線|Ruler/.test(name + " " + term)) candidates.push(stem + "_ruler");
  if (/引腳|Lead |ReflectLL/.test(name + " " + term)) candidates.push(stem + "_lead" + side, stem + "_lead");
  if (/角度|方向|Direction/.test(name)) candidates.push(stem + code + "_AngleLine" + side);
  if (item.id === "mark-2") {
    if (/端子長度/.test(name)) candidates.push(stem + "_02_len" + side);
    if (/端子寬度/.test(name)) candidates.push(stem + "_02_wid" + side);
    if (/檢查位置Y/.test(name)) candidates.push(stem + "_02_posY" + side);
  }
  if (/(錫球|BGA端子).*(間距)/.test(name)) candidates.push(stem + "_pitch");
  if (/(錫球|BGA端子).*(數)/.test(name)) candidates.push(stem + "_dotnum");
  return candidates.map(yfactHelpFile).find(Boolean) || "";
}
