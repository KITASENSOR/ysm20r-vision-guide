const drawingWidth = 360;
const drawingHeight = 170;

function fieldArt(param) {
  if (param.art) return param.art;
  const name = param.name;
  const axis = /Y/.test(name) ? "Y" : "X";
  const side = name.match(/[NSEW]$/)?.[0] || "N";
  if (/厚度|高度/.test(name)) return {kind:"height"};
  if (/外形尺寸|外接尺寸/.test(name)) return {kind:"size",axis};
  if (/焊球|錫球|凸點/.test(name)) return {kind:"ballgrid", mode:/間距/.test(name) ? "pitch" : /直徑/.test(name) ? "diameter" : /列|行/.test(name) ? "row" : "point"};
  if (/引腳|檢查線|電極/.test(name)) {
    const mode = /根數/.test(name) ? "count" : /間距/.test(name) ? "pitch" : /反光/.test(name) ? "reflect" :
      /線寬/.test(name) ? "ruler-width" : /檢查線/.test(name) ? "ruler" : /寬/.test(name) ? "width" :
      /長/.test(name) ? "deviation" : /組/.test(name) ? "groups" : "tip-root";
    return {kind:"lead",side,mode};
  }
  if (/判定區域|檢查區域/.test(name)) return {kind:"sample",axis,mode:/偏移/.test(name) ? "offset" : "size"};
  if (/檢查圓|極性|亮度差/.test(name)) return {kind:"mark",axis,mode:/直徑/.test(name) ? "diameter" : "center"};
  if (/角度|方向|角線/.test(name)) return {kind:"rotation"};
  if (/中心|偏移/.test(name)) return {kind:"offset",axis};
  if (/亮度|值化|界限|閾值|公差/.test(name)) return {kind:"threshold"};
  if (/照明|光源/.test(name)) return {kind:"illum",mode:/同軸/.test(name) ? "coax" : /側面/.test(name) ? "side" : "main"};
  if (/端子/.test(name)) return {kind:"pad",side,mode:/長/.test(name) ? "length" : /寬/.test(name) ? "width" : "count"};
  if (/邊緣|遮罩/.test(name)) return {kind:"corner",mode:/寬/.test(name) ? "width" : "start"};
  if (/噪|重試/.test(name)) return {kind:"noise"};
  return {kind:"compare"};
}

