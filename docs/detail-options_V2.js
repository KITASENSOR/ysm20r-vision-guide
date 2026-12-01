const ballExtras = [
  detailField("ball-bin", "balls", "2值化級別校正", "完整 BGA 的白色區域面積校正，和一般灰階閾值分開。", "手冊的 BGA 範例中，白色區域比球體實際面積大時可試正值。用檢測線畫面核對白區，改完再驗證空球位置。", {kind:"threshold"}, {source:"程式手冊 2-40、2-66～2-67"}),
  ...["列", "行"].map((label,index) => detailField("polarity-ball-" + index, "balls", "極性判定用錫球的" + label + "號", "用來判定方向的球位" + label + "編號。", "依相機方向核對球位圖與列、行編號，再以正常與轉向樣品驗證。", {kind:"ballgrid",mode:index ? "row" : "column"}, {source:"程式手冊 A-25", applies:"簡易BGA 1 極性判定"})),
  detailField("ball-position", "balls", "錫球位置No.", "用來識別個別球位資料的欄位。空位、位置和排列依元件球位圖。", "在球位編輯畫面點選對應位置，核對預覽中的方向及位置。欄位編碼格式以機台顯示確認。", {kind:"ballgrid",mode:"point"}, {source:"程式手冊 2-63～2-68 提供球位編輯原理", caution:packageOnly}),
  detailField("ball-number", "balls", "錫球號碼", "指向一顆錫球的識別編號。", "先對照機台球位表與相機圖。版本未確認前，保留現有的編號規則。", {kind:"ballgrid",mode:"point"}, {caution:packageOnly}),
  detailField("ball-threshold", "balls", "有錫球界限值", "白色基板演算法用來辨識有球位置的界限。", "同時用球位和空位比較擷取結果，一格一格調到有球可分離、空位不誤抓。", {kind:"ballgrid",mode:"threshold"}, {source:"程式手冊 A-26"}),
  detailField("ball-roundness", "balls", "變形度下限值", "BGA 錫球變形度檢查的判定下限欄位。", noSettingChange, {kind:"ballgrid",mode:"roundness"}, {source:"程式手冊 A-60 列出演算法", caution:"數值算法及單位尚待對應版手冊確認。"}),
  ...["元件內部","元件外部"].map((label,index) => detailField("noise-cut-" + index,"balls",label + "噪點消除數","抑制" + label + "的影像噪點。", "噪點影響輪廓時逐級比較。若端子小亮點或有效孔洞也被消除，回調並比對影像。", {kind:"noise", mode:index ? "outer" : "inner"}, {source:"程式手冊 A-27"})),
  detailField("noise-order", "balls", "噪點消除優先順序", "決定先處理元件輪廓內部或外部雜點。", "先辨認雜點主要在輪廓哪一側，再切換比對實際凸點與可用輪廓。", {kind:"noise",mode:"order"}, {source:"程式手冊 A-27", alias:"排除干擾優先順序"})
];

