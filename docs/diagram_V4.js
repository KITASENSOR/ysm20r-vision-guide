const captions = {
  sot: "辨識面示意。選 A–K 對照外形、側視厚度、檢查帶或引腳。",
  "sot-face": "橘框為用來區分有印字面與翻面件的亮度取樣範圍。",
  chip: "左右兩塊銀色區域是端子，中央是晶片本體。",
  chamfer: "橘線標出可用的倒角特徵，實際方位以相機畫面為準。",
  "chip-leads": "左右框選電極區。用它們的輪廓或灰階比較兩端。",
  "chip-mark": "實線圈為標記區，虛線圈為相對位置。",
  "chip-center": "中央橘圈內取樣平均亮度，可用來判斷翻面差異。",
  array: "上下兩排短端子示意排阻或排容，橘色帶是掃描區。",
  bare: "橘色外框表示以已知尺寸擬合裸晶粒的邊緣。",
  diode: "有條紋的一端是方向辨識特徵，依實際相機灰階判定。",
  "diode-face": "以橘框內的表面印字或紋理區分正反面。",
  bga: "規則球陣列。球數、球距和球徑依元件規格圖定義。",
  "bga-gap": "實心圓為焊球，留空位置依個別球位資料定義。",
  "bga-polar": "橘框處示意極性球位。依設計確認該處應有球或留空。",
  "bga-white": "淺色基板與完整等距球陣列，重點是分離球區並確認球數。",
  "bga-white-gap": "淺色基板與個別球位。空白球位須對照元件資料。",
  cga: "底視圖的方形符號表示柱狀端子，排列方式依實品。",
  "flip-ring": "橘框圈出周邊凸點陣列，中央留空。",
  "flip-random": "凸點可能分散在不同位置，圖案只代表不規則排列。",
  sop: "兩側外伸引腳排列，橘框可用於比較側邊引腳。",
  "sop-face": "分別比較腳根、腳尖兩處的引腳間距，判斷是否翻面。",
  "sop-bend": "橘色斜線示意整排引腳偏斜的方向。",
  "sop-wide": "橘色引腳示意利用單一寬腳的位置判定方向。",
  qfp: "四側外伸引腳。圖中 N／E 表示兩個相鄰的引腳排列方向。",
  "qfp-edge": "橘色角落引腳的排列可用來協助定位。",
  "qfp-length": "橘線示意比較引腳端部與外伸長度。",
  plcc: "四側端子向內彎的 J 腳封裝，底部仍可看見端子排列。",
  "plcc-ns": "橘色高亮 N／S 兩側，用這兩側作為辨識基準。",
  "plcc-we": "橘色高亮 W／E 兩側，用這兩側作為辨識基準。",
  "plcc-mark": "橘圈標示可辨識的方向特徵，實際標記以影像為準。",
  mixed: "不同腳寬或間距的引腳分組處理，橘框表示示意的分界。",
  connector: "中央為遮擋區，橘框圈出兩端可用於定位的引腳。",
  "connector-e": "E 側一排引腳。以辨識影像確認零件方向與檢查線是否沿著這一排。",
  "connector-nsew": "N、S、E、W 四側各有一排引腳，可分側核對腳數、間距與腳形。",
  "connector-odd": "E 側虛線框表示設計上的空腳位置。以零件底視圖及機台腳位編號核對。",
  "mark-line": "外框有缺口時，橘線標出仍可使用的平直邊緣。",
  "mark-two": "兩個獨立亮區以各自重心與連線作為角度參考。",
  "mark-four": "四個分開的端子亮區，定位以四角端子特徵為主。",
  "mark-general": "三個以上不規則排列的亮區，用來對照端子位置。",
  "mark-triangle": "三角標記與對稱區的亮度差可用於方向判定。",
  "mark-angle": "兩端重心連線可能傾斜，橘線沿端子的平直邊緣。",
  "quad-mark": "近長方形輪廓搭配可獨立取樣的方向標記。",
  shield: "金屬框內部中空，四個連續直邊提供定位輪廓。",
  "quad-face": "橘框內取樣表面紋理，用於判斷元件是否翻面。",
  "quad-corners": "橘線只取四角附近的平直區段，避開外框不穩處。"
};

