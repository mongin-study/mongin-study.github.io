(function (HV) {
  "use strict";

  var SVG = "http://www.w3.org/2000/svg";
  var INK = "#24324a";
  var ICONS = {
    cup: "Cốc nước",
    fries: "Khoai tây",
    burger: "Bánh mì",
    milk: "Hộp sữa",
    apple: "Quả táo",
    banana: "Quả chuối",
    orange: "Quả cam",
    star: "Ngôi sao",
    candy: "Kẹo",
    balloon: "Bóng bay",
    cake: "Bánh",
    hat: "Mũ",
    book: "Sách",
    sticker: "Nhãn"
  };
  var SHAPES = { circle: 1, square: 1, triangle: 1 };
  var FIGS = {
    balance: 1, bees: 1, queue: 1, week: 1, sum: 1, seq: 1, symbols: 1,
    digits: 1, parity: 1, triangles: 1, grid: 1, overlap: 1, cubes: 1,
    mirror: 1, shapepat: 1, outfits: 1, paths: 1, balls: 1, items: 1, poly: 1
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
      "font-size": size || 14,
      "font-weight": "800",
      fill: opt.fill || INK
    });
    t.textContent = String(str);
    return t;
  }

  function poly(parent, points, fill, stroke, sw) {
    return add(parent, "polygon", {
      points: points.map(function (p) { return p[0] + "," + p[1]; }).join(" "),
      fill: fill,
      stroke: stroke || INK,
      "stroke-width": sw == null ? 2 : sw,
      "stroke-linejoin": "round"
    });
  }

  function line(parent, x1, y1, x2, y2, sw, color) {
    return add(parent, "line", {
      x1: x1, y1: y1, x2: x2, y2: y2,
      stroke: color || INK,
      "stroke-width": sw || 3,
      "stroke-linecap": "round"
    });
  }

  function svgRoot(w, h, label) {
    var svg = ns("svg", {
      viewBox: "0 0 " + w + " " + h,
      role: "img",
      "aria-label": label || "Hình minh họa"
    });
    svg.setAttribute("class", "timo-svg");
    add(svg, "rect", { x: 0, y: 0, width: w, height: h, rx: 18, fill: "#fffdf8" });
    return svg;
  }

  function icon(parent, id, x, y, s) {
    var g = add(parent, "g", {});
    s = s || 36;
    if (id === "cup") {
      add(g, "rect", { x: x + 6, y: y + 8, width: s - 16, height: s - 14, rx: 4, fill: "#7dd3fc", stroke: INK, "stroke-width": 2 });
      add(g, "rect", { x: x + s - 12, y: y + 14, width: 8, height: 10, rx: 3, fill: "none", stroke: INK, "stroke-width": 2 });
      line(g, x + s / 2, y + 2, x + s / 2, y + 10, 3, "#f97316");
    } else if (id === "fries") {
      add(g, "rect", { x: x + 8, y: y + 14, width: s - 16, height: s - 16, rx: 3, fill: "#ef4444", stroke: INK, "stroke-width": 2 });
      line(g, x + 12, y + 16, x + 14, y + 4, 3, "#fbbf24");
      line(g, x + s / 2, y + 16, x + s / 2, y + 2, 3, "#f59e0b");
      line(g, x + s - 12, y + 16, x + s - 14, y + 5, 3, "#fbbf24");
    } else if (id === "burger") {
      add(g, "ellipse", { cx: x + s / 2, cy: y + 12, rx: s / 2 - 4, ry: 7, fill: "#f59e0b", stroke: INK, "stroke-width": 2 });
      add(g, "rect", { x: x + 6, y: y + 16, width: s - 12, height: 6, fill: "#65a30d", stroke: INK, "stroke-width": 1.5 });
      add(g, "rect", { x: x + 6, y: y + 22, width: s - 12, height: 6, fill: "#b45309", stroke: INK, "stroke-width": 1.5 });
      add(g, "path", { d: "M" + (x + 6) + " " + (y + 32) + " Q" + (x + s / 2) + " " + (y + s) + " " + (x + s - 6) + " " + (y + 32), fill: "#fbbf24", stroke: INK, "stroke-width": 2 });
    } else if (id === "milk") {
      add(g, "path", {
        d: "M" + (x + 10) + " " + (y + 4) + " H" + (x + s - 10) + " L" + (x + s - 8) + " " + (y + 14) + " V" + (y + s - 4) + " H" + (x + 8) + " V" + (y + 14) + " Z",
        fill: "#f8fafc", stroke: INK, "stroke-width": 2
      });
      add(g, "rect", { x: x + 8, y: y + 18, width: s - 16, height: 8, fill: "#bfdbfe", stroke: "none" });
    } else if (id === "apple") {
      add(g, "circle", { cx: x + s / 2, cy: y + s / 2 + 2, r: s / 2 - 6, fill: "#ef4444", stroke: INK, "stroke-width": 2 });
      line(g, x + s / 2, y + 8, x + s / 2, y + 2, 2, "#166534");
      add(g, "ellipse", { cx: x + s / 2 + 6, cy: y + 6, rx: 5, ry: 3, fill: "#22c55e", stroke: INK, "stroke-width": 1.4 });
    } else if (id === "banana") {
      add(g, "path", {
        d: "M" + (x + 8) + " " + (y + 28) + " Q" + (x + 4) + " " + (y + 8) + " " + (x + s - 6) + " " + (y + 8),
        fill: "none", stroke: "#eab308", "stroke-width": 8, "stroke-linecap": "round"
      });
      add(g, "path", {
        d: "M" + (x + 8) + " " + (y + 28) + " Q" + (x + 4) + " " + (y + 8) + " " + (x + s - 6) + " " + (y + 8),
        fill: "none", stroke: INK, "stroke-width": 2
      });
    } else if (id === "orange") {
      add(g, "circle", { cx: x + s / 2, cy: y + s / 2 + 2, r: s / 2 - 6, fill: "#f97316", stroke: INK, "stroke-width": 2 });
      add(g, "circle", { cx: x + s / 2, cy: y + 8, r: 3, fill: "#166534" });
    } else if (id === "star") {
      add(g, "polygon", {
        points: starPoints(x + s / 2, y + s / 2 + 1, s / 2 - 2, s / 5),
        fill: "#fbbf24", stroke: INK, "stroke-width": 2, "stroke-linejoin": "round"
      });
    } else if (id === "candy") {
      add(g, "rect", { x: x + 10, y: y + 12, width: s - 20, height: s - 24, rx: 8, fill: "#f472b6", stroke: INK, "stroke-width": 2 });
      poly(g, [[x + 10, y + 16], [x + 2, y + 10], [x + 2, y + 26]], "#f9a8d4", INK, 2);
      poly(g, [[x + s - 10, y + 16], [x + s - 2, y + 10], [x + s - 2, y + 26]], "#f9a8d4", INK, 2);
    } else if (id === "balloon") {
      add(g, "ellipse", { cx: x + s / 2, cy: y + 14, rx: 10, ry: 13, fill: "#38bdf8", stroke: INK, "stroke-width": 2 });
      line(g, x + s / 2, y + 27, x + s / 2, y + s - 2, 2, INK);
    } else if (id === "cake") {
      add(g, "rect", { x: x + 6, y: y + 16, width: s - 12, height: 16, rx: 3, fill: "#fb7185", stroke: INK, "stroke-width": 2 });
      add(g, "path", { d: "M" + (x + 6) + " " + (y + 18) + " Q" + (x + 14) + " " + (y + 8) + " " + (x + 22) + " " + (y + 18) + " Q" + (x + 30) + " " + (y + 8) + " " + (x + s - 6) + " " + (y + 18), fill: "#fecdd3", stroke: INK, "stroke-width": 2 });
    } else if (id === "hat") {
      add(g, "ellipse", { cx: x + s / 2, cy: y + 24, rx: s / 2 - 2, ry: 6, fill: "#1d4ed8", stroke: INK, "stroke-width": 2 });
      add(g, "path", { d: "M" + (x + 12) + " " + (y + 24) + " L" + (x + s / 2) + " " + (y + 4) + " L" + (x + s - 12) + " " + (y + 24) + " Z", fill: "#2563eb", stroke: INK, "stroke-width": 2 });
    } else if (id === "book") {
      add(g, "rect", { x: x + 8, y: y + 6, width: s - 16, height: s - 12, rx: 2, fill: "#93c5fd", stroke: INK, "stroke-width": 2 });
      line(g, x + s / 2, y + 8, x + s / 2, y + s - 8, 2, INK);
    } else if (id === "sticker") {
      add(g, "circle", { cx: x + s / 2, cy: y + s / 2, r: s / 2 - 6, fill: "#fde68a", stroke: INK, "stroke-width": 2 });
      add(g, "circle", { cx: x + s / 2 - 5, cy: y + s / 2 - 2, r: 2, fill: INK });
      add(g, "circle", { cx: x + s / 2 + 5, cy: y + s / 2 - 2, r: 2, fill: INK });
      add(g, "path", { d: "M" + (x + 12) + " " + (y + 22) + " Q" + (x + s / 2) + " " + (y + 30) + " " + (x + s - 12) + " " + (y + 22), fill: "none", stroke: INK, "stroke-width": 2 });
    } else {
      add(g, "circle", { cx: x + s / 2, cy: y + s / 2, r: s / 2 - 6, fill: "#cbd5e1", stroke: INK, "stroke-width": 2 });
    }
    return g;
  }

  function starPoints(cx, cy, r, ir) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var rad = -Math.PI / 2 + i * Math.PI / 5;
      var rr = i % 2 === 0 ? r : ir;
      pts.push((cx + Math.cos(rad) * rr).toFixed(1) + "," + (cy + Math.sin(rad) * rr).toFixed(1));
    }
    return pts.join(" ");
  }

  function shape(parent, kind, x, y, s, fill) {
    fill = fill || "#38bdf8";
    if (kind === "square") {
      add(parent, "rect", { x: x, y: y, width: s, height: s, rx: 4, fill: fill, stroke: INK, "stroke-width": 2.5 });
    } else if (kind === "triangle") {
      poly(parent, [[x + s / 2, y + 2], [x + s - 2, y + s - 2], [x + 2, y + s - 2]], fill, INK, 2.5);
    } else {
      add(parent, "circle", { cx: x + s / 2, cy: y + s / 2, r: s / 2 - 2, fill: fill, stroke: INK, "stroke-width": 2.5 });
    }
  }

  function bee(parent, x, y, s) {
    add(parent, "ellipse", { cx: x - s * 0.35, cy: y, rx: s * 0.28, ry: s * 0.18, fill: "#e0f2fe", stroke: INK, "stroke-width": 1 });
    add(parent, "ellipse", { cx: x + s * 0.35, cy: y, rx: s * 0.28, ry: s * 0.18, fill: "#e0f2fe", stroke: INK, "stroke-width": 1 });
    add(parent, "circle", { cx: x, cy: y, r: s * 0.34, fill: "#facc15", stroke: INK, "stroke-width": 1.4 });
    line(parent, x - s * 0.12, y - s * 0.28, x - s * 0.12, y + s * 0.28, 1.6, INK);
    line(parent, x + s * 0.12, y - s * 0.28, x + s * 0.12, y + s * 0.28, 1.6, INK);
  }

  function drawBalance(scene) {
    var scales = scene.scales || [];
    var block = 188;
    var h = 30 + scales.length * block;
    var svg = svgRoot(360, h, "Hai chiếc cân. Đĩa thấp hơn là đĩa nặng hơn.");
    txt(svg, 180, 22, "Đĩa thấp hơn là đĩa nặng hơn", 14, { fill: "#1d4e89" });
    scales.forEach(function (sc, i) {
      var top = 32 + i * block;
      txt(svg, 180, top + 18, "Cân " + (i + 1), 13, { fill: "#64748b" });
      var cx = 180;
      var cy = top + 108;
      var drop = sc.low === "left" ? 16 : sc.low === "right" ? -16 : 0;
      var lx = 78;
      var rx = 282;
      var ly = cy + drop;
      var ry = cy - drop;
      poly(svg, [[cx - 18, cy + 34], [cx + 18, cy + 34], [cx, cy + 6]], "#94a3b8", INK, 2);
      add(svg, "rect", { x: cx - 30, y: cy + 34, width: 60, height: 8, rx: 3, fill: "#475569" });
      line(svg, lx, ly, rx, ry, 6, "#334155");
      add(svg, "circle", { cx: cx, cy: cy, r: 6, fill: "#fbbf24", stroke: INK, "stroke-width": 2 });
      [["left", lx, ly, sc.left], ["right", rx, ry, sc.right]].forEach(function (side) {
        var px = side[1];
        var py = side[2];
        line(svg, px, py, px, py + 14, 2, "#64748b");
        line(svg, px - 32, py + 14, px + 32, py + 14, 4, "#0f172a");
        var items = side[3] || [];
        var gap = 36;
        var start = px - ((items.length - 1) * gap) / 2 - 16;
        items.forEach(function (id, k) {
          icon(svg, id, start + k * gap, py - 48, 34);
        });
        var label = items.map(function (id) { return ICONS[id] || id; }).join(" + ");
        txt(svg, px, py + 34, label, 12);
      });
    });
    return svg;
  }

  function drawBees(scene) {
    var counts = scene.counts || [];
    var sizes = scene.sizes || counts.map(function (_, i) { return i + 1; });
    var svg = svgRoot(360, 360, "Các nhóm ong xếp theo quy luật");
    var cardW = 104;
    counts.forEach(function (count, i) {
      var col = i % 3;
      var row = Math.floor(i / 3);
      drawBeeCard(svg, 16 + col * (cardW + 8), 8 + row * 168, cardW, sizes[i] || (i + 1), count, "Nhóm " + (i + 1), scene.fill === "all");
    });
    var qCol = counts.length % 3;
    var qRow = Math.floor(counts.length / 3);
    var qx = 16 + qCol * (cardW + 8);
    var qy = 8 + qRow * 168;
    add(svg, "rect", { x: qx, y: qy + 22, width: cardW, height: 112, rx: 10, fill: "#f8fafc", stroke: "#94a3b8", "stroke-width": 2, "stroke-dasharray": "5 4" });
    txt(svg, qx + cardW / 2, qy + 88, "?", 36, { fill: "#1d4e89" });
    txt(svg, qx + cardW / 2, qy + 154, "Nhóm " + (counts.length + 1), 13);
    return svg;
  }

  function drawBeeCard(svg, x, y, w, size, count, label, fillAll) {
    add(svg, "rect", { x: x, y: y + 18, width: w, height: 118, rx: 10, fill: "#fff", stroke: "#cbd5e1", "stroke-width": 2 });
    var grid = Math.max(1, size);
    var pad = 8;
    var cell = (w - pad * 2) / grid;
    var placed = 0;
    var need = fillAll ? grid * grid : count;
    for (var r = 0; r < grid; r++) {
      for (var c = 0; c < grid; c++) {
        var cx = x + pad + c * cell;
        var cy = y + 26 + r * cell;
        add(svg, "rect", { x: cx + 1, y: cy + 1, width: cell - 2, height: cell - 2, rx: 2, fill: "#f8fafc", stroke: "#e2e8f0", "stroke-width": 1 });
        if (placed < need) {
          bee(svg, cx + cell / 2, cy + cell / 2, Math.max(8, cell * 0.55));
          placed += 1;
        }
      }
    }
    txt(svg, x + w / 2, y + 152, label, 13);
  }

  function dots(parent, x, y, n, fill) {
    var shown = Math.min(n, 8);
    for (var i = 0; i < shown; i++) {
      add(parent, "circle", { cx: x + (i % 4) * 18, cy: y + Math.floor(i / 4) * 18, r: 7, fill: fill, stroke: INK, "stroke-width": 1.5 });
    }
  }

  function drawQueue(scene) {
    var before = Math.max(0, Math.min(12, scene.before || 0));
    var after = Math.max(0, Math.min(12, scene.after || 0));
    var name = scene.name || "Bạn";
    var svg = svgRoot(360, 150, "Hàng học sinh");
    add(svg, "rect", { x: 12, y: 36, width: 108, height: 96, rx: 14, fill: "#f8fafc", stroke: "#cbd5e1", "stroke-width": 2 });
    add(svg, "rect", { x: 132, y: 36, width: 96, height: 96, rx: 14, fill: "#fff7ed", stroke: "#b45309", "stroke-width": 3 });
    add(svg, "rect", { x: 240, y: 36, width: 108, height: 96, rx: 14, fill: "#f8fafc", stroke: "#cbd5e1", "stroke-width": 2 });
    txt(svg, 66, 56, "Trước", 13, { fill: "#64748b" });
    txt(svg, 180, 56, name, 16, { fill: "#9a3412" });
    txt(svg, 294, 56, "Sau", 13, { fill: "#64748b" });
    txt(svg, 66, 84, String(before), 26, { fill: "#1d4e89" });
    txt(svg, 294, 84, String(after), 26, { fill: "#1d4e89" });
    dots(svg, 36, 100, before, "#38bdf8");
    dots(svg, 258, 100, after, "#a78bfa");
    return svg;
  }

  function drawWeek(scene) {
    var steps = scene.steps || [];
    var svg = svgRoot(360, 132, "Các mốc ngày");
    var w = steps.length ? Math.min(108, Math.floor(320 / steps.length)) : 100;
    steps.forEach(function (step, i) {
      var x = 16 + i * (w + 10);
      add(svg, "rect", { x: x, y: 28, width: w, height: 78, rx: 14, fill: step.day === "?" ? "#eff6ff" : "#fff", stroke: step.day === "?" ? "#2563eb" : "#cbd5e1", "stroke-width": 2.5 });
      txt(svg, x + w / 2, 52, step.label || "", 12, { fill: "#64748b" });
      txt(svg, x + w / 2, 82, step.day || "", 16, { fill: "#1d4e89" });
      if (i < steps.length - 1) txt(svg, x + w + 5, 74, "→", 16, { fill: "#94a3b8" });
    });
    return svg;
  }

  function drawChips(scene, word) {
    var terms = scene.terms || [];
    var svg = svgRoot(360, 110, "Dãy số");
    var n = Math.max(1, terms.length);
    var chip = n > 6 ? 34 : n > 5 ? 40 : 46;
    var gap = Math.min(chip + 18, Math.floor(336 / n));
    var start = 180 - ((n - 1) * gap) / 2;
    terms.forEach(function (term, i) {
      var label = String(term);
      var x = start + i * gap;
      add(svg, "rect", { x: x - chip / 2, y: 30, width: chip, height: chip, rx: 12, fill: label === "?" ? "#eff6ff" : "#fff7ed", stroke: INK, "stroke-width": 2 });
      txt(svg, x, 30 + chip * 0.68, label, label.length > 2 ? 14 : (chip > 40 ? 22 : 16));
      if (word && i < terms.length - 1) txt(svg, x + gap / 2, 30 + chip * 0.62, word, 14, { fill: "#64748b" });
    });
    return svg;
  }

  function drawSymbols(scene) {
    var rows = scene.rows || [];
    var h = 24 + rows.length * 64;
    var svg = svgRoot(360, h, "Phép tính bằng hình");
    rows.forEach(function (row, i) {
      var y = 16 + i * 64;
      var x = 16;
      var count = Math.max(0, Math.min(6, row.count || 0));
      for (var k = 0; k < count; k++) {
        icon(svg, row.icon || "apple", x, y, 40);
        x += 42;
        if (k < count - 1) txt(svg, x - 4, y + 28, "+", 18, { fill: "#64748b" });
      }
      if (row.plus != null) {
        txt(svg, x + 8, y + 28, "+", 18, { fill: "#64748b" });
        txt(svg, x + 36, y + 30, String(row.plus), 22);
        x += 56;
      }
      if (row.icon2) {
        txt(svg, x + 8, y + 28, "+", 18, { fill: "#64748b" });
        icon(svg, row.icon2, x + 18, y, 40);
        x += 62;
      }
      txt(svg, x + 16, y + 30, "=", 20, { fill: "#64748b" });
      txt(svg, x + 52, y + 32, row.result == null ? "?" : String(row.result), 26, { fill: "#1d4e89" });
    });
    return svg;
  }

  function drawDigits(scene) {
    var cards = scene.cards || [];
    var svg = svgRoot(360, 130, "Các chữ số");
    txt(svg, 180, 28, scene.note || "Ghép số có 2 chữ số", 14, { fill: "#1d4e89" });
    var gap = 70;
    var start = 180 - ((cards.length - 1) * gap) / 2;
    cards.forEach(function (n, i) {
      var x = start + i * gap;
      add(svg, "rect", { x: x - 26, y: 46, width: 52, height: 64, rx: 12, fill: "#fff", stroke: "#1d4e89", "stroke-width": 3 });
      txt(svg, x, 90, String(n), 32);
    });
    return svg;
  }

  function drawParity(scene) {
    var n = Math.max(0, Math.min(20, scene.n || 0));
    var svg = svgRoot(360, 150, "Các chấm xếp thành cặp");
    txt(svg, 180, 28, String(n), 28, { fill: "#1d4e89" });
    for (var i = 0; i < n; i++) {
      var col = i % 2;
      var row = Math.floor(i / 2);
      var cx = 180 - 18 + col * 28;
      var cy = 52 + row * 22;
      add(svg, "circle", { cx: cx, cy: cy, r: 8, fill: col === 0 && i + 1 === n && n % 2 === 1 ? "#fb7185" : "#38bdf8", stroke: INK, "stroke-width": 1.5 });
    }
    return svg;
  }

  function drawTriangles(scene) {
    var kind = scene.kind || "half";
    var svg = svgRoot(360, 230, "Đếm hình tam giác");
    if (kind === "diag" || kind === "one") {
      var x = 90;
      var y = 36;
      var s = 170;
      add(svg, "rect", { x: x, y: y, width: s, height: s, fill: "#eff6ff", stroke: INK, "stroke-width": 3 });
      line(svg, x, y, x + s, y + s, 3, "#1d4e89");
      if (kind === "diag") line(svg, x + s, y, x, y + s, 3, "#1d4e89");
      return svg;
    }
    var A = [180, 28];
    var B = [40, 200];
    var C = [320, 200];
    poly(svg, [A, B, C], "#eff6ff", INK, 3);
    if (kind === "half") {
      line(svg, A[0], A[1], 180, 200, 3, "#1d4e89");
    } else {
      var D = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      var E = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
      var F = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
      line(svg, D[0], D[1], E[0], E[1], 3, "#1d4e89");
      line(svg, E[0], E[1], F[0], F[1], 3, "#1d4e89");
      line(svg, F[0], F[1], D[0], D[1], 3, "#1d4e89");
    }
    return svg;
  }

  function drawGrid(scene) {
    var cols = Math.max(1, Math.min(4, scene.cols || 1));
    var rows = Math.max(1, Math.min(3, scene.rows || 1));
    var svg = svgRoot(360, 220, "Lưới hình");
    var cell = 64;
    var ox = (360 - cols * cell) / 2;
    var oy = (220 - rows * cell) / 2;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        add(svg, "rect", {
          x: ox + c * cell, y: oy + r * cell, width: cell, height: cell,
          fill: ((r + c) % 2 === 0) ? "#eff6ff" : "#fff7ed",
          stroke: INK, "stroke-width": 3
        });
      }
    }
    return svg;
  }

  function drawOverlap(scene) {
    var svg = svgRoot(360, 220, "Hai hình vuông chồng nhau");
    add(svg, "rect", { x: 50, y: 24, width: 110, height: 110, fill: "rgba(56,189,248,0.55)", stroke: INK, "stroke-width": 3 });
    add(svg, "rect", { x: 100, y: 74, width: 110, height: 110, fill: "rgba(251,191,36,0.55)", stroke: "#b45309", "stroke-width": 3 });
    return svg;
  }

  function cube(parent, x, y, s, ghost) {
    var w = s;
    var h = s * 0.5;
    var t = s * 0.72;
    var top = [[x, y], [x + w, y + h / 2], [x, y + h], [x - w, y + h / 2]];
    var left = [[x - w, y + h / 2], [x, y + h], [x, y + h + t], [x - w, y + h / 2 + t]];
    var right = [[x, y + h], [x + w, y + h / 2], [x + w, y + h / 2 + t], [x, y + h + t]];
    var a = ghost ? "0.55" : "1";
    poly(parent, top, ghost ? "#e2e8f0" : "#fde68a", INK, 2).setAttribute("opacity", a);
    poly(parent, left, ghost ? "#cbd5e1" : "#38bdf8", INK, 2).setAttribute("opacity", a);
    poly(parent, right, ghost ? "#94a3b8" : "#0284c7", INK, 2).setAttribute("opacity", a);
  }

  function drawCubes(scene) {
    var front = scene.front || scene.cols || [1];
    var back = scene.back || null;
    var svg = svgRoot(360, 240, "Các khối lập phương xếp chồng");
    var s = 26;
    var rows = back ? [back, front] : [front];
    rows.forEach(function (heights, rowFromBack) {
      var depth = back ? rowFromBack : 1;
      for (var col = heights.length - 1; col >= 0; col--) {
        var n = heights[col] || 0;
        for (var level = 0; level < n; level++) {
          var x = 188 + col * 40 - (depth - 1) * 46;
          var y = 118 + (depth - 1) * 42 - level * 22;
          cube(svg, x, y, s, false);
        }
      }
    });
    if (back) {
      txt(svg, 250, 36, "hàng sau", 12, { fill: "#64748b" });
      txt(svg, 130, 168, "hàng trước", 12, { fill: "#1d4e89" });
    }
    txt(svg, 180, 224, back ? "Đếm cả hàng trước và hàng sau" : "Đếm mọi khối nhìn thấy", 13, { fill: "#1d4e89" });
    return svg;
  }

  function drawMirror(scene) {
    var kind = scene.kind || "house";
    var svg = svgRoot(360, 210, "Hình và đường đối xứng");
    if (kind === "rect") {
      add(svg, "rect", { x: 70, y: 50, width: 220, height: 110, rx: 8, fill: "#bfdbfe", stroke: INK, "stroke-width": 3 });
      line(svg, 180, 36, 180, 176, 2, "#b45309");
      line(svg, 56, 105, 304, 105, 2, "#1d4ed8");
      txt(svg, 180, 28, "đường dọc", 12, { fill: "#b45309" });
      txt(svg, 40, 108, "ngang", 12, { fill: "#1d4ed8", anchor: "start" });
      return svg;
    }
    add(svg, "polygon", { points: "180,28 250,90 110,90", fill: "#fecaca", stroke: INK, "stroke-width": 3 });
    add(svg, "rect", { x: 120, y: 90, width: 120, height: 80, fill: "#bfdbfe", stroke: INK, "stroke-width": 3 });
    if (kind === "door") {
      add(svg, "rect", { x: 136, y: 120, width: 24, height: 50, rx: 2, fill: "#b45309", stroke: INK, "stroke-width": 2 });
    } else if (kind === "flag") {
      line(svg, 150, 40, 150, 180, 4, "#334155");
      poly(svg, [[150, 48], [230, 70], [150, 96]], "#ef4444", INK, 2);
    }
    if (kind !== "flag") {
      add(svg, "line", { x1: 180, y1: 16, x2: 180, y2: 190, stroke: "#b45309", "stroke-width": 2, "stroke-dasharray": "5 4" });
    }
    return svg;
  }

  function drawShapePat(scene) {
    var items = scene.items || [];
    var svg = svgRoot(360, 120, "Quy luật hình");
    var n = Math.max(1, items.length);
    var s = n > 5 ? 40 : 52;
    var gap = s + 8;
    var start = (360 - (n * gap - 8)) / 2;
    items.forEach(function (it, i) {
      var x = start + i * gap;
      if (it === "?") {
        add(svg, "rect", { x: x, y: 32, width: s, height: s, rx: 10, fill: "#eff6ff", stroke: "#2563eb", "stroke-width": 2.5 });
        txt(svg, x + s / 2, 32 + s * 0.68, "?", n > 5 ? 22 : 28);
      } else {
        shape(svg, it, x, 32, s, it === "triangle" ? "#fb7185" : it === "square" ? "#38bdf8" : "#fbbf24");
      }
    });
    return svg;
  }

  function drawOutfits(scene) {
    var tops = scene.tops || ["#ef4444", "#2563eb"];
    var bottoms = scene.bottoms || ["#111827"];
    var svg = svgRoot(360, 180, "Áo và quần để ghép bộ");
    txt(svg, 90, 28, "Áo", 16, { fill: "#1d4e89" });
    txt(svg, 260, 28, "Quần", 16, { fill: "#1d4e89" });
    tops.forEach(function (color, i) {
      var x = 30 + (i % 3) * 48;
      var y = 44 + Math.floor(i / 3) * 58;
      add(svg, "path", {
        d: "M" + x + " " + (y + 16) + " L" + (x + 8) + " " + y + " H" + (x + 28) + " L" + (x + 36) + " " + (y + 16) + " V" + (y + 40) + " H" + x + " Z",
        fill: color, stroke: INK, "stroke-width": 2
      });
    });
    bottoms.forEach(function (color, i) {
      var x = 220 + (i % 3) * 42;
      var y = 48 + Math.floor(i / 3) * 58;
      add(svg, "path", {
        d: "M" + x + " " + y + " H" + (x + 28) + " L" + (x + 32) + " " + (y + 42) + " H" + (x + 20) + " L" + (x + 14) + " " + (y + 16) + " L" + (x + 8) + " " + (y + 42) + " H" + (x - 4) + " Z",
        fill: color, stroke: INK, "stroke-width": 2
      });
    });
    txt(svg, 180, 168, "Mỗi áo ghép với mỗi quần", 13, { fill: "#64748b" });
    return svg;
  }

  function drawPaths(scene) {
    var w = Math.max(1, Math.min(3, scene.w || 1));
    var h = Math.max(1, Math.min(3, scene.h || 1));
    var svg = svgRoot(360, 250, "Lưới đường đi, chỉ sang phải hoặc xuống");
    txt(svg, 180, 24, "Chỉ đi sang phải hoặc xuống", 14, { fill: "#1d4e89" });
    var gap = 70;
    var ox = (360 - w * gap) / 2;
    var oy = 72;
    for (var r = 0; r <= h; r++) {
      for (var c = 0; c <= w; c++) {
        var x = ox + c * gap;
        var y = oy + r * gap;
        if (c < w) line(svg, x, y, x + gap, y, 3, "#cbd5e1");
        if (r < h) line(svg, x, y, x, y + gap, 3, "#cbd5e1");
      }
    }
    for (var rr = 0; rr <= h; rr++) {
      for (var cc = 0; cc <= w; cc++) {
        var xx = ox + cc * gap;
        var yy = oy + rr * gap;
        var blocked = scene.block === "center" && w === 2 && h === 2 && cc === 1 && rr === 1;
        if (blocked) {
          txt(svg, xx, yy + 6, "✕", 22, { fill: "#b91c1c" });
        } else {
          add(svg, "circle", { cx: xx, cy: yy, r: 8, fill: "#fff", stroke: INK, "stroke-width": 2.5 });
        }
        if (cc === 0 && rr === 0) txt(svg, xx, yy - 14, "Đi", 13, { fill: "#15803d" });
        if (cc === w && rr === h) txt(svg, xx, yy + 26, "Đến", 13, { fill: "#1d4ed8" });
      }
    }
    return svg;
  }

  function drawBalls(scene) {
    var colors = scene.colors || [];
    var svg = svgRoot(360, 168, "Các viên bi màu");
    add(svg, "path", { d: "M40 70 H320 V128 Q180 160 40 128 Z", fill: "#e2e8f0", stroke: INK, "stroke-width": 2 });
    var slot = Math.min(78, Math.floor(300 / Math.max(1, colors.length)));
    var start = 180 - ((colors.length - 1) * slot) / 2;
    colors.forEach(function (c, i) {
      var n = Math.max(0, Math.min(4, c.n || 0));
      var x = start + i * slot;
      for (var k = 0; k < n; k++) {
        add(svg, "circle", {
          cx: x + (k % 2) * 16 - 8,
          cy: 96 - Math.floor(k / 2) * 16,
          r: 9,
          fill: c.fill || "#ef4444",
          stroke: INK,
          "stroke-width": 1.5
        });
      }
      txt(svg, x, 150, (c.name || "") + " " + (c.n || 0), 13);
    });
    return svg;
  }

  function drawItems(scene) {
    var groups = scene.groups || [{ icon: scene.icon || "candy", n: scene.n || 0 }];
    var svg = svgRoot(360, 48 + groups.length * 70, "Nhóm đồ vật");
    groups.forEach(function (g, gi) {
      var n = Math.max(0, Math.min(10, g.n || 0));
      var y = 16 + gi * 70;
      if ((g.n || 0) > 10) {
        icon(svg, g.icon || "candy", 24, y, 44);
        txt(svg, 120, y + 32, String(g.n), 28, { anchor: "start" });
      } else {
        for (var i = 0; i < n; i++) icon(svg, g.icon || "candy", 12 + i * 34, y, 32);
      }
    });
    return svg;
  }

  function drawPoly(scene) {
    var sides = Math.max(3, Math.min(8, scene.sides || 6));
    var svg = svgRoot(360, 220, "Hình có nhiều đỉnh");
    var pts = [];
    var cx = 180;
    var cy = 112;
    var r = 78;
    for (var i = 0; i < sides; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / sides;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    poly(svg, pts, "#dbeafe", INK, 3);
    pts.forEach(function (p) {
      add(svg, "circle", { cx: p[0], cy: p[1], r: 6, fill: "#fbbf24", stroke: INK, "stroke-width": 2 });
    });
    return svg;
  }

  function draw(scene) {
    if (!scene) return null;
    var svg = null;
    if (scene.fig === "balance") svg = drawBalance(scene);
    else if (scene.fig === "bees") svg = drawBees(scene);
    else if (scene.fig === "queue") svg = drawQueue(scene);
    else if (scene.fig === "week") svg = drawWeek(scene);
    else if (scene.fig === "sum") svg = drawChips(scene, "+");
    else if (scene.fig === "seq") svg = drawChips(scene, "→");
    else if (scene.fig === "symbols") svg = drawSymbols(scene);
    else if (scene.fig === "digits") svg = drawDigits(scene);
    else if (scene.fig === "parity") svg = drawParity(scene);
    else if (scene.fig === "triangles") svg = drawTriangles(scene);
    else if (scene.fig === "grid") svg = drawGrid(scene);
    else if (scene.fig === "overlap") svg = drawOverlap(scene);
    else if (scene.fig === "cubes") svg = drawCubes(scene);
    else if (scene.fig === "mirror") svg = drawMirror(scene);
    else if (scene.fig === "shapepat") svg = drawShapePat(scene);
    else if (scene.fig === "outfits") svg = drawOutfits(scene);
    else if (scene.fig === "paths") svg = drawPaths(scene);
    else if (scene.fig === "balls") svg = drawBalls(scene);
    else if (scene.fig === "items") svg = drawItems(scene);
    else if (scene.fig === "poly") svg = drawPoly(scene);
    if (!svg) return null;
    var box = document.createElement("div");
    box.className = "scene scene-diagram";
    box.appendChild(svg);
    if (scene.caption) {
      var cap = document.createElement("p");
      cap.className = "diagram-cap";
      cap.textContent = scene.caption;
      box.appendChild(cap);
    }
    return box;
  }

  function str(v, n) {
    return String(v || "").slice(0, n || 24);
  }

  function num(v, lo, hi) {
    var x = Math.round(Number(v) || 0);
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
  }

  function iconList(list, max) {
    return (list || []).map(function (id) { return ICONS[id] ? id : ""; }).filter(Boolean).slice(0, max || 3);
  }

  function sanitize(scene) {
    if (!scene || !FIGS[scene.fig]) return null;
    var fig = scene.fig;
    var out = { layout: "diagram", fig: fig };
    if (scene.caption) out.caption = str(scene.caption, 80);
    if (fig === "balance") {
      out.scales = (scene.scales || []).slice(0, 3).map(function (sc) {
        return {
          low: sc.low === "right" || sc.low === "level" ? sc.low : "left",
          left: iconList(sc.left, 3),
          right: iconList(sc.right, 3)
        };
      }).filter(function (sc) { return sc.left.length || sc.right.length; });
      if (!out.scales.length) return null;
      return out;
    }
    if (fig === "bees") {
      out.counts = (scene.counts || []).map(function (n) { return num(n, 0, 25); }).slice(0, 4);
      out.sizes = (scene.sizes || []).map(function (n) { return num(n, 1, 4); }).slice(0, 4);
      out.fill = scene.fill === "all" ? "all" : "some";
      if (!out.counts.length) return null;
      return out;
    }
    if (fig === "queue") {
      out.before = num(scene.before, 0, 12);
      out.after = num(scene.after, 0, 12);
      out.name = str(scene.name, 12) || "Bạn";
      return out;
    }
    if (fig === "week") {
      out.steps = (scene.steps || []).slice(0, 3).map(function (step) {
        return { label: str(step.label, 16), day: str(step.day, 12) };
      });
      if (!out.steps.length) return null;
      return out;
    }
    if (fig === "sum" || fig === "seq") {
      out.terms = (scene.terms || []).map(function (t) { return str(t, 4); }).slice(0, 8);
      if (out.terms.length < 2) return null;
      return out;
    }
    if (fig === "symbols") {
      out.rows = (scene.rows || []).slice(0, 3).map(function (row) {
        var item = {
          icon: ICONS[row.icon] ? row.icon : "apple",
          count: num(row.count, 0, 6)
        };
        if (row.plus != null) item.plus = num(row.plus, 0, 30);
        if (row.icon2 && ICONS[row.icon2]) item.icon2 = row.icon2;
        if (row.result != null) item.result = num(row.result, 0, 99);
        return item;
      });
      if (!out.rows.length) return null;
      return out;
    }
    if (fig === "digits") {
      out.cards = (scene.cards || []).map(function (n) { return num(n, 0, 9); }).slice(0, 4);
      out.note = str(scene.note, 40);
      if (out.cards.length < 2) return null;
      return out;
    }
    if (fig === "parity") {
      out.n = num(scene.n, 0, 20);
      return out;
    }
    if (fig === "triangles") {
      out.kind = scene.kind === "mid" || scene.kind === "diag" || scene.kind === "one" ? scene.kind : "half";
      return out;
    }
    if (fig === "grid") {
      out.cols = num(scene.cols, 1, 4);
      out.rows = num(scene.rows, 1, 3);
      return out;
    }
    if (fig === "overlap") return out;
    if (fig === "cubes") {
      out.front = (scene.front || scene.cols || []).map(function (n) { return num(n, 0, 4); }).slice(0, 4);
      if (scene.back) out.back = scene.back.map(function (n) { return num(n, 0, 4); }).slice(0, 4);
      if (!out.front.length) return null;
      return out;
    }
    if (fig === "mirror") {
      out.kind = scene.kind === "door" || scene.kind === "flag" || scene.kind === "rect" ? scene.kind : "house";
      return out;
    }
    if (fig === "shapepat") {
      out.items = (scene.items || []).map(function (it) {
        return it === "?" || SHAPES[it] ? it : "circle";
      }).slice(0, 8);
      if (out.items.length < 2) return null;
      return out;
    }
    if (fig === "outfits") {
      out.tops = (scene.tops || []).map(function (c) { return /^#[0-9a-fA-F]{6}$/.test(c) ? c : "#ef4444"; }).slice(0, 4);
      out.bottoms = (scene.bottoms || []).map(function (c) { return /^#[0-9a-fA-F]{6}$/.test(c) ? c : "#111827"; }).slice(0, 4);
      if (!out.tops.length || !out.bottoms.length) return null;
      return out;
    }
    if (fig === "paths") {
      out.w = num(scene.w, 1, 3);
      out.h = num(scene.h, 1, 3);
      if (scene.block === "center") out.block = "center";
      return out;
    }
    if (fig === "balls") {
      out.colors = (scene.colors || []).slice(0, 4).map(function (c) {
        return {
          name: str(c.name, 10),
          n: num(c.n, 0, 6),
          fill: /^#[0-9a-fA-F]{6}$/.test(c.fill || "") ? c.fill : "#ef4444"
        };
      });
      if (!out.colors.length) return null;
      return out;
    }
    if (fig === "items") {
      var groups = scene.groups || [{ icon: scene.icon, n: scene.n }];
      out.groups = groups.slice(0, 3).map(function (g) {
        return { icon: ICONS[g.icon] ? g.icon : "candy", n: num(g.n, 0, 20) };
      });
      return out;
    }
    if (fig === "poly") {
      out.sides = num(scene.sides, 3, 8);
      return out;
    }
    return null;
  }

  HV.timoArt = { draw: draw, sanitize: sanitize, icons: ICONS };
})(globalThis.HV = globalThis.HV || {});