const componentRules = [
  detailField("lead-position-tolerance", "rules", "引腳位置容許誤差", "引腳位置檢查的偏差容許欄位。", "先量測良品腳位偏差與疑似偏腳。縮小通常會收緊容許範圍，實際量測基準及有效範圍依本機相機圖與對應版說明確認。", {kind:"lead",mode:"deviation",side:"E"}, {source:"程式手冊 2-89、A-59 列出適用演算法", applies:"SOP 8 引腳位置檢查", unit:"mm", caution:packageOnly}),
  detailField("side-lead-count", "rules", "檢查邊端引腳數", "長連接器兩端各採用多少根引腳來定位。", "以兩端連續且清楚的引腳為基準，增加時確認沒有納入中央遮擋區。", {kind:"lead",mode:"edges",side:"N"}, {source:"程式手冊 A-35", applies:"特殊形狀 2 長連接器識別", unit:"根"}),
  detailField("lead-length-tolerance", "rules", "引腳長度容許誤差", "由排端引腳尖端定參考線，再檢查其他腳尖離這條線的距離。", "先確認排端腳本身可作參考。減小允許偏離會加嚴，同時用正常件與引腳過長、過短樣品測試。", {kind:"lead",mode:"deviation",side:"N"}, {source:"程式手冊 A-32、A-35", unit:"mm"}),
  ...["W", "E"].map(side => detailField("wide-lead-" + side,"rules","寬引腳位置 " + side, side + " 側用於偵測極性的寬腳排序位置。", "由機台指定端數腳。該側沒有寬腳按手冊填 0；兩側皆為 0 時不檢查方向。用反向樣品驗證。", {kind:"lead",side,mode:"wide"}, {source:"程式手冊 A-31", applies:"SOP 7 引腳寬度極性判定"})),
  detailField("lead-search", "rules", "引腳檢測", "以腳尖或腳根的特徵作為定位參考。", "比較兩處反射輪廓，再選擇清楚且一致的位置。每次切換後核對 XY 與角度補正。", {kind:"lead",side:"N",mode:"tip-root"}, {source:"程式手冊 A-33"}),
  detailField("lead-filter", "rules", "過濾次數", "PLCC 邊端引腳檢測中用於排除其他影像物件的設定。", "先比較過濾選項。誤抓背景時可試啟用，細引腳失去辨識時回到原設定並檢查光源。", {kind:"noise",mode:"outer"}, {source:"程式手冊 A-33"}),
  detailField("right-angle", "rules", "正交度提取", "擷取相鄰側的邊端引腳時，可優先使用兩側互相垂直的特徵。", "相鄰兩排接近直角、單側有反光變化時比較啟用前後的位置與角度。", {kind:"corner",mode:"right"}, {source:"程式手冊 A-33"}),
  detailField("corner-mask", "rules", "緩衝墊屏蔽", "排除 QFP 角落凸起被辨識成引腳的範圍。", "有凸角時用兩條檢測線的交點定位遮蔽範圍，確認遮罩只蓋到凸角。一般無凸角的 QFP 按手冊設為 0。", {kind:"corner",mode:"mask"}, {source:"程式手冊 2-38", unit:"mm"}),
  ...["開始","結束"].map((label,index) => detailField("mask-boundary-" + index,"rules","緩衝墊屏蔽" + label + "偏移量","角落遮蔽範圍的" + label + "端。", "對照遮罩疊圖確認端點；只遮角落干擾，保留真實引腳。單位與原點依機台版面。", {kind:"corner",mode:index ? "mask-end" : "mask-start"}, {source:"程式手冊 2-38 提供角落遮蔽原理", caution:packageOnly})),
  detailField("direction-angle", "rules", "角度檢查方法", "標記型方向判定可用主軸或指定直邊取得角度。", "輪廓穩定先比較主軸；一側輪廓不規則但其他邊清楚時，試用直線並挑選有效邊。", {kind:"rotation"}, {source:"程式手冊 A-40", applies:"標記型 6 方向判定"}),
  ...sides.map(side => detailField("direction-line-" + side,"rules","角度對象邊（" + side + "）","直線角度檢查使用的 " + side + " 側邊。", "勾選能穩定擷取的直邊。手冊此組合中全部未勾選時會使用全部邊，再以機台顯示確認。", {kind:"endpoint",side,mode:"edge"}, {source:"程式手冊 A-40", applies:"標記型 6 方向判定"})),
  ...[[1, "右邊線","X"],[1,"右中心線","Y"],[-1,"左邊線","X"],[-1,"左中心線","Y"]].map(([sign,label,axis],i) =>
    detailField("mark-line-offset-" + i,"rules",label + "偏移量","標記線辨識中，從參考位置到" + label + "的偏移量。", "把檢查線移到仍平直、可擷取的區域。手冊此欄填 0 時以對應 " + axis + " 向辨識尺寸的四分之一計算。", {kind:"mark-line",axis,sign}, {unit:"mm", source:"程式手冊 A-36～A-37", applies:"標記型 1 標記線"})),
  ...["X","Y"].map(axis => detailField("mark-circle-" + axis,"rules","檢查圓中心位置 " + axis,"從元件中心到方向取樣圓心的 " + axis + " 向偏移。", positionCheck + " 取樣圓須落在穩定的亮暗標記內。", {kind:"mark",mode:"center",axis}, {unit:"mm",source:"程式手冊 A-22、A-34、A-40～A-42", applies:"方向判定"})),
  ...["X","Y"].flatMap(axis => [
    detailField("face-area-size-" + axis,"rules","判定區域尺寸" + axis,"正反面亮度取樣區的 " + axis + " 向大小。", "把印字或有辨識力的紋理完整框入，碰到腳位或元件邊界就縮小後重測。", {kind:"sample",mode:"size",axis}, {unit:"mm",source:"程式手冊 A-28～A-29、A-43"}),
    detailField("face-area-offset-" + axis,"rules","判定區域偏移量" + axis,"正反面檢查矩形中心相對元件中心的 " + axis + " 向位移。", "先確認「判定區域偏移有效」已啟用，再移到能區分正反面的區域。調整方向以機台座標為準。", {kind:"sample",mode:"offset",axis}, {unit:"mm", source:"程式手冊 A-28～A-29、A-43"})
  ]),
  detailField("face-average", "rules", "判定用平均亮度界限值", "雙端子與微型 Tr／SOT 正反面判定中，平均亮度可作為亮度分散判定的輔助條件。", "先取樣正常與翻面零件，再調整可分隔兩群的門檻。手冊描述的平均亮度輔助條件用於分散判定，切換模式後要重新驗證。", {kind:"threshold",mode:"mean"}, {source:"程式手冊 A-28～A-29"}),
  detailField("face-sigma", "rules", "判定用3σ界限值", "判定區內灰階變動程度的比較門檻。", "量測多顆正常與翻面件的分散程度，選在能分隔兩群的區間，依異常落在高端或低端選擇判定條件。", {kind:"threshold",mode:"sigma"}, {source:"程式手冊 A-28～A-29、A-43"}),
  detailField("face-offset-on", "rules", "判定區域偏移有效", "啟用指定的判定矩形位移。", "有效特徵偏離中心時啟用並移框。保持置中即可分辨正反面時，可保留置中配置。", {kind:"sample",mode:"offset"}, {source:"程式手冊 A-28～A-29、A-43"}),
  ...["開始","寬度"].map((label,index) => detailField("corner-edge-" + index,"rules","邊緣檢查" + (index ? label : "開始位置"),index ? "角落用來取直線的檢測寬度。" : "角落起點往內的邊緣取樣位置。","確認取樣窗位於直線，不跨進缺口、圓角或反光斑。邊緣夠長時可比較更寬的檢測窗。", {kind:"corner",mode:index ? "width" : "start"}, {unit:"mm",source:"程式手冊 A-44", applies:"特殊長方形 11 4角基準識別"})),
  ...["X","Y"].map(axis => detailField("rectangle-" + axis,"rules","矩形尺寸" + axis,"四角定位設定所參照的 " + axis + " 向矩形大小。", "依欲擬合的矩形實測，並核對四角檢測線是否落在穩定直邊。", {kind:"size",axis}, {unit:"mm",source:"程式手冊 A-44", applies:"特殊長方形 11 4角基準識別"})),
  detailField("auto-threshold", "rules", "自動決定界限值", "讓支援的晶片辨識自動選擇灰階分界。", "先比較良品影像在自動或既有設定下能否分開端子。若亮區常受反光影響，先調照明再測。", {kind:"threshold"}, {source:"程式手冊 2-34～2-35"}),
  detailField("coplane-tolerance", "rules", "翹腳容許值", "允許引腳偏離參考平面的程度。", "先確認相機及校正程序支援翹腳檢查。將容許值設於合格件與異常件量測分布之間，減小會加嚴。", {kind:"coplane"}, {unit:"微米", source:"程式手冊第 3 章、A-58", applies:"支援翹腳檢查的相機與元件"}),
  detailField("coplane-ruler", "rules", "翹腳檢查線位置", "翹腳量測在影像中的取樣位置。", "移至穩定引腳區並比較良品的量測分布。具體軸向及級距依相機與版本確認。", {kind:"coplane",mode:"line"}, {caution:packageOnly}),
  detailField("coplane-sensitivity", "rules", "翹腳檢查靈敏度", "影像量測翹腳用的靈敏度設定。", "用正常件和已知異常件比較。確認誤報、漏報及有效量測區，具體值依機台說明。", {kind:"coplane",mode:"sensitivity"}, {caution:packageOnly}),
  detailField("coplane-3d", "rules", "3D 共面度容許值", "三維檢查中，允許量測點偏離參考平面的範圍。", "先取得穩定三維量測，再按零件品質規格設定容許值。減小會加嚴，以良品及異常樣品確認。", {kind:"coplane"}, {unit:"微米",source:"程式手冊 A-58 列出三維檢查參數", applies:"支援三維共面度檢查的組合"}),
  ...["3D 主照明級別","3D 同軸照明級別","3D 側面照明級別","3D主 同軸照明級別"].map((name,i) =>
    detailField("3d-light-" + i,"rules",name,"三維量測影像的" + ["主光","同軸光","側光","主段同軸光"][i] + "設定。","先確認機台使用的量測階段，再將光源逐項比較。訊號太弱可加強，過曝則降低。", {kind:"illum",mode:["main","coax","side","coax"][i]}, {source:"程式手冊 A-58", caution:packageOnly})),
  ...["3D 界限值","3D主 界限值","3D 亮點部面積","3D主 亮點部面積"].map((name,i) =>
    detailField("3d-level-" + i,"rules",name,i < 2 ? "三維辨識影像的亮度分界。" : "三維取樣所用的亮區面積百分比欄位。","用機台的取樣畫面確認有效亮區。比較調整前後的量測分布，具體範圍及數值方向依目前相機模式確認。", {kind:"threshold",mode:i < 2 ? "level" : "area"}, {unit:i < 2 ? "" : "%",source:"程式手冊 A-58",caution:packageOnly}))
];