function drawPackage(canvas, kind, key = "") {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = 480;
  const H = 260;
  const ink = "#22363b";
  const metal = "#a2b6b2";
  const edge = "#506967";
  const accent = "#b96621";
  const softAccent = "#f5cc91";
  const panel = "#edf3ec";
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.fillStyle = panel;
  ctx.fillRect(0, 0, W, H);

  function box(x, y, w, h, fill, stroke = "", round = 0) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, round);
    else ctx.rect(x, y, w, h);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  function line(points, color = accent, width = 2, dash = []) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function dot(x, y, r, fill, stroke = "") {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  function word(label, x, y, color = ink) {
    ctx.font = '700 19px "Microsoft JhengHei", "PingFang TC", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(label, x, y);
  }
  function dimension(x1, y1, x2, y2, label, tx, ty) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    line([[x1, y1], [x2, y2]]);
    const end = (x, y, a) => line([
      [x + 6 * Math.cos(a + .55), y + 6 * Math.sin(a + .55)], [x, y],
      [x + 6 * Math.cos(a - .55), y + 6 * Math.sin(a - .55)]
    ]);
    end(x1, y1, angle);
    end(x2, y2, angle + Math.PI);
    word(label, tx, ty, "#8e4511");
  }
  function direction(x, y, oppositeX, oppositeY) {
    dot(x, y, 15, "", softAccent);
    ctx.setLineDash([4, 3]);
    dot(oppositeX, oppositeY, 15, "", softAccent);
    ctx.setLineDash([]);
  }
  function face(x = 214, y = 103, w = 52, h = 47) {
    word("A1", x + w / 2, y + h / 2, "#f0f4ee");
    box(x, y, w, h, "", softAccent, 3);
  }

  // 底視圖網格與方位只用於協助讀圖。
  for (let x = 40; x < W; x += 20) line([[x, 24], [x, 236]], "#dde6dc", 1);
  for (let y = 24; y < 245; y += 20) line([[35, y], [445, y]], "#dde6dc", 1);
  line([[409, 54], [409, 94], [444, 94]], edge, 2);
  word("N", 409, 43, edge);
  word("E", 446, 111, edge);

  if (kind.startsWith("sot")) {
    const positions = [188, 240, 292];
    positions.forEach(x => {
      box(x - 11, 56, 22, 52, metal, edge, 3);
      box(x - 11, 155, 22, 52, metal, edge, 3);
    });
    box(165, 89, 150, 85, ink, edge, 7);
    box(175, 99, 130, 65, "", "#4c6265", 5);
    word("N", 143, 66);
    word("S", 143, 198);
    if (kind === "sot-face") {
      face();
      return;
    }
    box(331, 173, 77, 22, ink, edge, 4);
    line([[314, 202], [333, 195], [407, 195], [425, 202]], edge, 3);
    word("側視", 370, 224, edge);
    if (key === "A") {
      line([[165, 86], [165, 36]], accent, 1, [3, 3]);
      line([[315, 86], [315, 36]], accent, 1, [3, 3]);
      dimension(165, 40, 315, 40, key, 240, 27);
    } else if (key === "B") {
      line([[155, 56], [122, 56]], accent, 1, [3, 3]);
      line([[155, 207], [122, 207]], accent, 1, [3, 3]);
      dimension(122, 56, 122, 207, key, 103, 132);
    } else if (key === "C") {
      dimension(440, 173, 440, 202, key, 458, 187);
    } else if (key === "D" || key === "E") {
      box(172, 65, 138, 11, "#f5cc917d", accent, 2);
      box(172, 186, 138, 11, "#f5cc917d", accent, 2);
      if (key === "D") dimension(332, 56, 332, 70, key, 353, 64);
      if (key === "E") dimension(332, 65, 332, 76, key, 353, 71);
    } else if (key === "F" || key === "G") {
      const top = key === "F";
      const yy = top ? 54 : 184;
      positions.forEach(x => box(x - 13, yy, 26, 25, "#f5cc917d", accent, 3));
      word(key, 240, top ? 36 : 225, accent);
    } else if (key === "H" || key === "I") {
      const yy = key === "H" ? 44 : 220;
      const start = key === "H" ? 56 : 207;
      [188, 240].forEach(x => line([[x, start], [x, yy]], accent, 1, [3, 3]));
      dimension(188, yy, 240, yy, key, 214, key === "H" ? 28 : 239);
    } else if (key === "J") {
      dimension(229, 69, 251, 69, key, 240, 46);
    } else if (key === "K") {
      box(177, 178, 22, 29, softAccent, accent, 3);
      dimension(164, 178, 164, 207, key, 145, 217);
    }
    return;
  }

  if (/^(chip|diode|chamfer|bare|array)/.test(kind)) {
    if (kind === "bare") {
      box(142, 73, 195, 115, "#56676c", edge, 4);
      box(155, 83, 168, 95, "", "#889e99", 2);
      box(136, 67, 207, 127, "", accent, 5);
    } else if (kind === "array") {
      for (let i = 0; i < 5; i++) {
        box(155 + 37 * i, 73, 20, 115, metal, edge, 3);
      }
      box(139, 94, 202, 72, ink, edge, 6);
      box(148, 76, 185, 12, "#f5cc9180", accent, 2);
    } else {
      box(118, 81, 244, 99, metal, edge, 6);
      box(174, 78, 132, 105, ink, edge, 6);
      if (kind.startsWith("diode")) {
        box(182, 81, 18, 99, "#d6c080");
        if (kind === "diode-face") face();
        else direction(192, 130, 288, 130);
      }
      if (kind === "chamfer") {
        box(117, 80, 22, 25, panel);
        line([[118, 106], [140, 81], [163, 81]], accent, 3);
      }
      if (kind === "chip-mark") {
        dot(192, 122, 6, "#e7d07a");
        direction(192, 122, 288, 138);
      }
      if (kind === "chip-center") dot(240, 130, 24, "#f5cc9160", softAccent);
      if (kind === "chip-leads") {
        box(122, 92, 48, 76, "", accent, 4);
        box(310, 92, 48, 76, "", accent, 4);
      }
    }
    return;
  }

  if (/^(bga|cga|flip)/.test(kind)) {
    const white = kind.includes("white");
    box(146, 42, 188, 176, white ? "#f7f1de" : ink, edge, 8);
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        const xx = 176 + 32 * col;
        const yy = 66 + 32 * row;
        const cell = row * 5 + col;
        const gap = (kind.includes("gap") && [2, 11, 13].includes(cell)) ||
          (kind === "bga-polar" && cell === 0) ||
          (kind === "flip-ring" && row > 0 && row < 4 && col > 0 && col < 4) ||
          (kind === "flip-random" && ![0, 3, 6, 9, 12, 13, 16, 20, 24].includes(cell));
        if (gap) continue;
        if (kind === "cga") box(xx - 8, yy - 8, 16, 16, metal, edge, 2);
        else {
          dot(xx, yy, 9, white ? "#64817c" : "#b7cac4", edge);
          dot(xx - 2, yy - 2, 3, "#dee9e1");
        }
      }
    }
    if (kind === "bga-polar") box(162, 52, 28, 28, "", softAccent, 4);
    if (kind === "flip-ring") box(159, 48, 161, 164, "", softAccent, 5);
    return;
  }

  if (["connector-e", "connector-nsew", "connector-odd"].includes(kind)) {
    const left = 144, top = 63, right = 330, bottom = 195;
    box(left, top, right - left, bottom - top, ink, edge, 8);
    box(166, 83, 133, 90, "#354e52", edge, 5);
    for (const px of [181, 205, 229, 253, 277]) {
      box(px, 99, 10, 51, "#536d70", edge, 2);
    }

    const holes = kind === "connector-odd" ? [2, 3] : [];
    [80, 99, 118, 137, 156, 175].forEach((py, i) => {
      if (holes.includes(i)) {
        ctx.setLineDash([4, 3]);
        box(right, py, 37, 9, "", accent, 3);
        ctx.setLineDash([]);
      } else {
        box(right - 2, py, 40, 9, metal, edge, 2);
      }
    });
    word("E", 387, 135, accent);

    if (kind === "connector-nsew") {
      [177, 219, 269].forEach(px => box(px, top - 24, 13, 25, metal, edge, 2));
      [162, 188, 214, 240, 266, 292].forEach(px => box(px, bottom - 1, 9, 23, metal, edge, 2));
      [98, 144].forEach(py => box(left - 29, py, 31, 16, metal, edge, 3));
      word("N", 240, 25, accent);
      word("S", 240, 234, accent);
      word("W", 92, 131, accent);
    }
    if (kind === "connector-odd") {
      line([[349, 155], [349, 214], [315, 214]], accent, 2);
      word("設計空位", 266, 214, accent);
    }
    return;
  }

  if (/^(sop|qfp|plcc|mixed|connector)/.test(kind)) {
    ctx.save();
    if (kind.startsWith("sop")) {
      ctx.translate(240, 130);
      ctx.rotate(Math.PI / 2);
      ctx.translate(-240, -130);
    }
    const four = /^(qfp|plcc)/.test(kind);
    const inward = kind.startsWith("plcc");
    const connector = kind === "connector";
    const sx = connector ? 98 : 158;
    const sy = four ? 69 : 88;
    const w = connector ? 284 : 164;
    const h = four ? 122 : 84;
    const num = connector ? 12 : 6;
    const step = (w - 24) / (num - 1);
    for (let i = 0; i < num; i++) {
      const xx = sx + 12 + i * step + (kind === "mixed" && i >= 3 ? 6 : 0);
      const ww = kind === "sop-wide" && i === 0 ? 21 : kind === "mixed" && i < 3 ? 17 : 11;
      const color = (kind === "sop-wide" && i === 0) || kind === "plcc-ns" ||
        (kind === "qfp-edge" && (i === 0 || i === 5)) ? softAccent : metal;
      box(xx - ww / 2, sy - (inward ? 11 : 26), ww, (inward ? 18 : 37), color, edge, 2);
      box(xx - ww / 2, sy + h - 10, ww, inward ? 22 : 36, color, edge, 2);
    }
    if (four) {
      for (let i = 0; i < 5; i++) {
        const y = sy + 13 + i * 24;
        const color = kind === "plcc-we" ? softAccent : metal;
        box(sx - (inward ? 12 : 27), y - 6, inward ? 20 : 40, 12, color, edge, 3);
        box(sx + w - 10, y - 6, inward ? 23 : 36, 12, color, edge, 3);
      }
    }
    box(sx, sy, w, h, ink, edge, 7);
    box(sx + 8, sy + 8, w - 16, h - 16, "", "#476365", 4);
    if (kind === "plcc-mark") {
      dot(186, 95, 5, softAccent);
      direction(186, 95, 294, 165);
    }
    if (connector) {
      box(200, 77, 80, 105, "#557074", edge, 5);
      box(95, 58, 62, 145, "", accent, 3);
      box(323, 58, 62, 145, "", accent, 3);
    }
    if (kind === "mixed") {
      box(157, 57, 78, 27, "", accent);
      box(243, 57, 84, 27, "", accent);
    }
    if (kind === "sop-face" || kind === "sop") {
      line([[163, 70], [318, 70]], accent);
      if (kind === "sop-face") line([[163, 84], [318, 84]], accent, 2, [4, 3]);
    }
    if (kind === "sop-bend") {
      for (let i = 0; i < 6; i++) line([[168 + i * 28, 195], [179 + i * 28, 175]], accent, 3);
    }
    if (kind === "qfp-length") dimension(340, 42, 340, 69, "L", 358, 55);
    ctx.restore();
    return;
  }

  if (kind === "shield") {
    box(121, 62, 238, 136, metal, edge, 6);
    box(145, 83, 190, 94, panel, edge, 4);
    box(118, 59, 244, 142, "", accent, 6);
    return;
  }

  if (kind === "mark-two") {
    box(154, 65, 172, 65, ink, edge, 6);
    box(197, 121, 86, 80, ink, edge, 5);
    box(171, 78, 138, 33, metal, edge, 3);
    box(209, 151, 62, 36, metal, edge, 3);
    line([[240, 94], [240, 168]], softAccent, 2, [4, 4]);
    dot(240, 94, 4, accent);
    dot(240, 168, 4, accent);
    return;
  }

  box(126, 65, 228, 130, ink, edge, 7);
  if (kind === "mark-line") {
    box(125, 114, 30, 31, panel);
    box(330, 66, 26, 29, panel);
    line([[150, 64], [322, 64]], accent, 3);
    line([[146, 196], [337, 196]], accent, 3);
  } else if (kind === "mark-angle") {
    box(150, 85, 61, 36, metal, edge, 3);
    box(265, 144, 62, 38, metal, edge, 3);
    line([[181, 103], [296, 162]], softAccent, 2, [4, 4]);
    line([[150, 81], [211, 81]], softAccent, 3);
    line([[265, 186], [327, 186]], softAccent, 3);
  } else if (kind === "mark-four" || kind === "mark-general") {
    const general = kind === "mark-general";
    [[145, 80, 40, 29], [293, 80, 40, 29], [145, 151, 40, 29], [293, 151, 40, 29]].forEach(([x, y, w, h], i) =>
      box(x + (general ? i * 3 : 0), y, w - (general ? i * 5 : 0), h, metal, softAccent, 3));
    if (general) box(211, 97, 50, 50, metal, edge, 4);
  } else if (kind.endsWith("face")) {
    face(186, 96, 108, 63);
  } else if (kind === "quad-corners") {
    [[[149, 105], [149, 85], [177, 85]], [[303, 85], [331, 85], [331, 105]],
      [[149, 154], [149, 174], [177, 174]], [[303, 174], [331, 174], [331, 154]]]
      .forEach(points => line(points, softAccent, 4));
  } else {
    ctx.beginPath();
    ctx.moveTo(172, 85);
    ctx.lineTo(163, 103);
    ctx.lineTo(181, 103);
    ctx.closePath();
    ctx.fillStyle = "#e4c97a";
    ctx.fill();
    direction(172, 97, 308, 163);
  }
}
