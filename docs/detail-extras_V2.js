const extraFields = [
  ...["N", "S"].flatMap(side => [
    detailField("asmark-width-" + side, "pads", "端子寬度 " + side, "兩對象模式中 " + side + " 側端子的寬度。當此模式用長度 0 定義圓形端子時，寬度為直徑。", "分別量測兩端。核對形狀擷取結果，端子寬度以實物與校正後影像為準。", {kind:"pad",side,mode:"width"}, {unit:"mm",source:"程式手冊 A-38、A-41",applies:"標記型 2、8"}),
    detailField("asmark-length-" + side, "pads", "端子長度 " + side, "兩對象模式中 " + side + " 側端子的長度。", "矩形用實際長度；圓形端子在手冊所述的兩對象模式填 0，直徑填到寬度。", {kind:"pad",side,mode:"length"}, {unit:"mm",source:"程式手冊 A-38、A-41",applies:"標記型 2、8"})
  ]),
  detailField("mark-four-dir", "pads", "端子寬度檢查方向", "四對象的端子寬度方向欄位。手冊將它標為未使用。", "在此手冊版本維持原設定。其他版本若有生效畫面，依該版說明調整。", {kind:"endpoint",mode:"edge",side:"N"}, {source:"程式手冊 A-39",applies:"標記型 3 4對象"}),
  ...[["N/W","N"],["S/E","S"]].map(([label,side],i) => detailField("mark-four-ruler-" + i,"pads","檢查線位置 " + label,"四對象的檢查線偏移欄位。手冊將它標為未使用。","維持原設定。可用的檢查方式以對應軟體版本確認。", {kind:"lead",side,mode:"ruler"}, {source:"程式手冊 A-39",applies:"標記型 3 4對象"})),
  detailField("pre-threshold", "rules", "預執行時的下限值", "標記型通用演算法的預先判定欄位。手冊將它標為未使用。", "在此模式保留原設定。若需調整影像分界，先查正在使用的自動二值化或元件界限值。", {kind:"threshold"}, {source:"程式手冊 A-40",applies:"標記型 4 通用"}),
  detailField("terminal-choice", "rules", "端子提取方法", "指定端子提取時使用嚴格比對或容許差同步。", "先排除光暈與端子資料錯誤，依手冊通常先用嚴格設定。小端子仍漏辨時，再比較另一模式能否提取且能拒收錯料。", {kind:"pad",side:"N",mode:"groups"}, {source:"程式手冊 A-39",applies:"標記型 4 通用"}),
  detailField("max-angle", "rules", "最大角度校正量", "兩對象端子角度中，允許端子重心軸與端子直邊方向有多大差異。", "先實測端子中心連線與直邊角度。若良品常被卡在上限，先查輪廓，再小幅調整上限並用錯向件測試。", {kind:"rotation"}, {unit:"°",source:"程式手冊 A-41",applies:"標記型 8 2對象（端子角度）",alias:"最大角度補正"}),
  detailField("pin-extra", "rules", "多餘插針檢查", "檢查預期位置之外是否有額外插針的欄位。", "先核對料號的插針資料與點位。若有支援此功能，以正確零件與多一支插針的已知樣品檢查判定。", {kind:"lead",side:"N",mode:"count"}, {source:"程式手冊 A-60 列出插入式元件演算法",caution:packageOnly}),
  ...["X","Y"].map(axis => detailField("pin-offset-" + axis,"rules","插針座標偏移量" + axis,"插針參考位置的 " + axis + " 向座標差。",positionCheck,{kind:"offset",axis},{unit:"mm",source:"程式手冊 A-60 列出演算法",caution:packageOnly})),
  detailField("pin-tolerance", "rules", "插針彎曲容許值", "插針偏離預期位置的容許欄位。", "先確認機台的原點及測量基準。比較良品和已知彎曲件，減小容許值會收緊判定，範圍以當前軟體版為準。", {kind:"lead",side:"N",mode:"deviation"}, {unit:"mm",source:"程式手冊 A-60 列出演算法",caution:packageOnly}),
  detailField("pin-match", "rules", "插針吻合度", "插針與預期位置吻合情形的百分比欄位。", noSettingChange, {kind:"lead",side:"N",mode:"count"}, {unit:"%",source:"程式手冊 A-60 列出演算法",caution:packageOnly}),
  detailField("check-data-side", "rules", "檢查資料方向", "顯示檢查資料對應的方向欄位。", "核對機台的底視影像方位與所選資料列。確認資料組合和生效演算法前維持原值。", {kind:"endpoint",side:"N",mode:"edge"}, {caution:packageOnly}),
  detailField("check-data-lead-group", "rules", "檢查資料引腳組", "指定參與檢查的引腳資料組欄位。", "依相機畫面核對組號與引腳數。調整前確認該檢查使用第幾組。", {kind:"lead",side:"N",mode:"groups"}, {caution:packageOnly}),
  detailField("ball-search-retry", "balls", "錫球檢查重試", "錫球未成功擷取時的再搜尋設定欄位。", "先查漏抓的球位、光源及二值化。確認功能可用後比較重試是否改善漏辨，以及是否帶來誤抓。", {kind:"ballgrid",mode:"point"}, {caution:packageOnly}),
  detailField("ball-remove-highlight", "balls", "亮點消除", "與強反光亮點處理有關的欄位。", "先從光源排除亮斑。比較處理前後，確認小球與凸點仍保留。選項細節以機台說明為準。", {kind:"noise",mode:"inner"}, {caution:packageOnly}),
  detailField("ball-small-process", "balls", "小錫球處理", "語言包中的小錫球辨識處理欄位。", "先確認規格球徑及縮小的亮區是否為正常件。具體切換條件及數值依本機說明。", {kind:"ballgrid",mode:"diameter"}, {caution:packageOnly}),
  detailField("threshold-step", "rules", "界限值步驟", "界限值分段或變更步驟的欄位。", noSettingChange, {kind:"threshold",mode:"level"}, {caution:packageOnly}),
  detailField("search-step", "rules", "檢查階段數", "與分階段執行檢查有關的欄位。", noSettingChange, {kind:"slots",slot:2}, {caution:packageOnly}),
  detailField("ptile-threshold", "rules", "P-Tile2值化面積", "以面積比例參與影像二值化的欄位。", "以相機影像確認預期亮區占比；取得此機台演算法的單位、設定方式及生效條件後才調整。", {kind:"threshold",mode:"area"}, {source:"程式手冊 A-37～A-39 提供面積二值化原理",caution:packageOnly}),
  detailField("contour-threshold", "rules", "外形2值化界限值", "外框輪廓擷取使用的二值化欄位。", "預覽外框，確認亮暗極性，再做小幅調整。發生缺角、連到外部反光時回到原值並參照光源設定。", {kind:"threshold",mode:"level"}, {caution:packageOnly}),
  detailField("pre-center", "rules", "假設中心的計算方法", "特殊形狀辨識流程中的初步中心計算欄位。", "只在現場確認可選的中心算法後，對照基準軸與圖上中心，並比較貼裝的補正結果。", {kind:"offset",axis:"X"}, {caution:packageOnly})
];

const detailedFields = [...geometry, ...leadFields, ...ballExtras, ...bumpFields, ...padFields, ...componentRules, ...extraFields];
