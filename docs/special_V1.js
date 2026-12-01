const markerCenter = field("中央部檢查區域直徑", "Check Diameter", "用來計算元件中央平均亮度的圓形取樣範圍。", "取樣圓以元件中央可分辨正反面的區域為主。碰到端子或外緣時縮小。", "mm");
const allowedLength = field("引腳長度容許誤差", "Lead Length Tolerance", "容許量測到的引腳長度偏離定義值的幅度。", "減小會加嚴。先比較良品長度分布與缺陷樣品，確認異常仍會判退。", "mm");
const ballThreshold = field("錫球存在判定界限值", "Ball Exist Threshold Level", "白色基板條件下，供機台判定球區是否出現的門檻。", "同時看有球與空位的擷取結果。一格一格調到有球位置穩定、空位不誤抓。");
const noise = [
  field("外側／內側噪點消除", "Cut Outer/Inner Noise", "處理輪廓外側雜點或輪廓內部的斑點。", "先判斷雜點在哪一側，再只調對應項目。若小凸點被一起移除，降低處理程度。"),
  field("消除噪點的執行順序", "Noise Cut Order", "指定內外輪廓雜訊處理的先後。", "先從干擾辨識較明顯的一類測試，並比較實際凸點和孔洞的保留情形。")
];
const markAngle = [
  field("角度檢測方法", "Angle Detection Method", "以形狀主軸或選定直線求旋轉角。", "輪廓完整時先比較主軸，有清楚直邊且其他邊緣不規則時再比較直線。"),
  field("角度檢測線 N／S／W／E", "Angle Line N/S/W/E", "指定直線模式參與角度計算的邊。", "保留輪廓穩定的直邊。依手冊，全部不勾時會使用全部邊。對照本機版本確認。")
];
const shapePickup = field("檢查端子形狀", "Pickup by Terminal Shape", "決定以設定形狀或擷取面積定位端子。", "端子輪廓規則時比較形狀擷取。邊緣有缺口時，量測面積並比較面積擷取。");
const terminal = [
  field("端子寬度N／S", "Terminal Width N/S", "兩端各自的金屬區寬度。", "分開量測兩端。端子長度定為 0 且該模式支援圓形時，寬度欄填直徑。", "mm"),
  field("端子長度N／S", "Terminal Length N/S", "兩端各自的金屬區長度。", "矩形端子填實測長度。手冊所述的圓形端子模式填 0，配合寬度欄的直徑。", "mm"),
  field("檢出位置Y N／S", "Find PosY N/S", "元件中心到各端子重心的 Y 向偏移。", "先對照相機影像與原點定義，再分別填兩端的位置。", "mm")
];
const rootOrTip = field("引腳檢測位置", "Lead Search", "選擇用接近引腳根部或末端的特徵定位。", "比較根部與末端的清楚程度。反光或彎腳使其中一段不穩時，在試辨識中切換檢測位置。");
const rightAngle = field("直角匹配", "Right Angle Fitting", "依互相垂直的引腳排列擬合中心與角度。", "四側引腳大致正交且原判定角度跳動時，對照開關結果確認 R 補正。");
const leadFilter = field("引腳檢測濾波", "Lead Search Filter", "過濾可能被當成引腳的影像特徵。", "先確認亮帶分離。雜訊集中在引腳區時比較濾波設定，確認細腳仍能保留。");
const excessiveBall = field("多餘錫球檢查", "Excessive Ball Check", "檢查指定球位以外是否出現球狀物。", "啟用時用無多球樣品及異常樣品確認。誤判先核對球位圖、光源及二值化。");
const groupGeometry = field("引腳群組與尺寸", "Lead Groups", "把同一側不同間距、寬度或長度的引腳分開描述。", "依底視影像從第一組開始逐群點數與量測，再確認群組選到的位置。");