function drawField(canvas, art) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const {kind, mode = "", axis = "X", side = "N", group = 0, slot = 1, sign = 1} = art;
  const ink = "#21343b";
  const base = "#f2f7f3";
  const grey = "#6b8683";
  const grid = "#e0ebe3";
  const metal = "#a5bab6";
  const accent = "#a74709";
  const glow = "#f6cf96";
  const teal = "#147568";
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.fillStyle = base;
  c.fillRect(0, 0, drawingWidth, drawingHeight);

  function line(points, color = grey, width = 1.7, dash = []) {
    c.beginPath();
    c.moveTo(...points[0]);
    points.slice(1).forEach(point => c.lineTo(...point));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.stroke();
    c.setLineDash([]);
  }
  function box(x, y, w, h, fill, stroke = "", round = 0) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, round);
    else c.rect(x, y, w, h);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = 1.8;
      c.stroke();
    }
  }
  function dot(x, y, r, fill, stroke = "") {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = 1.8;
      c.stroke();
    }
  }
  function label(text, x, y, color = ink, font = 13) {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = '700 ' + font + 'px "Microsoft JhengHei", "PingFang TC", sans-serif';
    c.fillStyle = color;
    c.fillText(text, x, y);
  }
  function arrow(a, b, both = false, color = accent) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const tip = ([x, y], d) => line([[x - 5 * Math.cos(d - .55), y - 5 * Math.sin(d - .55)],
      [x, y], [x - 5 * Math.cos(d + .55), y - 5 * Math.sin(d + .55)]], color, 1.8);
    line([a, b], color, 1.8);
    tip(b, angle);
    if (both) tip(a, angle + Math.PI);
  }
  function ruler(a, b, text, x, y) {
    arrow(a, b, true);
    label(text, x, y, accent);
  }
  function cross(x, y, color = accent) {
    line([[x - 5, y], [x + 5, y]], color);
    line([[x, y - 5], [x, y + 5]], color);
  }
  function chip() {
    box(108, 43, 144, 84, ink, grey, 7);
    box(117, 51, 126, 68, "", "#5e7776", 5);
  }
  function offset(a, b, color = accent) {
    const target = axis === "Y" ? [a[0], b[1]] : [b[0], a[1]];
    line([b, target], color, 1.2, [3, 3]);
    arrow(a, target, true, color);
    label(axis, axis === "Y" ? a[0] - 12 : (a[0] + target[0]) / 2,
      axis === "Y" ? (a[1] + target[1]) / 2 : a[1] + 14, color);
  }

  for (let x = 20; x < 360; x += 16) line([[x, 15], [x, 154]], grid, 1);
  for (let y = 15; y < 154; y += 16) line([[20, y], [340, y]], grid, 1);

  if (kind === "lead" || kind === "bump" || kind === "pad" || kind === "endpoint") {
    const horizontal = side === "N" || side === "S";
    const row = {N:[180,43], S:[180,127], E:[252,85], W:[108,85]}[side];
    const outward = {N:[0,-1], S:[0,1], E:[1,0], W:[-1,0]}[side];
    const point = (along, distance) => [row[0] + (horizontal ? along : outward[0] * distance),
      row[1] + (horizontal ? outward[1] * distance : along)];
    const positions = horizontal ? [-55, -39, -23, 21, 42, 62] : [-31, -21, -11, 12, 25, 37];
    const marks = group ? positions.slice((group - 1) * 3, group * 3) : positions;
    chip();
    if (kind === "endpoint") {
      const a = point(positions[0], 10);
      const b = point(positions.at(-1), 10);
      line([a, b], accent, mode === "edge" ? 3 : 2);
      dot(...a, mode === "start" ? 6 : 3, mode === "start" ? glow : metal, accent);
      dot(...b, mode === "end" ? 6 : 3, mode === "end" ? glow : metal, accent);
      if (mode !== "edge") offset([180, 85], mode === "end" ? b : a);
      label(mode === "start" ? "始點" : mode === "end" ? "終點" : "檢查邊", 180, 148, accent);
    } else {
      const depth = kind === "pad" ? -13 : kind === "bump" ? -9 : 10;
      positions.forEach((v, i) => {
        const [x,y] = point(v, depth + (mode === "deviation" && i === 2 ? -5 : 0));
        const selected = mode === "edges" ? i === 0 || i === positions.length - 1 : marks.includes(v);
        const fill = selected ? glow : metal;
        const border = selected ? accent : grey;
        if (kind === "bump") dot(x, y, horizontal ? 5 : 4, fill, border);
        else {
          const outer = (kind === "pad" ? 14 : 19);
          const width = (horizontal ? (i > 2 ? 8 : 6) : 5) + (mode === "wide" && i === 1 ? 4 : 0);
          const [w,h] = horizontal ? [width,outer] : [outer,width];
          box(x - w/2, y - h/2, w, h, fill, border, 1);
        }
      });
      const at = marks[0];
      const next = marks[1] || positions[1];
      const near = point(at, kind === "lead" ? 21 : 7);
      const labelTop = horizontal && side === "N" ? 26 : 147;
      if (mode === "pitch") {
        arrow(near, point(next, kind === "lead" ? 21 : 7), true);
        label("中心距", 180, labelTop, accent);
      } else if (mode === "width" || mode === "diameter") {
        arrow(point(at - 6, depth), point(at + 6, depth), true);
        label(mode === "width" ? "寬度" : "直徑", 180, labelTop, accent);
      } else if (mode === "length" || mode === "reflect") {
        arrow(point(at, depth - 9), point(at, depth + 9), true);
        label(mode === "reflect" ? "有效亮段" : "長度", 180, labelTop, accent);
      } else if (mode.startsWith("find")) {
        const p = point(marks[1], depth);
        cross(...p, accent);
        cross(180,85,glow);
        offset([180,85], p, glow);
        label("檢查位置", 180, labelTop, accent);
      } else if (/^ruler|tip-root|deviation/.test(mode)) {
        const position = mode === "deviation" ? 18 : 8;
        line([point(-67, position), point(67, position)], accent, mode === "ruler-width" ? 6 : 2, mode === "deviation" ? [4,3] : []);
        if (mode === "tip-root") line([point(-67, 17),point(67, 17)], teal, 2, [3,3]);
        if (mode === "deviation") arrow(point(positions[2], 17), point(positions[2], 8), true);
        label(mode === "deviation" ? "偏離參考線" : "檢查帶", 180, labelTop, accent);
      } else if (mode.startsWith("gap")) {
        const a = point(-16, 8), b = point(14, 8);
        line([a,b], accent, 2, [3,3]);
        cross(...(mode === "gap-start" ? a : b));
        label(mode === "gap-start" ? "留空開始" : "留空結束", 180, labelTop, accent);
      } else if (mode === "edges") {
        label("邊端引腳", 180, labelTop, accent);
      } else if (mode === "wide") {
        label("寬引腳", 180, labelTop, accent);
      } else {
        label(mode === "count" ? "逐一計數" : "同側分組", 180, 85, "#fff7eb");
        if (mode === "groups") {
          label("第 1 組", 135, labelTop, accent);
          label("第 2 組", 228, labelTop, accent);
        }
      }
    }
    label(side + " 側" + (group ? " 第 " + group + " 組" : ""), 298, 29, accent);
    return;
  }

  if (kind === "ballgrid") {
    box(112, 27, 136, 116, ink, grey, 6);
    for (let col = 0; col < 5; col++) {
      for (let row = 0; row < 4; row++) {
        const px = 134 + col * 23, py = 49 + row * 23;
        const active = mode === "row" ? row === 1 : mode === "column" ? col === 1 : row === 1 && col === 1;
        if (active && mode === "roundness") box(px-7, py-4, 14, 8, glow, accent, 3);
        else dot(px,py,6,active ? glow : metal,active ? accent : grey);
      }
    }
    if (mode === "pitch") ruler([157,36],[180,36],"中心距",197,18);
    if (mode === "diameter") ruler([151,72],[163,72],"直徑",273,72);
    if (mode === "point") box(146,61,22,22,"",accent,4);
    return;
  }
  if (kind === "threshold") {
    line([[62,131],[304,131]],ink,2);
    line([[62,131],[62,32]],ink,2);
    const curve = [[66,127],[84,121],[101,78],[121,60],[138,92],[151,117],[179,126],[208,111],[230,54],[249,45],[271,100],[293,126]];
    line(curve,teal,3);
    if (mode === "area") box(204,49,65,82,"#f6cf9655",accent,3);
    else line([[180,31],[180,131]],accent,3,[4,3]);
    label(mode === "sigma" ? "分散程度" : mode === "area" ? "亮區面積" : "判定界限", 180, 20, accent);
    return;
  }
  if (kind === "height" || kind === "coplane" || kind === "illum") {
    if (kind === "illum") {
      box(138,100,84,25,ink,grey,4);
      [126,180,234].forEach((x,i) => {
        const lit = mode === "side" ? i !== 1 : mode === "coax" ? i === 1 : true;
        const color = lit ? accent : grey;
        dot(x,43,9,lit ? glow : metal,color);
        arrow([x,55],[152 + i*28,99],false,color);
      });
      label("光源",180,28,accent);
      return;
    }
    line([[67,129],[294,129]],teal,2,[5,4]);
    if (kind === "coplane") {
      box(116,66,111,38,ink,grey,4);
      line([[116,96],[97,114],[80,128]],grey,4);
      line([[227,96],[248,107],[268,107]],accent,4);
      ruler([281,107],[281,129],"偏離",307,119);
      if (mode === "line") line([[62,113],[295,113]],accent,2,[3,3]);
      label("參考平面",179,149,teal);
      return;
    }
    const high = mode === "upright" ? 66 : 31;
    box(124,128-high,112,high,ink,grey,5);
    if (mode === "upright") box(70,108,36,20,metal,grey,3);
    ruler([254,128-high],[254,128],"高度",281,122-high/2);
    return;
  }
  if (kind === "compare") {
    [120, 240].forEach((x, i) => {
      box(x-40, 53, 80, 54, i ? "#f7eadc" : "#e2f2e9", i ? accent : teal, 6);
      label(i ? "異常樣品" : "正常樣品", x, 79, i ? accent : teal);
    });
    label("對照檢查結果", 180, 131, ink);
    return;
  }
  if (kind === "edit" || kind === "base" || kind === "slots") {
    box(82,28,196,114,"#fcfffd",grey,9);
    if (kind === "slots") {
      [1,2,3,4].forEach((i) => {
        box(103+(i-1)*40,78,34,31,i === slot ? glow : "#e5efea",i === slot ? accent : grey,4);
        label(String(i),120+(i-1)*40,94,i === slot ? accent : ink);
      });
      label("識別選項",180,50);
    } else {
      label(kind === "base" ? "基準校正類型" : "編輯模式",180,50);
      box(108,70,144,39,glow,accent,6);
      label(kind === "base" ? "依元件形狀選擇" : "詳細",180,90,accent);
    }
    return;
  }

  chip();
  if (kind === "size") {
    if (axis === "Y") ruler([267,43],[267,127],"Y",282,84);
    else ruler([108,32],[252,32],"X",180,20);
  } else if (kind === "diameter") {
    box(105,40,150,90,base);
    dot(180,85,45,ink,grey);
    ruler([135,85],[225,85],"直徑",180,67);
  } else if (kind === "rotation") {
    line([[124,85],[239,85]],metal,2,[5,4]);
    arrow([180,85],[223,58],false,glow);
    c.beginPath();
    c.arc(180,85,25,-.55,0);
    c.strokeStyle = glow; c.stroke();
    label("角度",257,58,accent);
  } else if (kind === "offset" || kind === "mark") {
    cross(180,85,glow);
    const p = [219,62];
    if (kind === "mark") dot(...p, 15, "", glow);
    cross(...p,glow);
    if (mode === "diameter") arrow([204,62],[234,62],true,glow);
    else offset([180,85],p,glow);
  } else if (kind === "sample") {
    box(182,51,50,38,"#f6cf9644",glow,2);
    cross(180,85,glow);
    if (mode === "offset") offset([180,85],[207,70],glow);
    else if (axis === "Y") arrow([237,51],[237,89],true,glow);
    else arrow([182,97],[232,97],true,glow);
  } else if (kind === "noise") {
    const outside = mode !== "inner";
    [[139,61],[163,96],[214,70],[207,103],[93,69],[93,102],[270,59],[272,115]]
      .forEach(([x,y],i) => dot(x,y,3,(outside ? i > 3 : i < 4) ? accent : metal));
    box(outside ? 87 : 126,outside ? 35 : 53,outside ? 186 : 106,outside ? 100 : 65,"",glow,3);
    label(outside ? "輪廓外" : "輪廓內",180,147,accent);
  } else if (kind === "mark-line") {
    const bx = 180 + sign * 41;
    line([[bx,51],[bx,118]],glow,2,[4,3]);
    if (axis === "Y") arrow([bx,84],[bx,60],true,glow);
    else arrow([180,85],[bx,85],true,glow);
    label((sign > 0 ? "右" : "左") + "側取樣線",180,146,accent);
  } else if (kind === "corner") {
    box(222,43,31,23,"#f6cf9655",glow,2);
    line([[220,45],[252,45],[252,83]],glow,2);
    if (mode.includes("start")) cross(221,45,glow);
    else if (mode.includes("end")) cross(252,66,glow);
    else arrow([222,56],[251,56],true,glow);
    label(mode.includes("mask") ? "遮罩範圍" : "邊緣取樣",180,147,accent);
  }
}
