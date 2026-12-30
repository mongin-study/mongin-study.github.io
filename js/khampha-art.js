(function (HV) {
  "use strict";

  var SVG = "http://www.w3.org/2000/svg";
  var INK = "#1e293b";
  var CREAM = "#fffaf2";
  var LIGHT = "#fff3d0";
  var DARK = "#e08a32";
  var FRAME = "#7c4a1d";
  var PIECES = { king: 1, queen: 1, rook: 1, bishop: 1, knight: 1, pawn: 1 };
  var MODES = { rook: 1, bishop: 1, queen: 1, knight: 1, king: 1, pawn: 1 };
  var FIGS = {
    board: 1, colors: 1, first: 1, pawns: 1, piece: 1, goal: 1,
    move: 1, jump: 1, capture: 1, lineup: 1,
    light: 1, crosswalk: 1, helmet: 1, badge: 1, helper: 1, wash: 1, thanks: 1,
    capital: 1, city: 1, tet: 1, lantern: 1, flag: 1, seasons: 1, sunrise: 1,
    earth: 1, months: 1, ice: 1, card: 1
  };
  var NAME = { king: "Vua", queen: "Hậu", rook: "Xe", bishop: "Tượng", knight: "Mã", pawn: "Tốt" };
  var DELTA = {
    rook: [[1, 0], [-1, 0], [0, 1], [0, -1]],
    bishop: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
    queen: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]],
    king: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]],
    knight: [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]]
  };

  function ns(name, attrs) {
    var n = document.createElementNS(SVG, name);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] != null) n.setAttribute(k, String(attrs[k]));
      });
    }
    return n;
  }

  function add(parent, name, attrs) {
    var n = ns(name, attrs);
    parent.appendChild(n);
    return n;
  }

  function txt(parent, x, y, str, size, opt) {
    opt = opt || {};
    var t = add(parent, "text", {
      x: x,
      y: y,
      "text-anchor": opt.anchor || "middle",
      "font-size": size || 16,
      "font-weight": "800",
      fill: opt.fill || INK,
      "font-family": "Nunito, sans-serif"
    });
    t.textContent = String(str);
    return t;
  }

  function line(parent, x1, y1, x2, y2, sw, color) {
    return add(parent, "line", {
      x1: x1, y1: y1, x2: x2, y2: y2,
      stroke: color || INK,
      "stroke-width": sw || 3,
      "stroke-linecap": "round"
    });
  }

  function poly(parent, points, fill, stroke, sw) {
    return add(parent, "polygon", {
      points: points.map(function (p) { return p[0] + "," + p[1]; }).join(" "),
      fill: fill,
      stroke: stroke || "none",
      "stroke-width": sw || 0,
      "stroke-linejoin": "round"
    });
  }

  function svgRoot(w, h, label) {
    var svg = ns("svg", {
      viewBox: "0 0 " + w + " " + h,
      role: "img",
      "aria-label": label || "Hình minh họa"
    });
    svg.setAttribute("class", "timo-svg khampha-svg");
    add(svg, "rect", { x: 0, y: 0, width: w, height: h, rx: 18, fill: CREAM });
    return svg;
  }

  function parse(alg) {
    if (!/^[a-h][1-8]$/.test(String(alg || ""))) return null;
    return { f: alg.charCodeAt(0) - 97, r: Number(alg.charAt(1)) - 1, alg: alg };
  }

  function algOf(f, r) {
    if (f < 0 || f > 7 || r < 0 || r > 7) return "";
    return String.fromCharCode(97 + f) + String(r + 1);
  }

  function isDark(f, r) {
    return (f + r) % 2 === 0;
  }

  function rayMoves(dirs, from, occupied, color, slide) {
    var out = [];
    dirs.forEach(function (d) {
      var f = from.f + d[0];
      var r = from.r + d[1];
      while (f >= 0 && f < 8 && r >= 0 && r < 8) {
        var a = algOf(f, r);
        if (occupied[a]) {
          if (occupied[a].color !== color) out.push(a);
          break;
        }
        out.push(a);
        if (!slide) break;
        f += d[0];
        r += d[1];
      }
    });
    return out;
  }

  function pawnMoves(from, occupied, color) {
    var dir = color === "b" ? -1 : 1;
    var out = [];
    var one = algOf(from.f, from.r + dir);
    if (one && !occupied[one]) {
      out.push(one);
      var start = color === "b" ? 6 : 1;
      if (from.r === start) {
        var two = algOf(from.f, from.r + dir * 2);
        if (two && !occupied[two]) out.push(two);
      }
    }
    [-1, 1].forEach(function (df) {
      var cap = algOf(from.f + df, from.r + dir);
      if (cap && occupied[cap] && occupied[cap].color !== color) out.push(cap);
    });
    return out;
  }

  function moves(piece, at, occupied, color) {
    var from = parse(at);
    if (!from || !PIECES[piece]) return [];
    color = color === "b" ? "b" : "w";
    occupied = occupied || {};
    if (piece === "pawn") return pawnMoves(from, occupied, color);
    var dirs = DELTA[piece];
    if (!dirs) return [];
    return rayMoves(dirs, from, occupied, color, piece !== "king" && piece !== "knight");
  }

  function occupy(units) {
    var map = {};
    (units || []).forEach(function (u) {
      if (parse(u.at)) map[u.at] = u;
    });
    return map;
  }

  function cell(ox, oy, sq, f, r) {
    var x = ox + f * sq;
    var y = oy + (7 - r) * sq;
    return { x: x, y: y, cx: x + sq / 2, cy: y + sq / 2 };
  }

  function drawBoard(svg, ox, oy, sq, hi) {
    add(svg, "rect", {
      x: ox - 6, y: oy - 6, width: sq * 8 + 12, height: sq * 8 + 12, rx: 8,
      fill: FRAME
    });
    var r;
    var f;
    for (r = 0; r < 8; r++) {
      for (f = 0; f < 8; f++) {
        var c = cell(ox, oy, sq, f, r);
        add(svg, "rect", {
          x: c.x, y: c.y, width: sq, height: sq,
          fill: isDark(f, r) ? DARK : LIGHT
        });
      }
    }
    Object.keys(hi || {}).forEach(function (a) {
      var p = parse(a);
      if (!p) return;
      var spot = cell(ox, oy, sq, p.f, p.r);
      var cap = hi[a] === "cap";
      add(svg, "rect", {
        x: spot.x + 2, y: spot.y + 2, width: sq - 4, height: sq - 4, rx: 4,
        fill: cap ? "#fb7185" : "#38bdf8",
        "fill-opacity": "0.72"
      });
    });
  }

  function arrow(parent, x1, y1, x2, y2, color) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len;
    var uy = dy / len;
    var head = 12;
    if (len < 18) return;
    var xh = x2 - ux * head;
    var yh = y2 - uy * head;
    var px = -uy;
    var py = ux;
    line(parent, x1, y1, xh, yh, 9, "#ffffff");
    line(parent, x1, y1, xh, yh, 5, color);
    poly(parent, [
      [x2, y2],
      [xh + px * 7, yh + py * 7],
      [xh - px * 7, yh - py * 7]
    ], color, "#ffffff", 1.5);
  }

  function drawPiece(parent, type, color, cx, cy, s) {
    var g = add(parent, "g", {});
    var white = color !== "b";
    var fill = white ? "#fffefb" : "#1f2937";
    var ink = white ? "#1e293b" : "#0b1220";
    var gold = white ? "#e8b423" : "#e2e8f0";
    var u = s / 48;
    function X(n) { return cx + n * u; }
    function Y(n) { return cy + n * u; }
    add(g, "ellipse", { cx: cx, cy: Y(18), rx: 16 * u, ry: 5.2 * u, fill: gold, stroke: ink, "stroke-width": 1.7 });
    if (type === "pawn") {
      add(g, "circle", { cx: cx, cy: Y(-8), r: 8 * u, fill: fill, stroke: ink, "stroke-width": 1.8 });
      poly(g, [[X(-8), Y(12)], [X(8), Y(12)], [X(6), Y(2)], [X(-6), Y(2)]], fill, ink, 1.8);
      add(g, "rect", { x: X(-11), y: Y(11), width: 22 * u, height: 5 * u, rx: 2 * u, fill: fill, stroke: ink, "stroke-width": 1.6 });
    } else if (type === "rook") {
      add(g, "rect", { x: X(-11), y: Y(-12), width: 22 * u, height: 24 * u, rx: 2 * u, fill: fill, stroke: ink, "stroke-width": 1.8 });
      [[-11, -6], [-1, 6], [7, 6]].forEach(function (pair, i) {
        var w = i === 1 ? 8 : 6;
        add(g, "rect", { x: X(pair[0]), y: Y(-20), width: w * u, height: 9 * u, fill: fill, stroke: ink, "stroke-width": 1.6 });
      });
      add(g, "rect", { x: X(-13), y: Y(10), width: 26 * u, height: 6 * u, rx: 2 * u, fill: fill, stroke: ink, "stroke-width": 1.6 });
    } else if (type === "bishop") {
      poly(g, [[cx, Y(-20)], [X(9), Y(-2)], [X(7), Y(10)], [X(-7), Y(10)], [X(-9), Y(-2)]], fill, ink, 1.8);
      line(g, cx, Y(-14), cx, Y(2), 1.7, ink);
      add(g, "circle", { cx: cx, cy: Y(-20), r: 3.2 * u, fill: gold, stroke: ink, "stroke-width": 1.4 });
      add(g, "rect", { x: X(-12), y: Y(9), width: 24 * u, height: 6 * u, rx: 2 * u, fill: fill, stroke: ink, "stroke-width": 1.6 });
    } else if (type === "queen") {
      poly(g, [[X(-12), Y(12)], [X(12), Y(12)], [X(11), Y(-6)], [X(-11), Y(-6)]], fill, ink, 1.8);
      [[-12, -14], [-6, -18], [0, -20], [6, -18], [12, -14]].forEach(function (p) {
        line(g, X(p[0] * 0.72), Y(-6), X(p[0]), Y(p[1] + 3), 2.4, fill);
        line(g, X(p[0] * 0.72), Y(-6), X(p[0]), Y(p[1] + 3), 1.4, ink);
        add(g, "circle", { cx: X(p[0]), cy: Y(p[1]), r: 3.3 * u, fill: gold, stroke: ink, "stroke-width": 1.4 });
      });
      add(g, "rect", { x: X(-14), y: Y(10), width: 28 * u, height: 6 * u, rx: 2 * u, fill: fill, stroke: ink, "stroke-width": 1.6 });
    } else if (type === "king") {
      poly(g, [[X(-11), Y(12)], [X(11), Y(12)], [X(9), Y(-2)], [X(-9), Y(-2)]], fill, ink, 1.8);
      add(g, "circle", { cx: cx, cy: Y(-8), r: 6 * u, fill: fill, stroke: ink, "stroke-width": 1.7 });
      add(g, "rect", { x: X(-1.6), y: Y(-22), width: 3.2 * u, height: 12 * u, rx: 1, fill: gold, stroke: ink, "stroke-width": 1.2 });
      add(g, "rect", { x: X(-5.5), y: Y(-19), width: 11 * u, height: 3.2 * u, rx: 1, fill: gold, stroke: ink, "stroke-width": 1.2 });
      add(g, "rect", { x: X(-14), y: Y(10), width: 28 * u, height: 6 * u, rx: 2 * u, fill: fill, stroke: ink, "stroke-width": 1.6 });
    } else if (type === "knight") {
      poly(g, [[X(-2), Y(14)], [X(12), Y(14)], [X(8), Y(-2)], [X(0), Y(-4)]], fill, ink, 1.8);
      add(g, "ellipse", { cx: X(-1), cy: Y(-8), rx: 11 * u, ry: 8.5 * u, fill: fill, stroke: ink, "stroke-width": 1.8 });
      add(g, "ellipse", { cx: X(-12), cy: Y(-5), rx: 7.5 * u, ry: 4.6 * u, fill: fill, stroke: ink, "stroke-width": 1.8 });
      poly(g, [[X(-2), Y(-15)], [X(3), Y(-22)], [X(6), Y(-12)]], fill, ink, 1.8);
      add(g, "circle", { cx: X(9), cy: Y(-12), r: 3.6 * u, fill: fill, stroke: ink, "stroke-width": 1.4 });
      add(g, "circle", { cx: X(11), cy: Y(-5), r: 3.4 * u, fill: fill, stroke: ink, "stroke-width": 1.4 });
      add(g, "circle", { cx: X(-5), cy: Y(-9), r: 1.7 * u, fill: ink });
      add(g, "circle", { cx: X(-16), cy: Y(-5), r: 1.1 * u, fill: ink });
      add(g, "rect", { x: X(-12), y: Y(12), width: 26 * u, height: 6 * u, rx: 2 * u, fill: fill, stroke: ink, "stroke-width": 1.6 });
    }
    return g;
  }

  function furthest(fromAlg, list, df, dr) {
    var from = parse(fromAlg);
    var best = null;
    var bestD = 0;
    list.forEach(function (a) {
      var p = parse(a);
      var sf = p.f - from.f;
      var sr = p.r - from.r;
      if (!sf && !sr) return;
      var same = df === 0 ? sf === 0 && (sr > 0) === (dr > 0) : dr === 0 ? sr === 0 && (sf > 0) === (df > 0) : sf * dr === sr * df && (sf > 0) === (df > 0);
      if (!same) return;
      var dist = Math.abs(sf) + Math.abs(sr);
      if (dist > bestD) { bestD = dist; best = a; }
    });
    return best;
  }

  function paintMini(scene, label) {
    var sq = 34;
    var ox = 26;
    var oy = 16;
    var svg = svgRoot(sq * 8 + 52, sq * 8 + (scene.legend ? 78 : 36), label);
    var units = scene.units || [];
    var occ = occupy(units);
    var color = "w";
    var piece = scene.mode || scene.attacker;
    var at = scene.at;
    var list = [];
    var hi = {};
    if (scene.fig === "jump") {
      list = moves("knight", at, {}, "w");
      list.forEach(function (a) { hi[a] = "move"; });
      (scene.blockers || []).forEach(function (a) { delete hi[a]; });
    } else if (piece && at) {
      list = moves(piece, at, occ, color);
      list.forEach(function (a) { hi[a] = occ[a] ? "cap" : "move"; });
      if (scene.fig === "capture") {
        Object.keys(hi).forEach(function (a) { if (hi[a] !== "cap") delete hi[a]; });
      }
    }
    drawBoard(svg, ox, oy, sq, hi);
    function spot(a) { var p = parse(a); return cell(ox, oy, sq, p.f, p.r); }
    if (scene.fig === "move" && (piece === "rook" || piece === "bishop" || piece === "queen")) {
      var dirs = piece === "rook" ? DELTA.rook : piece === "bishop" ? DELTA.bishop : DELTA.queen;
      var origin = spot(at);
      dirs.forEach(function (d) {
        var end = furthest(at, list, d[0], d[1]);
        if (!end) return;
        var to = spot(end);
        var col = d[0] !== 0 && d[1] !== 0 ? "#c2410c" : "#1d4ed8";
        arrow(svg, origin.cx, origin.cy, to.cx, to.cy, col);
      });
    }
    if (scene.fig === "move" && piece === "knight") {
      var fromK = parse(at);
      var cornerAlg = algOf(fromK.f, fromK.r + 2);
      var landAlg = algOf(fromK.f + 1, fromK.r + 2);
      if (cornerAlg && landAlg) {
        var up = spot(cornerAlg);
        var land = spot(landAlg);
        var mid = spot(at);
        line(svg, mid.cx, mid.cy - 14, up.cx, up.cy, 8, "#ffffff");
        line(svg, mid.cx, mid.cy - 14, up.cx, up.cy, 4.5, "#7c3aed");
        arrow(svg, up.cx, up.cy, land.cx, land.cy, "#7c3aed");
        txt(svg, land.cx + 14, land.cy - 6, "L", 18, { fill: "#5b21b6" });
      }
    }
    if (scene.fig === "move" && piece === "king") {
      list.forEach(function (a) {
        var to = spot(a);
        var from = spot(at);
        arrow(svg, from.cx, from.cy, to.cx, to.cy, "#15803d");
      });
    }
    if (scene.fig === "move" && piece === "pawn") {
      list.forEach(function (a) {
        var to = spot(a);
        var from = spot(at);
        arrow(svg, from.cx, from.cy, to.cx, to.cy, hi[a] === "cap" ? "#be123c" : "#15803d");
      });
    }
    if (scene.fig === "jump") {
      (scene.blockers || []).forEach(function (a) {
        var b = spot(a);
        drawPiece(svg, "pawn", "w", b.cx, b.cy + 2, sq * 0.78);
      });
      var fromJump = parse(at);
      var jumpLand = algOf(fromJump.f - 1, fromJump.r + 2);
      var fromJ = spot(at);
      var toJ = spot(jumpLand || at);
      add(svg, "path", {
        d: "M" + fromJ.cx + " " + (fromJ.cy - 8) + " Q" + (fromJ.cx - 28) + " " + (fromJ.cy - 58) + " " + toJ.cx + " " + toJ.cy,
        fill: "none", stroke: "#ffffff", "stroke-width": 8, "stroke-linecap": "round"
      });
      add(svg, "path", {
        d: "M" + fromJ.cx + " " + (fromJ.cy - 8) + " Q" + (fromJ.cx - 28) + " " + (fromJ.cy - 58) + " " + toJ.cx + " " + toJ.cy,
        fill: "none", stroke: "#7c3aed", "stroke-width": 4, "stroke-dasharray": "7 5", "stroke-linecap": "round"
      });
    }
    units.forEach(function (u) {
      var p = spot(u.at);
      drawPiece(svg, u.piece, u.color, p.cx, p.cy + 2, sq * 0.82);
    });
    if (at && (scene.fig === "jump" || PIECES[piece])) {
      var who = scene.fig === "jump" ? "knight" : piece;
      var me = spot(at);
      drawPiece(svg, who, "w", me.cx, me.cy + 2, sq * 0.9);
    }
    if (scene.legend) txt(svg, (sq * 8 + 52) / 2, sq * 8 + 50, scene.legend, 13);
    return svg;
  }

  function drawBigPiece(piece) {
    var svg = svgRoot(320, 250, NAME[piece] || "Quân cờ");
    drawPiece(svg, piece, "w", 160, 118, 150);
    return svg;
  }

  function drawBoardPlain() {
    var sq = 32;
    var svg = svgRoot(sq * 8 + 48, sq * 8 + 64, "Bàn cờ 8 hàng 8 cột");
    drawBoard(svg, 24, 14, sq, {});
    txt(svg, (sq * 8 + 48) / 2, sq * 8 + 44, "8 hàng, 8 cột", 18, { fill: "#9a3412" });
    return svg;
  }

  function drawColors() {
    var sq = 62;
    var svg = svgRoot(sq * 4 + 48, sq * 4 + 36, "Ô sáng và ô tối xen kẽ");
    add(svg, "rect", { x: 16, y: 12, width: sq * 4 + 16, height: sq * 4 + 16, rx: 10, fill: FRAME });
    var r;
    var f;
    for (r = 0; r < 4; r++) {
      for (f = 0; f < 4; f++) {
        add(svg, "rect", {
          x: 24 + f * sq, y: 20 + r * sq, width: sq, height: sq,
          fill: (f + r) % 2 === 0 ? LIGHT : DARK
        });
      }
    }
    add(svg, "rect", {
      x: 28, y: 24, width: sq - 8, height: sq - 8, rx: 8,
      fill: "none", stroke: "#1d4ed8", "stroke-width": 4
    });
    add(svg, "rect", {
      x: 28 + sq, y: 24, width: sq - 8, height: sq - 8, rx: 8,
      fill: "none", stroke: "#be123c", "stroke-width": 4
    });
    return svg;
  }

  function drawFirst() {
    var svg = svgRoot(360, 230, "Bên Trắng đi trước");
    add(svg, "rect", { x: 24, y: 28, width: 148, height: 150, rx: 22, fill: "#fff7d6", stroke: "#d4a017", "stroke-width": 3 });
    add(svg, "rect", { x: 188, y: 28, width: 148, height: 150, rx: 22, fill: "#e2e8f0", stroke: INK, "stroke-width": 3 });
    drawPiece(svg, "king", "w", 98, 96, 92);
    drawPiece(svg, "king", "b", 262, 96, 92);
    add(svg, "circle", { cx: 148, cy: 48, r: 16, fill: "#f59e0b", stroke: INK, "stroke-width": 2 });
    txt(svg, 148, 54, "1", 18);
    add(svg, "circle", { cx: 312, cy: 48, r: 16, fill: "#cbd5e1", stroke: INK, "stroke-width": 2 });
    txt(svg, 312, 54, "2", 18);
    txt(svg, 98, 206, "Trắng", 18);
    txt(svg, 262, 206, "Đen", 18);
    return svg;
  }

  function drawPawns(n) {
    n = Math.max(1, Math.min(8, n || 8));
    var svg = svgRoot(360, 150, n + " quân Tốt");
    var i;
    for (i = 0; i < n; i++) drawPiece(svg, "pawn", "w", 28 + i * 42, 68, 62);
    return svg;
  }

  function drawGoal() {
    var svg = svgRoot(360, 230, "Bảo vệ Vua và chiếu bí Vua đối phương");
    drawPiece(svg, "king", "w", 100, 110, 120);
    add(svg, "path", {
      d: "M250 70 L300 88 L292 150 Q270 176 250 160 Q228 176 208 150 L200 88 Z",
      fill: "#bfdbfe", stroke: "#1d4ed8", "stroke-width": 3, "stroke-linejoin": "round"
    });
    drawPiece(svg, "king", "b", 250, 118, 70);
    txt(svg, 100, 206, "Vua của mình", 16);
    txt(svg, 250, 206, "Vua đối phương", 16);
    return svg;
  }

  function drawLineup() {
    var svg = svgRoot(360, 168, "Tốt, Mã, Tượng, Xe và Hậu");
    var row = ["pawn", "knight", "bishop", "rook", "queen"];
    row.forEach(function (p, i) {
      var x = 36 + i * 72;
      drawPiece(svg, p, "w", x, 62, 70);
      txt(svg, x, 142, NAME[p], 14);
    });
    return svg;
  }

  function starPts(cx, cy, r, inset) {
    var pts = [];
    var i;
    for (i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? r : r * inset;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    return pts;
  }

  function face(parent, cx, cy, r, mood) {
    add(parent, "circle", { cx: cx, cy: cy, r: r, fill: "#fde68a", stroke: INK, "stroke-width": 2 });
    add(parent, "circle", { cx: cx - r * 0.32, cy: cy - r * 0.12, r: r * 0.08, fill: INK });
    add(parent, "circle", { cx: cx + r * 0.32, cy: cy - r * 0.12, r: r * 0.08, fill: INK });
    if (mood === "smile") {
      add(parent, "path", {
        d: "M" + (cx - r * 0.35) + " " + (cy + r * 0.15) + " Q" + cx + " " + (cy + r * 0.55) + " " + (cx + r * 0.35) + " " + (cy + r * 0.15),
        fill: "none", stroke: INK, "stroke-width": 2, "stroke-linecap": "round"
      });
    }
  }

  function drawLight(lamp) {
    var svg = svgRoot(360, 230, lamp === "green" ? "Đèn xanh" : "Đèn đỏ");
    add(svg, "rect", { x: 146, y: 18, width: 68, height: 168, rx: 16, fill: "#111827" });
    add(svg, "rect", { x: 172, y: 186, width: 16, height: 28, fill: "#334155" });
    var colors = ["#ef4444", "#facc15", "#22c55e"];
    colors.forEach(function (c, i) {
      var on = (lamp === "green" && i === 2) || (lamp !== "green" && i === 0);
      add(svg, "circle", {
        cx: 180, cy: 48 + i * 48, r: on ? 18 : 14,
        fill: on ? c : "#374151",
        stroke: on ? "#fff" : "none",
        "stroke-width": on ? 3 : 0
      });
    });
    return svg;
  }

  function drawCrosswalk() {
    var svg = svgRoot(360, 210, "Vạch kẻ trắng để sang đường");
    add(svg, "rect", { x: 20, y: 70, width: 320, height: 90, rx: 8, fill: "#475569" });
    var i;
    for (i = 0; i < 6; i++) {
      add(svg, "rect", { x: 48 + i * 48, y: 80, width: 26, height: 70, rx: 4, fill: "#ffffff" });
    }
    face(svg, 64, 46, 16, "smile");
    add(svg, "rect", { x: 54, y: 62, width: 20, height: 22, rx: 6, fill: "#38bdf8", stroke: INK, "stroke-width": 2 });
    add(svg, "rect", { x: 250, y: 28, width: 78, height: 36, rx: 8, fill: "#f97316", stroke: INK, "stroke-width": 2 });
    add(svg, "circle", { cx: 268, cy: 70, r: 8, fill: "#111827" });
    add(svg, "circle", { cx: 310, cy: 70, r: 8, fill: "#111827" });
    return svg;
  }

  function drawHelmet() {
    var svg = svgRoot(360, 200, "Mũ bảo hiểm");
    add(svg, "path", {
      d: "M70 120 Q70 40 180 36 Q290 40 290 120 L270 132 L90 132 Z",
      fill: "#38bdf8", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round"
    });
    add(svg, "path", {
      d: "M118 78 Q180 108 242 78",
      fill: "none", stroke: "#0f172a", "stroke-width": 8, "stroke-linecap": "round"
    });
    add(svg, "rect", { x: 150, y: 132, width: 60, height: 14, rx: 6, fill: "#1d4ed8", stroke: INK, "stroke-width": 2 });
    txt(svg, 180, 178, "xe máy", 16, { fill: "#9a3412" });
    return svg;
  }

  function drawBadge(kind) {
    var svg = svgRoot(360, 210, kind === "police" ? "Số một một ba" : "Người giúp");
    if (kind === "police") {
      poly(svg, [[180, 24], [250, 52], [236, 150], [180, 184], [124, 150], [110, 52]], "#2563eb", INK, 3);
      poly(svg, starPts(180, 96, 36, 0.4), "#fde68a", INK, 2);
      txt(svg, 180, 168, "113", 22, { fill: "#fff" });
    } else if (kind === "fire") {
      add(svg, "path", {
        d: "M180 24 C150 70 130 80 140 120 C110 90 100 70 100 100 C80 140 120 180 180 186 C240 180 280 140 260 100 C260 70 250 90 220 120 C230 80 210 70 180 24 Z",
        fill: "#ef4444", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round"
      });
      add(svg, "path", {
        d: "M180 90 C168 112 166 124 176 140 C160 128 158 116 166 104 C170 124 180 130 186 140 C198 120 196 104 180 90 Z",
        fill: "#fde68a", stroke: "none"
      });
    } else {
      add(svg, "rect", { x: 70, y: 70, width: 220, height: 80, rx: 16, fill: "#ffffff", stroke: INK, "stroke-width": 3 });
      add(svg, "rect", { x: 160, y: 82, width: 40, height: 56, fill: "#ef4444" });
      add(svg, "rect", { x: 140, y: 98, width: 80, height: 24, fill: "#ef4444" });
      add(svg, "circle", { cx: 96, cy: 160, r: 16, fill: "#111827" });
      add(svg, "circle", { cx: 264, cy: 160, r: 16, fill: "#111827" });
    }
    return svg;
  }

  function drawHelper() {
    var svg = svgRoot(360, 220, "Bác sĩ");
    face(svg, 180, 58, 28, "smile");
    add(svg, "path", { d: "M130 150 Q180 96 230 150 L220 190 L140 190 Z", fill: "#ffffff", stroke: INK, "stroke-width": 3 });
    add(svg, "path", {
      d: "M150 118 Q180 150 210 118",
      fill: "none", stroke: "#64748b", "stroke-width": 4, "stroke-linecap": "round"
    });
    add(svg, "circle", { cx: 210, cy: 124, r: 8, fill: "none", stroke: "#64748b", "stroke-width": 3 });
    add(svg, "rect", { x: 168, y: 132, width: 24, height: 8, fill: "#ef4444" });
    add(svg, "rect", { x: 176, y: 124, width: 8, height: 24, fill: "#ef4444" });
    return svg;
  }

  function drawWash() {
    var svg = svgRoot(360, 210, "Rửa tay");
    add(svg, "rect", { x: 150, y: 16, width: 18, height: 36, rx: 4, fill: "#94a3b8", stroke: INK, "stroke-width": 2 });
    add(svg, "path", { d: "M168 28 H210", fill: "none", stroke: "#94a3b8", "stroke-width": 8, "stroke-linecap": "round" });
    line(svg, 168, 52, 168, 78, 4, "#38bdf8");
    add(svg, "ellipse", { cx: 168, cy: 86, rx: 6, ry: 8, fill: "#7dd3fc" });
    add(svg, "ellipse", { cx: 120, cy: 130, rx: 36, ry: 26, fill: "#fde68a", stroke: INK, "stroke-width": 2 });
    add(svg, "ellipse", { cx: 230, cy: 130, rx: 36, ry: 26, fill: "#fde68a", stroke: INK, "stroke-width": 2 });
    add(svg, "rect", { x: 250, y: 150, width: 46, height: 28, rx: 8, fill: "#f472b6", stroke: INK, "stroke-width": 2 });
    return svg;
  }

  function drawThanks() {
    var svg = svgRoot(360, 210, "Nói cảm ơn và xin lỗi");
    face(svg, 90, 110, 36, "smile");
    face(svg, 250, 110, 36, "smile");
    add(svg, "rect", { x: 150, y: 100, width: 48, height: 14, rx: 4, fill: "#fbbf24", stroke: INK, "stroke-width": 2 });
    txt(svg, 174, 78, "?", 28, { fill: "#9a3412" });
    return svg;
  }

  function roof(svg, x, y, w, h, fill) {
    poly(svg, [[x, y + h], [x + w / 2, y], [x + w, y + h]], fill, INK, 3);
  }

  function drawCapital() {
    var svg = svgRoot(360, 210, "Ngôi nhà phía Bắc");
    roof(svg, 70, 48, 220, 70, "#b91c1c");
    add(svg, "rect", { x: 108, y: 112, width: 28, height: 60, fill: "#ef4444", stroke: INK, "stroke-width": 2 });
    add(svg, "rect", { x: 224, y: 112, width: 28, height: 60, fill: "#ef4444", stroke: INK, "stroke-width": 2 });
    add(svg, "rect", { x: 150, y: 124, width: 60, height: 48, fill: "#fde68a", stroke: INK, "stroke-width": 2 });
    poly(svg, starPts(180, 36, 16, 0.42), "#facc15", INK, 2);
    txt(svg, 180, 196, "phía Bắc", 16, { fill: "#9a3412" });
    return svg;
  }

  function drawCity() {
    var svg = svgRoot(360, 210, "Thành phố phía Nam");
    add(svg, "rect", { x: 20, y: 150, width: 320, height: 28, rx: 8, fill: "#38bdf8" });
    [[40, 70, 40, 80], [90, 40, 36, 110], [136, 86, 48, 64], [196, 54, 34, 96], [240, 78, 52, 72], [300, 96, 30, 54]].forEach(function (b) {
      add(svg, "rect", { x: b[0], y: b[1], width: b[2], height: b[3], rx: 4, fill: "#94a3b8", stroke: INK, "stroke-width": 2 });
    });
    txt(svg, 180, 196, "phía Nam", 16, { fill: "#9a3412" });
    return svg;
  }

  function blossom(svg, x, y, color) {
    var i;
    for (i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / 5;
      add(svg, "circle", { cx: x + Math.cos(a) * 10, cy: y + Math.sin(a) * 10, r: 7, fill: color, stroke: INK, "stroke-width": 1.2 });
    }
    add(svg, "circle", { cx: x, cy: y, r: 4, fill: "#fde68a", stroke: INK, "stroke-width": 1 });
  }

  function drawTet() {
    var svg = svgRoot(360, 220, "Bánh chưng, hoa đào và hoa mai");
    add(svg, "rect", { x: 118, y: 48, width: 124, height: 110, rx: 8, fill: "#15803d", stroke: INK, "stroke-width": 3 });
    line(svg, 180, 52, 180, 154, 3, "#fde68a");
    line(svg, 122, 102, 238, 102, 3, "#fde68a");
    blossom(svg, 62, 80, "#f9a8d4");
    blossom(svg, 48, 124, "#f9a8d4");
    blossom(svg, 292, 78, "#facc15");
    blossom(svg, 308, 122, "#facc15");
    txt(svg, 64, 190, "hoa đào", 14, { fill: "#9d174d" });
    txt(svg, 296, 190, "hoa mai", 14, { fill: "#a16207" });
    return svg;
  }

  function drawLantern() {
    var svg = svgRoot(360, 230, "Đèn ông sao và chị Hằng");
    poly(svg, starPts(120, 110, 70, 0.42), "#f97316", INK, 3);
    poly(svg, starPts(120, 110, 36, 0.42), "#fde68a", INK, 2);
    line(svg, 120, 180, 120, 210, 4, "#92400e");
    add(svg, "circle", { cx: 262, cy: 78, r: 42, fill: "#fef3c7", stroke: INK, "stroke-width": 3 });
    face(svg, 262, 78, 18, "smile");
    txt(svg, 262, 150, "chị Hằng", 16, { fill: "#9a3412" });
    return svg;
  }

  function drawFlag() {
    var svg = svgRoot(360, 230, "Cờ đỏ sao vàng năm cánh");
    add(svg, "rect", { x: 30, y: 28, width: 300, height: 174, rx: 6, fill: "#DA251D", stroke: "#9f1239", "stroke-width": 3 });
    poly(svg, starPts(180, 115, 52, 0.4), "#FFDD00", "#ca8a04", 2);
    return svg;
  }

  function drawSeasons() {
    var svg = svgRoot(360, 200, "Bốn mùa Xuân Hạ Thu Đông");
    var names = ["Xuân", "Hạ", "Thu", "Đông"];
    var fills = ["#fce7f3", "#fef3c7", "#ffedd5", "#e0f2fe"];
    names.forEach(function (name, i) {
      var x = 16 + i * 86;
      add(svg, "rect", { x: x, y: 16, width: 78, height: 168, rx: 16, fill: fills[i], stroke: INK, "stroke-width": 2 });
      if (i === 0) blossom(svg, x + 39, 70, "#f9a8d4");
      if (i === 1) add(svg, "circle", { cx: x + 39, cy: 70, r: 22, fill: "#facc15", stroke: INK, "stroke-width": 2 });
      if (i === 2) poly(svg, [[x + 39, 46], [x + 58, 92], [x + 20, 92]], "#ea580c", INK, 2);
      if (i === 3) poly(svg, starPts(x + 39, 72, 22, 0.45), "#ffffff", "#38bdf8", 2);
      txt(svg, x + 39, 150, name, 16);
    });
    return svg;
  }

  function drawSunrise() {
    var svg = svgRoot(360, 210, "Mặt Trời mọc ở hướng Đông");
    add(svg, "rect", { x: 20, y: 120, width: 320, height: 50, rx: 10, fill: "#86efac" });
    add(svg, "circle", { cx: 270, cy: 108, r: 36, fill: "#facc15", stroke: INK, "stroke-width": 3 });
    txt(svg, 270, 196, "Đông", 18, { fill: "#9a3412" });
    txt(svg, 70, 196, "Tây", 18, { fill: "#475569" });
    add(svg, "circle", { cx: 70, cy: 70, r: 16, fill: "#e2e8f0", stroke: INK, "stroke-width": 2 });
    return svg;
  }

  function drawEarth() {
    var svg = svgRoot(360, 220, "Hành tinh của mình");
    add(svg, "circle", { cx: 170, cy: 110, r: 72, fill: "#38bdf8", stroke: INK, "stroke-width": 3 });
    add(svg, "ellipse", { cx: 150, cy: 96, rx: 28, ry: 18, fill: "#22c55e", stroke: INK, "stroke-width": 2 });
    add(svg, "ellipse", { cx: 196, cy: 128, rx: 18, ry: 12, fill: "#16a34a", stroke: INK, "stroke-width": 2 });
    add(svg, "circle", { cx: 292, cy: 56, r: 22, fill: "#fef3c7", stroke: INK, "stroke-width": 2 });
    txt(svg, 292, 96, "Mặt Trăng", 13);
    add(svg, "circle", { cx: 48, cy: 48, r: 18, fill: "#facc15", stroke: INK, "stroke-width": 2 });
    txt(svg, 48, 84, "Mặt Trời", 13);
    return svg;
  }

  function drawMonths() {
    var svg = svgRoot(360, 210, "Mười hai tháng");
    var i;
    for (i = 0; i < 12; i++) {
      var x = 24 + (i % 4) * 82;
      var y = 20 + Math.floor(i / 4) * 58;
      add(svg, "rect", { x: x, y: y, width: 70, height: 46, rx: 12, fill: i % 2 ? "#bfdbfe" : "#fde68a", stroke: INK, "stroke-width": 2 });
    }
    return svg;
  }

  function drawIce() {
    var svg = svgRoot(360, 200, "Nước đông thành đá");
    add(svg, "path", {
      d: "M70 40 Q96 40 96 78 Q96 120 70 132 Q44 120 44 78 Q44 40 70 40 Z",
      fill: "#7dd3fc", stroke: INK, "stroke-width": 3
    });
    arrow(svg, 120, 90, 168, 90, "#1d4ed8");
    add(svg, "rect", { x: 190, y: 48, width: 46, height: 42, rx: 6, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 3 });
    add(svg, "rect", { x: 242, y: 64, width: 46, height: 42, rx: 6, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 3 });
    add(svg, "rect", { x: 214, y: 112, width: 46, height: 42, rx: 6, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 3 });
    poly(svg, starPts(300, 46, 14, 0.45), "#ffffff", "#38bdf8", 2);
    return svg;
  }

  function legendFor(scene) {
    if (scene.fig !== "capture") return "";
    var bits = (scene.units || []).map(function (u) {
      return NAME[u.piece] + " " + (u.color === "b" ? "đen" : "trắng");
    });
    return bits.join(", ");
  }


  function drawCard(scene) {
    var svg = ns("svg", {
      viewBox: "0 0 320 176",
      class: "kp-svg",
      role: "img",
      "aria-label": scene.sub || "Hình minh họa"
    });
    var bg = scene.bg || "#e0f2fe";
    var accent = scene.accent || "#38bdf8";
    add(svg, "rect", { x: 8, y: 8, width: 304, height: 160, rx: 24, fill: bg, stroke: accent, "stroke-width": 4 });
    add(svg, "circle", { cx: 160, cy: scene.sub ? 78 : 88, r: 52, fill: "#ffffff", opacity: "0.92" });
    add(svg, "circle", { cx: 160, cy: scene.sub ? 78 : 88, r: 52, fill: "none", stroke: accent, "stroke-width": 3, "stroke-dasharray": "6 5" });
    txt(svg, 160, scene.sub ? 96 : 108, scene.emoji || "🌟", 54, { fill: INK });
    if (scene.sub) {
      txt(svg, 160, 152, scene.sub, 17, { fill: INK });
    }
    return svg;
  }

  function draw(scene) {
    if (!scene || !FIGS[scene.fig]) return null;
    var svg = null;
    var fig = scene.fig;
    if (fig === "board") svg = drawBoardPlain();
    else if (fig === "colors") svg = drawColors();
    else if (fig === "first") svg = drawFirst();
    else if (fig === "pawns") svg = drawPawns(scene.n);
    else if (fig === "piece") svg = drawBigPiece(scene.piece);
    else if (fig === "goal") svg = drawGoal();
    else if (fig === "lineup") svg = drawLineup();
    else if (fig === "move" || fig === "jump" || fig === "capture") {
      svg = paintMini({
        fig: fig,
        mode: scene.mode,
        attacker: scene.attacker,
        at: scene.at,
        units: scene.units || [],
        blockers: scene.blockers || [],
        legend: legendFor(scene)
      }, fig === "capture" ? "Bàn cờ, tìm quân có thể ăn" : "Cách quân cờ đi");
    } else if (fig === "light") svg = drawLight(scene.lamp);
    else if (fig === "crosswalk") svg = drawCrosswalk();
    else if (fig === "helmet") svg = drawHelmet();
    else if (fig === "badge") svg = drawBadge(scene.kind);
    else if (fig === "helper") svg = drawHelper();
    else if (fig === "wash") svg = drawWash();
    else if (fig === "thanks") svg = drawThanks();
    else if (fig === "capital") svg = drawCapital();
    else if (fig === "city") svg = drawCity();
    else if (fig === "tet") svg = drawTet();
    else if (fig === "lantern") svg = drawLantern();
    else if (fig === "flag") svg = drawFlag();
    else if (fig === "seasons") svg = drawSeasons();
    else if (fig === "sunrise") svg = drawSunrise();
    else if (fig === "earth") svg = drawEarth();
    else if (fig === "months") svg = drawMonths();
    else if (fig === "ice") svg = drawIce();
    else if (fig === "card") svg = drawCard(scene);
    if (!svg) return null;
    var box = document.createElement("div");
    box.className = "scene scene-diagram";
    box.appendChild(svg);
    return box;
  }

  function str(v, n) {
    return String(v || "").slice(0, n || 40);
  }

  function sq(v) {
    return parse(v) ? String(v) : "";
  }

  function unit(raw) {
    if (!raw || !PIECES[raw.piece]) return null;
    var at = sq(raw.at);
    if (!at) return null;
    return { piece: raw.piece, color: raw.color === "b" ? "b" : "w", at: at };
  }

  function owns(scene) {
    return !!(scene && FIGS[scene.fig]);
  }

  function sanitize(scene) {
    if (!owns(scene)) return null;
    var fig = scene.fig;
    var out = { layout: "diagram", fig: fig };
    if (fig === "board" || fig === "colors" || fig === "first" || fig === "goal" || fig === "lineup") return out;
    if (fig === "pawns") {
      out.n = Math.max(1, Math.min(8, Math.round(Number(scene.n) || 8)));
      return out;
    }
    if (fig === "piece") {
      if (!PIECES[scene.piece]) return null;
      out.piece = scene.piece;
      return out;
    }
    if (fig === "move") {
      if (!MODES[scene.mode] || !sq(scene.at)) return null;
      out.mode = scene.mode;
      out.at = sq(scene.at);
      out.units = (scene.units || []).map(unit).filter(Boolean).slice(0, 6);
      return out;
    }
    if (fig === "jump") {
      if (!sq(scene.at)) return null;
      out.at = sq(scene.at);
      out.blockers = (scene.blockers || []).map(sq).filter(Boolean).slice(0, 6);
      return out;
    }
    if (fig === "capture") {
      if (!PIECES[scene.attacker] || scene.attacker === "king" || !sq(scene.at)) return null;
      out.attacker = scene.attacker;
      out.at = sq(scene.at);
      out.units = (scene.units || []).map(unit).filter(Boolean).slice(0, 6);
      if (!out.units.length) return null;
      return out;
    }
    if (fig === "light") {
      out.lamp = scene.lamp === "green" ? "green" : "red";
      return out;
    }
    if (fig === "badge") {
      out.kind = scene.kind === "fire" || scene.kind === "medic" ? scene.kind : "police";
      return out;
    }
    if (fig === "card") {
      out.bg = /^#[0-9a-fA-F]{3,8}$/.test(String(scene.bg || "")) ? String(scene.bg) : "#e0f2fe";
      out.accent = /^#[0-9a-fA-F]{3,8}$/.test(String(scene.accent || "")) ? String(scene.accent) : "#38bdf8";
      out.emoji = str(scene.emoji || "🌟", 12);
      out.sub = str(scene.sub || "", 44);
      return out;
    }
    if (fig === "crosswalk" || fig === "helmet" || fig === "helper" || fig === "wash" || fig === "thanks" || fig === "capital" || fig === "city" || fig === "tet" || fig === "lantern" || fig === "flag" || fig === "seasons" || fig === "sunrise" || fig === "earth" || fig === "months" || fig === "ice") {
      return out;
    }
    return null;
  }

  HV.khamphaArt = {
    draw: draw,
    sanitize: sanitize,
    owns: owns,
    moves: moves,
    parse: parse,
    isDark: isDark
  };
})(globalThis.HV = globalThis.HV || {});