const special = [
  setting("chip", 1, "電極有缺少的晶片的識別", "Chamfer Lead", "一側電極帶可辨識缺角或倒角的晶片元件。", "chamfer", [
    field("缺少方向", "Chamfer Direction", "指定倒角或缺角的位置。", "從底視影像找出 NW、NE、SW、SE 中的實際方向，轉向後再測。")
  ], "程式手冊 A-21"),
  setting("chip", 2, "電極亮度檢查", "Check Lead Brightness", "兩端金屬電極清楚，且需要排除暗端子、誤認吸嘴或多吸的電阻與電容。", "chip-leads", [
    field("多個吸附檢查", "Check Many Adsorption", "檢查元件外是否多出其他邊緣。", "用正常單顆及可安全測試的多吸樣品驗證，避免把外部反光當成第二顆。"),
    field("元件識別亮度", "Comp. Intensity", "判定電極亮度是否足夠的界限。", "提高要求會加嚴。比較正常吸取、亮度偏低及只有吸嘴的影像後再調。"),
    field("檢查演算法", "Check Algorithm", "設定只驗亮度，或合併對稱、亮度差檢查。", "依端子實際對稱性選擇，先確認正常批次的變化量。"),
    field("梯形容許誤差", "Trapezoid Tolerance", "容許兩端擷取的電極寬度存在的相對差異。", "增加可放寬差異。手冊所述的 0 會停用這項比較，機台上先試辨識確認。", "%")
  ], "程式手冊 A-21～A-22"),
  setting("chip", 3, "方向判定", "Check Direction", "辨識面有可與對側區分的明暗極性標記。", "chip-mark", direction, "程式手冊 A-22"),
  setting("chip", 4, "中央部亮度檢查", "Check Center Brightness", "正反面中央區域灰階明顯不同的晶片元件。", "chip-center", [
    markerCenter,
    field("檢查界限值", "Check Threshold", "晶片中央平均亮度的判定門檻。", "以多顆良品和翻面件的亮度分布作為上下界參考。"),
    field("NG對象", "NG Type", "選擇亮度太低或太高時報錯。", "黑表示低於界限時報錯，白表示高於界限時報錯。用翻面件驗證。")
  ], "程式手冊 A-23"),
  setting("chip", 5, "重試電極中心檢測", "Retry Lead Center Search", "端子邊緣不均、第一次搜尋中心不穩的晶片元件。", "chip-leads", [
    field("角度補正", "Angle Correction", "選擇重新求得電極中心後是否補正角度。", "比較開關後的 R 補正與首件位置。若偏角主要來自實際歪吸，先處理吸取。")
  ], "程式手冊 A-23"),
  setting("chip", 8, "晶片陣列識別", "Chip Array", "兩側有成排小電極的排阻、排容。", "array", [
    field("檢查線位置", "Detection Line Position", "指定量測陣列電極的檢查帶落點。", "讓檢查帶切到每一個端子的獨立區域，避開本體。"),
    rulerWidth, count(""), pitch(""), leadWidth, reflect,
    field("引腳類型", "Lead Type", "辨識端子外型，凸出型或平坦型。", "對照封裝與底視相機影像選擇凸出或平坦。")
  ], "程式手冊 A-23～A-24", "", "排阻 排容"),
  setting("bare", 12, "尺寸匹配識別", "Size Fitting", "光澤不均或邊影影響外框擷取的裸晶粒。", "bare", body, "程式手冊 A-24", "依已量測的外形擬合輪廓。先確認目前的照明與影像邊緣。"),
  setting("simple", 1, "極性判定", "Check Polarity", "有指定存在或缺省球位作為方向特徵的規則 BGA。", "bga-polar", [
    field("極性判定用錫球的列號／行號", "Column/Row of Polarity Ball", "作為方向參考的單一球位。", "用機台的視圖方向找出行與列，對照廠商圖面及正常、反向樣品。"),
    field("極性判定位置是否有錫球", "Polarity Ball", "指定該處正常時應有球或應無球。", "依設計球位填有或無，再用正確和轉向的部品測試。")
  ], "程式手冊 A-25"),
  setting("simple", 3, "簡易白色BGA", "Simple White BGA", "淺色基板、規則等距球陣列，辨識重點是球數。", "bga-white", [ballTotal, ballThreshold], "程式手冊 A-26", "要逐球核對位置時，使用能匯入或編輯個別球位的辨識類型。"),
  setting("bga", 4, "白色BGA", "White BGA", "白色或亮色基板，需使用完整球位資料的 BGA。", "bga-white-gap", [ballThreshold], "程式手冊 A-26", "先核對已定義的實際球位。"),
  setting("bga", 7, "CGA識別", "CGA", "底部為柱狀端子陣列的封裝。", "cga", [excessiveBall, binaryAdjust], "程式手冊 A-26"),
  setting("perimeter", 1, "外周凸點識別", "Outside Bump Recognition", "辨識重點為周邊成列凸點的倒裝晶片。", "flip-ring", [
    pitchCheck, binary,
    field("凸點位置檢查", "Check Bump Position", "檢查擷取的凸點是否符合定義位置。", "啟用前先核對凸點排列及基準角度，用相機影像查看漏抓位置。"),
    binaryAdjust, retry, ...noise,
    field("對象類型", "Object Type", "選擇要擷取亮色或暗色物件。", "依二值化畫面確認凸點在背景中呈現亮或暗，再切換到對應模式。")
  ], "程式手冊 A-27"),
  setting("flip", 2, "簡易高速", "Simple High Speed", "可穩定追蹤凸點輪廓的不規則排列倒裝晶片。", "flip-random", noise, "程式手冊 A-27"),
  setting("ends", 3, "方向判定", "Check Direction", "辨識面有條紋或標記的二極體等兩端子零件。", "diode", direction, "程式手冊 A-28"),
  setting("ends", 10, "正反面判定", "Check Upside-Down", "兩端子且其中一面有可清楚辨別的印字或紋理。", "diode-face", upside, "程式手冊 A-28～A-29"),
  setting("sot", 4, "正反面判定", "Check Upside-Down", "有印字面可用來識別翻面的微型電晶體與 SOT 封裝。", "sot-face", upside, "程式手冊 A-29", "拒收翻面件與判別平面內 0°／180° 旋轉是不同檢查。", "翻面 sOT23"),
  setting("sop", 1, "邊端引腳匹配", "Side Lead Fitting", "兩側多引腳反光不均，標準辨識抓不齊的 SOP。", "sop", [extraLeads], "程式手冊 A-30"),
  setting("sop", 5, "正反面判定", "Check Upside-Down", "可用腳尖和腳根間距差異判定翻面的 SOP。", "sop-face", [
    field("腳尖與腳根差異", "Lead tip/base pitch", "正反兩面由相機看到的腳根與腳尖排列有所不同。", "在零件調整畫面比較正反件腳形及量測值。單視野與多視野相機的檢查方式依機台版本確認。")
  ], "程式手冊 A-30～A-31"),
  setting("sop", 6, "全部引腳的彎曲檢查", "Check Global Lead Bend", "要判定整排引腳側向偏斜的 SOP。", "sop-bend", [
    field("引腳彎曲角度容許值", "Lead Bend Tolerance", "允許整排引腳偏離預期方向的角度。", "角度允許值減小會更嚴。驗證一般生產變化以及實際彎腳件能否分開。", "°")
  ], "程式手冊 A-31"),
  setting("sop", 7, "引腳寬度極性判定", "Direction Check by Lead Width", "某一腳特別寬，可用來辨別極性的 SOP。", "sop-wide", [
    field("寬引腳位置 W／E", "Wide Lead Number W/E", "兩側寬腳的位置編號。", "以機台相機圖核對 W／E 及腳序。旋轉 180° 重測極性判定。")
  ], "程式手冊 A-31～A-32"),
  setting("qfp", 1, "邊端引腳匹配", "Side Lead Fitting", "四邊腳端反光不一致、需以邊端腳排列定位的 QFP。", "qfp-edge", [extraLeads], "程式手冊 A-32"),
  setting("qfp", 4, "引腳長度檢查", "Check Lead Length", "需要排查過短、過長或外伸量異常的 QFP。", "qfp-length", [reflect, allowedLength], "程式手冊 A-32～A-33"),
  setting("plcc", 1, "邊端引腳匹配", "Side Lead Fitting", "四邊為 J 形引腳，且反光不均的 PLCC。", "plcc", [rootOrTip, extraLeads, leadFilter, rightAngle], "程式手冊 A-33"),
  setting("plcc", 2, "NS基準識別", "NS Base Search", "W／E 側腳形不清楚，但 N／S 側可穩定辨識的 PLCC。", "plcc-ns", [rootOrTip, leadFilter, rightAngle], "程式手冊 A-33～A-34"),
  setting("plcc", 3, "WE基準識別", "WE Base Search", "N／S 側腳形不清楚，但 W／E 側可穩定辨識的 PLCC。", "plcc-we", [rootOrTip, leadFilter, rightAngle], "程式手冊 A-34"),
  setting("plcc", 4, "方向判定", "Check Direction", "有可在底部辨識的極性標記或方向特徵的 PLCC。", "plcc-mark", [rootOrTip, ...direction], "程式手冊 A-34"),
  setting("special", 1, "邊端引腳匹配", "Side Lead Fitting", "同側腳分兩組、腳寬或間距各不相同的特殊封裝。", "mixed", [groupGeometry, count(""), pitch(""), leadWidth, reflect, allowedLength, extraLeads], "程式手冊 A-35"),
  setting("special", 2, "長連接器識別", "Long Connector", "本體中央腳位被外殼、遮擋或吸取蓋影響，兩端仍可辨識的長型連接器。", "connector", [
    field("參與定位的引腳數", "Number of leads used at both ends", "設定長連接器兩端用來計算位置的引腳數。", "從左右端選清楚的引腳，確認選定的位置避開中央遮擋。", "根"), extraLeads
  ], "程式手冊 A-35", "", "接插件 接外掛程式 長型連接器"),
  setting("mark", 1, "標記線", "Mark Line", "外框局部缺損或超出視野，仍有穩定直邊可供定位的長方形元件。", "mark-line", [
    field("檢測方向", "Detection Direction", "指定使用哪個方向的外框直線。", "先測自動，若相機畫面只有固定方向的直邊清楚，再比較指定方向。"),
    field("右邊線偏移量／左邊線偏移量", "Right/Left Line Offset", "設定左右檢測線的落點。", "把線移離缺角或缺口。手冊此欄填 0 時使用相應辨識尺寸的四分之一。", "mm"),
    field("右中心偏移量／左中心偏移量", "Right/Left Center Offset", "定位時左右檢測區相對中心的偏移。", "依有效直邊範圍分別微調。手冊此欄填 0 時使用相應辨識尺寸的四分之一。", "mm")
  ], "程式手冊 A-36"),
  setting("mark", 2, "2對象", "2 Objects", "二值化後有兩個分離端子的零件，例如雙金屬端子的 T 形元件。", "mark-two", [
    binary, shapePickup,
    field("檢測角度", "Detection Angle", "選擇端子辨識是否檢查方向。", "依手冊，±90° 不判斷方向，±180° 會判斷方向。選擇前確認兩端是否有可辨別的差異。", "°"),
    field("尺寸檢查方法", "Method of Size Check", "指定尺寸基準為包含本體的外形或端子外接矩形。", "本體輪廓穩定時比較外形，只有端子反光清楚時比較端子外接尺寸。"),
    binaryAdjust, ...terminal
  ], "程式手冊 A-37～A-38", "用兩端子重心連線求角度。若兩端子重心偏斜，可比較 8 2對象(端子角度)。", "T字 T型"),
  setting("mark", 3, "4對象", "4 Objects", "四角各有一塊金屬端子的元件。", "mark-four", [
    field("端子寬度", "Terminal Width", "四角端子的寬度定義。", "依實際相機方向量測，確認四個端子能分開擷取。", "mm"),
    field("端子長度", "Terminal Length", "四角端子的長度定義。", "用規格圖或校正影像實測，再對照四角擷取位置。", "mm"),
    field("端子寬度檢查方向與檢查線偏移", "Dir of Terminal Width Check; Ruler Offset", "手冊此模式把這些欄位標示為未使用。", "保留原設定。若現場軟體有明確啟用顯示，再查對應版本說明。")
  ], "程式手冊 A-38～A-39"),
  setting("mark", 4, "通用", "General", "有三個以上金屬端子或不規則焊盤，需依端子圖定位的元件。", "mark-general", [
    pitchCheck, binary, binaryAdjust,
    field("端子位置檢查", "Check Terminal Position", "比對辨識到的端子與定義位置。", "啟用前先建立正確端子圖，並量測不同批次的位置分布。"),
    field("端子擷取演算法", "Terminal Pickup Algorithm", "選擇嚴格擷取或容許差同步類型。", "先用嚴格設定。端子總有部分漏抓時，先確認影像，再比較容許差模式與誤判結果。"),
    retry,
    field("最佳排列角度檢測", "Best Arrangement Angle Detection", "依端子排列選擇適用的角度擬合方式。", "比對對稱或偏心圖樣的實測結果，測試正常與反向角度。"),
    center,
    field("預設界限值", "Pre Threshold", "手冊此模式將這個欄位標示為未使用。", "保留原設定。")
  ], "程式手冊 A-39～A-40"),
  setting("mark", 6, "方向判定", "Check Direction", "單一清楚輪廓且有亮暗方向標記的元件，例如有三角標記的矩形。", "mark-triangle", [...markAngle, ...direction], "程式手冊 A-40", "", "三角形標記 極性"),
  setting("mark", 8, "2對象(端子角度)", "2 Objects (Angle of Terminal)", "有兩個端子，兩端重心連線偏斜，但端子本身各有可辨識直線邊緣。", "mark-angle", [
    binary, binaryAdjust,
    field("最大角度補正", "Max. Angle-Correction", "限制端子重心軸與端子直線所求角度之間的偏差。", "先量測兩種角度的差異。若合格件被排除，核對角度邊緣再小幅放寬並用錯向件測試。", "°"), ...terminal
  ], "程式手冊 A-41", "", "T字 T型"),
  setting("quad", 3, "方向判定", "Check Direction", "有可辨認方向標記的近長方形元件。", "quad-mark", [center, ...direction], "程式手冊 A-42"),
  setting("quad", 8, "遮罩元件", "Shield Frame", "有連續水平與垂直邊緣的金屬屏蔽框。", "shield", [binary, binaryAdjust], "程式手冊 A-43", "主要確認四邊的金屬帶能連續擷取。", "屏蔽框 EMI"),
  setting("quad", 10, "正反面判定", "Check Upside-Down", "兩面有明顯亮度變異差的長方形零件。", "quad-face", [center, ...upside], "程式手冊 A-43"),
  setting("quad", 11, "4角基準識別", "4 Corner Fitting", "四角附近各有可用直邊，部分整段外框不適合直接取輪廓的元件。", "quad-corners", [
    field("邊緣檢測起點", "Edge Detection Start Point", "從角落附近開始找直線的取樣位置。", "若框到缺角或毛邊，把起點移到平直區再觀察。"),
    field("邊緣檢測寬度", "Edge Detection Width", "每個角可用來求直線的檢測範圍。", "跨進毛邊或亮斑時縮窄。較短的直邊不足以定位時，沿平直區加寬。")
  ], "程式手冊 A-44")
];

const settings = [...standard, ...special];
