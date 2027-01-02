(function (HV) {
  "use strict";

  /* Lâu đài khối băng của Elsa (Mon).
     Isometric 3D stacks of translucent ice cubes drawn as original SVG.
     3 levels, 10 questions each:
       - Cấp 1 (Dễ): no hidden cubes, up to 6 cubes (easy-star cap: 1 star on 10/10)
       - Cấp 2 (Vừa, ×2 sao): hidden support cubes, up to 10 cubes
       - Cấp 3 (Khó, ×3 sao): mixed counting + front/top view with 3 choices
     Correct answer: ting + sparkle + exploded/separated layer reveal highlighting
     hidden cubes + HoaiMy explanation. Occasional Mon-only praise BEFORE explanation.
     Wrong answer: gentle wiggle only, never a buzzer.
     Stars on finish screen only; NEVER writes to sổ sao or Firestore. */

  var U = HV.util;
  var el = U.el;

  var PROMPT_COUNT = "Đếm tất cả các khối băng trong lâu đài của Elsa nhé!";
  var PROMPT_HIDDEN = "Đếm hết các khối băng, cả những khối ẩn bên dưới nhé!";
  var PROMPT_TOP = "Nhìn lâu đài từ trên xuống sẽ thấy hình nào?";
  var PROMPT_FRONT = "Nhìn lâu đài từ phía trước sẽ thấy hình nào?";

  var PRAISES_MON = [
    "Elsa khen Mon giỏi quá!",
    "Pom vẫy đuôi khen Mon nè!",
    "Mon tinh mắt quá!"
  ];

  var FINISH_MON = [
    "Elsa khen Mon đếm khối băng siêu đỉnh!",
    "Mon thông minh quá, Pom vẫy đuôi khen nè!"
  ];

  function countGrid(grid) {
    var total = 0;
    for (var r = 0; r < grid.length; r++) {
      for (var c = 0; c < grid[r].length; c++) {
        total += grid[r][c] || 0;
      }
    }
    return total;
  }

  function layerCounts(grid) {
    var maxH = 0;
    for (var r = 0; r < grid.length; r++) {
      for (var c = 0; c < grid[r].length; c++) {
        if ((grid[r][c] || 0) > maxH) maxH = grid[r][c];
      }
    }
    var layers = [];
    for (var z = 0; z < maxH; z++) {
      var cnt = 0;
      for (var r2 = 0; r2 < grid.length; r2++) {
        for (var c2 = 0; c2 < grid[r2].length; c2++) {
          if ((grid[r2][c2] || 0) > z) cnt += 1;
        }
      }
      layers.push(cnt);
    }
    return layers;
  }

  function isCubeHidden(grid, r, c, z) {
    var R = grid.length;
    var C = grid[0].length;
    var topCov = z + 1 < (grid[r][c] || 0);
    var leftFrontCov = r + 1 < R && (grid[r + 1][c] || 0) > z;
    var rightFrontCov = c + 1 < C && (grid[r][c + 1] || 0) > z;
    var diagCov = r + 1 < R && c + 1 < C && (grid[r + 1][c + 1] || 0) > z + 1;
    return (topCov && leftFrontCov && rightFrontCov) || (topCov && diagCov);
  }

  function hasHiddenCubes(grid) {
    for (var r = 0; r < grid.length; r++) {
      for (var c = 0; c < grid[r].length; c++) {
        var h = grid[r][c] || 0;
        for (var z = 0; z < h; z++) {
          if (isCubeHidden(grid, r, c, z)) return true;
        }
      }
    }
    return false;
  }

  function topView(grid) {
    return grid.map(function (row) {
      return row.map(function (h) { return h > 0 ? 1 : 0; });
    });
  }

  function frontView(grid) {
    var C = grid[0].length;
    var out = [];
    for (var c = 0; c < C; c++) {
      var mx = 0;
      for (var r = 0; r < grid.length; r++) {
        if ((grid[r][c] || 0) > mx) mx = grid[r][c];
      }
      out.push(mx);
    }
    return out;
  }

  function buildCountExplain(grid) {
    var layers = layerCounts(grid);
    var total = countGrid(grid);
    if (layers.length === 1) {
      return "Có " + layers[0] + " khối băng ở tầng dưới, tất cả là " + total + " khối.";
    }
    if (layers.length === 2) {
      return "Có " + layers[0] + " khối ở tầng dưới và " + layers[1] + " khối ở tầng trên, tất cả là " + total + " khối.";
    }
    return "Có " + layers[0] + " khối ở tầng 1, " + layers[1] + " khối ở tầng 2 và " + layers[2] + " khối ở tầng 3, tất cả là " + total + " khối.";
  }

  function makeCountQ(id, grid, promptText) {
    return {
      id: id,
      kind: "count",
      grid: grid,
      answer: countGrid(grid),
      prompt: promptText || (hasHiddenCubes(grid) ? PROMPT_HIDDEN : PROMPT_COUNT),
      explain: buildCountExplain(grid)
    };
  }

  function makeTopQ(id, grid, distractors, explain) {
    var correct = topView(grid);
    return {
      id: id,
      kind: "view-top",
      grid: grid,
      prompt: PROMPT_TOP,
      correctShape: correct,
      choices: [
        { id: "a", shape: correct, ok: true },
        { id: "b", shape: distractors[0], ok: false },
        { id: "c", shape: distractors[1], ok: false }
      ],
      explain: explain
    };
  }

  function makeFrontQ(id, grid, distractors, explain) {
    var correct = frontView(grid);
    return {
      id: id,
      kind: "view-front",
      grid: grid,
      prompt: PROMPT_FRONT,
      correctShape: correct,
      choices: [
        { id: "a", shape: correct, ok: true },
        { id: "b", shape: distractors[0], ok: false },
        { id: "c", shape: distractors[1], ok: false }
      ],
      explain: explain
    };
  }

  var LEVEL1_ITEMS = [
    makeCountQ("kb1-1", [[1, 1], [1, 0]]),
    makeCountQ("kb1-2", [[1, 1, 1]]),
    makeCountQ("kb1-3", [[2, 1]]),
    makeCountQ("kb1-4", [[1, 1], [1, 1]]),
    makeCountQ("kb1-5", [[2, 1, 1]]),
    makeCountQ("kb1-6", [[2, 2]]),
    makeCountQ("kb1-7", [[3, 1, 1]]),
    makeCountQ("kb1-8", [[2, 2, 1]]),
    makeCountQ("kb1-9", [[1, 2], [2, 0]]),
    makeCountQ("kb1-10", [[3, 2, 1]])
  ];

  var LEVEL2_ITEMS = [
    makeCountQ("kb2-1", [[2, 1], [1, 1]]),
    makeCountQ("kb2-2", [[2, 2], [1, 1]]),
    makeCountQ("kb2-3", [[2, 1], [2, 1]]),
    makeCountQ("kb2-4", [[3, 1], [1, 1]]),
    makeCountQ("kb2-5", [[2, 2], [2, 1]]),
    makeCountQ("kb2-6", [[3, 2], [1, 1]]),
    makeCountQ("kb2-7", [[2, 1, 1], [1, 1, 1]]),
    makeCountQ("kb2-8", [[3, 2], [2, 1]]),
    makeCountQ("kb2-9", [[2, 2, 1], [1, 2, 1]]),
    makeCountQ("kb2-10", [[3, 2, 1], [2, 1, 1]])
  ];

  var LEVEL3_ITEMS = [
    makeCountQ("kb3-1", [[3, 2], [2, 2]]),
    makeTopQ(
      "kb3-2",
      [[2, 1, 0], [1, 1, 1]],
      [[[1, 1, 1], [1, 1, 0]], [[0, 1, 1], [1, 1, 1]]],
      "Nhìn từ trên xuống, hàng sau có 2 ô bên trái và hàng trước có đủ 3 ô."
    ),
    makeCountQ("kb3-3", [[3, 2, 1], [1, 1, 1]]),
    makeFrontQ(
      "kb3-4",
      [[2, 3, 1], [1, 1, 1]],
      [[1, 3, 2], [2, 2, 1]],
      "Nhìn từ phía trước, cột trái cao 2 khối, cột giữa cao 3 khối và cột phải cao 1 khối."
    ),
    makeCountQ("kb3-5", [[3, 3], [2, 1]]),
    makeTopQ(
      "kb3-6",
      [[1, 1, 1], [1, 0, 1]],
      [[[1, 0, 1], [1, 1, 1]], [[1, 1, 1], [1, 1, 0]]],
      "Nhìn từ trên xuống, hàng sau có đủ 3 ô, còn hàng trước khuyết 1 ô ở giữa."
    ),
    makeCountQ("kb3-7", [[3, 2, 1], [2, 2, 1]]),
    makeFrontQ(
      "kb3-8",
      [[3, 1, 2], [1, 1, 1]],
      [[2, 1, 3], [3, 2, 2]],
      "Nhìn từ phía trước, cột trái cao 3 khối, cột giữa cao 1 khối và cột phải cao 2 khối."
    ),
    makeCountQ("kb3-9", [[2, 2, 1], [2, 1, 1], [1, 1, 0]]),
    makeFrontQ(
      "kb3-10",
      [[1, 2, 3], [1, 1, 1]],
      [[3, 2, 1], [1, 3, 2]],
      "Nhìn từ phía trước, các cột cao dần từ trái sang phải: 1, 2 rồi 3 khối."
    )
  ];

  var LEVELS = [
    { id: 1, name: "Cấp 1", sub: "Dễ · đến 6 khối", mult: 1, maxNum: 8, items: LEVEL1_ITEMS },
    { id: 2, name: "Cấp 2", sub: "Khối ẩn · ×2 sao", mult: 2, maxNum: 10, items: LEVEL2_ITEMS },
    { id: 3, name: "Cấp 3", sub: "Góc nhìn · ×3 sao", mult: 3, maxNum: 12, items: LEVEL3_ITEMS }
  ];

  function shuffle(arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  /* Render translucent isometric ice castle SVG from a 2D height map.
     When revealed=true, layers separate slightly vertically and horizontally
     so hidden support cubes glow in warm gold-ice and become clearly visible. */
  function drawIceCastleSVG(grid, opts) {
    opts = opts || {};
    var revealed = !!opts.revealed;
    var showViewBadge = opts.viewHint || "";
    var R = grid.length;
    var C = grid[0].length;
    var maxH = 0;
    for (var r0 = 0; r0 < R; r0++) {
      for (var c0 = 0; c0 < C; c0++) {
        if ((grid[r0][c0] || 0) > maxH) maxH = grid[r0][c0];
      }
    }

    var s = (R >= 3 || C >= 3) ? 28 : 34;
    var u = s;
    var v = s * 0.5;
    var h = s * 0.82;
    var gapZ = revealed ? 16 : 0;
    var spread = revealed ? 5 : 0;

    /* Compute bounding box to auto-center cleanly inside 360x250 viewBox */
    var pts = [];
    for (var r = 0; r < R; r++) {
      for (var c = 0; c < C; c++) {
        var colH = grid[r][c] || 0;
        for (var z = 0; z < colH; z++) {
          var cx = (c - r) * (u + spread);
          var cy = (c + r) * (v + spread * 0.5) - z * (h + gapZ);
          pts.push({ x: cx - u, y: cy });
          pts.push({ x: cx + u, y: cy + 2 * v + h });
        }
      }
    }
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(function (p) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });
    var W = 360;
    var H = 250;
    var ox = (W - (minX + maxX)) / 2;
    var oy = (H - (minY + maxY)) / 2 + 6;

    var defs = '<defs>' +
      '<linearGradient id="kb-bg" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#e0f2fe"/>' +
        '<stop offset="65%" stop-color="#f0f9ff"/>' +
        '<stop offset="100%" stop-color="#dbeafe"/>' +
      '</linearGradient>' +
      '<linearGradient id="kb-top" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>' +
        '<stop offset="100%" stop-color="#bae6fd" stop-opacity="0.88"/>' +
      '</linearGradient>' +
      '<linearGradient id="kb-left" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#7dd3fc" stop-opacity="0.84"/>' +
        '<stop offset="100%" stop-color="#38bdf8" stop-opacity="0.88"/>' +
      '</linearGradient>' +
      '<linearGradient id="kb-right" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#38bdf8" stop-opacity="0.88"/>' +
        '<stop offset="100%" stop-color="#0284c7" stop-opacity="0.92"/>' +
      '</linearGradient>' +
      '<linearGradient id="kb-hid-top" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#fef9c3"/>' +
        '<stop offset="100%" stop-color="#fde047"/>' +
      '</linearGradient>' +
      '<linearGradient id="kb-hid-left" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#facc15"/>' +
        '<stop offset="100%" stop-color="#eab308"/>' +
      '</linearGradient>' +
      '<linearGradient id="kb-hid-right" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#f59e0b"/>' +
        '<stop offset="100%" stop-color="#d97706"/>' +
      '</linearGradient>' +
    '</defs>';

    var bg = '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="22" fill="url(#kb-bg)"/>' +
      /* Soft snow floor */
      '<ellipse cx="180" cy="218" rx="138" ry="20" fill="#bae6fd" opacity="0.55"/>' +
      /* Decorative snowflakes */
      '<g fill="#7dd3fc" opacity="0.55">' +
        '<circle cx="34" cy="34" r="3"/><circle cx="52" cy="56" r="2"/>' +
        '<circle cx="324" cy="38" r="3"/><circle cx="304" cy="62" r="2"/>' +
        '<circle cx="42" cy="184" r="2.2"/><circle cx="322" cy="176" r="2.5"/>' +
      '</g>';

    var cubesMarkup = [];
    /* Painter's order: back-to-front (r ascending, c ascending), bottom-to-top (z ascending) */
    for (var rr = 0; rr < R; rr++) {
      for (var cc = 0; cc < C; cc++) {
        var height = grid[rr][cc] || 0;
        for (var zz = 0; zz < height; zz++) {
          var hidden = isCubeHidden(grid, rr, cc, zz);
          var x = ox + (cc - rr) * (u + spread);
          var y = oy + (cc + rr) * (v + spread * 0.5) - zz * (h + gapZ);
          var topPts = [
            x + "," + y,
            (x + u) + "," + (y + v),
            x + "," + (y + 2 * v),
            (x - u) + "," + (y + v)
          ].join(" ");
          var leftPts = [
            (x - u) + "," + (y + v),
            x + "," + (y + 2 * v),
            x + "," + (y + 2 * v + h),
            (x - u) + "," + (y + v + h)
          ].join(" ");
          var rightPts = [
            x + "," + (y + 2 * v),
            (x + u) + "," + (y + v),
            (x + u) + "," + (y + v + h),
            x + "," + (y + 2 * v + h)
          ].join(" ");

          var topFill = (revealed && hidden) ? "url(#kb-hid-top)" : "url(#kb-top)";
          var leftFill = (revealed && hidden) ? "url(#kb-hid-left)" : "url(#kb-left)";
          var rightFill = (revealed && hidden) ? "url(#kb-hid-right)" : "url(#kb-right)";
          var strokeCol = (revealed && hidden) ? "#92400e" : "#0369a1";

          var shine = '<line x1="' + (x - u * 0.45) + '" y1="' + (y + v * 0.85) + '" x2="' + (x + u * 0.15) + '" y2="' + (y + v * 0.45) + '" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>';
          var hiddenStar = (revealed && hidden)
            ? '<circle cx="' + x + '" cy="' + (y + v) + '" r="5" fill="#fffbeb" stroke="#b45309" stroke-width="1.5"/>'
            : '';

          cubesMarkup.push(
            '<g class="kb-cube' + (hidden ? ' is-hidden-cube' : '') + '">' +
              '<polygon points="' + leftPts + '" fill="' + leftFill + '" stroke="' + strokeCol + '" stroke-width="2" stroke-linejoin="round"/>' +
              '<polygon points="' + rightPts + '" fill="' + rightFill + '" stroke="' + strokeCol + '" stroke-width="2" stroke-linejoin="round"/>' +
              '<polygon points="' + topPts + '" fill="' + topFill + '" stroke="' + strokeCol + '" stroke-width="2" stroke-linejoin="round"/>' +
              shine + hiddenStar +
            '</g>'
          );
        }
      }
    }

    var sparkles = revealed
      ? '<g class="kb-sparkles">' +
          '<text x="48" y="64" font-size="22">✨</text>' +
          '<text x="292" y="66" font-size="22">❄️</text>' +
          '<text x="298" y="198" font-size="20">✨</text>' +
        '</g>'
      : '';

    var viewArrow = "";
    if (showViewBadge === "top") {
      viewArrow = '<g class="kb-view-hint">' +
        '<rect x="12" y="10" width="122" height="28" rx="14" fill="#0284c7"/>' +
        '<text x="73" y="29" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">⬇ Nhìn từ trên</text>' +
      '</g>';
    } else if (showViewBadge === "front") {
      viewArrow = '<g class="kb-view-hint">' +
        '<rect x="12" y="10" width="132" height="28" rx="14" fill="#0284c7"/>' +
        '<text x="78" y="29" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">👀 Nhìn phía trước</text>' +
      '</g>';
    }

    var legend = "";
    if (revealed && hasHiddenCubes(grid)) {
      legend = '<g>' +
        '<rect x="192" y="10" width="156" height="26" rx="13" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>' +
        '<circle cx="208" cy="23" r="5" fill="#facc15" stroke="#92400e" stroke-width="1.4"/>' +
        '<text x="220" y="27" fill="#92400e" font-size="11.5" font-weight="800">Khối ẩn bên dưới</text>' +
      '</g>';
    }

    return '<svg class="kb-castle-svg' + (revealed ? ' is-revealed' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Lâu đài khối băng của Elsa">' +
      defs + bg + cubesMarkup.join("") + sparkles + viewArrow + legend +
    '</svg>';
  }

  /* Render 2D top-view grid choice SVG */
  function drawTopChoiceSVG(matrix) {
    var R = matrix.length;
    var C = matrix[0].length;
    var cell = 24;
    var gap = 4;
    var gw = C * cell + (C - 1) * gap;
    var gh = R * cell + (R - 1) * gap;
    var W = 110;
    var H = 84;
    var sx = (W - gw) / 2;
    var sy = (H - gh) / 2;
    var rects = [];
    for (var r = 0; r < R; r++) {
      for (var c = 0; c < C; c++) {
        var x = sx + c * (cell + gap);
        var y = sy + r * (cell + gap);
        if (matrix[r][c]) {
          rects.push('<rect x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" rx="5" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>');
          rects.push('<line x1="' + (x + 5) + '" y1="' + (y + 6) + '" x2="' + (x + 12) + '" y2="' + (y + 6) + '" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"/>');
        } else {
          rects.push('<rect x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" rx="5" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="3 3"/>');
        }
      }
    }
    return '<svg class="kb-view-svg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + rects.join("") + '</svg>';
  }

  /* Render 2D front-view stacked squares choice SVG */
  function drawFrontChoiceSVG(heights) {
    var C = heights.length;
    var maxH = 3;
    var cell = 20;
    var gap = 3;
    var gw = C * cell + (C - 1) * gap;
    var gh = maxH * cell + (maxH - 1) * gap;
    var W = 110;
    var H = 84;
    var sx = (W - gw) / 2;
    var sy = (H - gh) / 2 + 4;
    var rects = ['<line x1="' + (sx - 6) + '" y1="' + (sy + gh + 3) + '" x2="' + (sx + gw + 6) + '" y2="' + (sy + gh + 3) + '" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>'];
    for (var c = 0; c < C; c++) {
      var colH = heights[c] || 0;
      for (var z = 0; z < colH; z++) {
        var x = sx + c * (cell + gap);
        var y = sy + (maxH - 1 - z) * (cell + gap);
        rects.push('<rect x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" rx="4" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>');
        rects.push('<line x1="' + (x + 4) + '" y1="' + (y + 5) + '" x2="' + (x + 10) + '" y2="' + (y + 5) + '" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round"/>');
      }
    }
    return '<svg class="kb-view-svg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + rects.join("") + '</svg>';
  }

  var bag = {
    session: null,
    epoch: 0,
    timers: [],
    leave: function (hash) {
      clearTimers();
      if (HV.speech && HV.speech.cancel) HV.speech.cancel();
      bag.epoch += 1;
      bag.session = null;
      location.hash = hash || "#/c/mon";
    }
  };

  function clearTimers() {
    bag.timers.forEach(function (t) { clearTimeout(t); });
    bag.timers = [];
  }

  function later(fn, ms) {
    var ep = bag.epoch;
    var id = setTimeout(function () {
      if (bag.epoch !== ep) return;
      fn();
    }, ms);
    bag.timers.push(id);
    return id;
  }

  function renderIf() {
    if (HV.ui && HV.ui.render) HV.ui.render();
  }

  function sayVi(text, done) {
    if (!text || !HV.speech || !HV.speech.speak) {
      if (done) done();
      return;
    }
    var ep = bag.epoch;
    Promise.resolve(HV.speech.speak(text, { lang: "vi", keepSound: true })).then(function () {
      if (bag.epoch !== ep) return;
      if (done) done();
    }, function () {
      if (bag.epoch !== ep) return;
      if (done) done();
    });
  }

  function roundStars(firsts, total, mult) {
    if (mult === 1) {
      if (firsts >= total) return { stars: 1, note: "Bài dễ chỉ được 1 sao khi đúng hết cả bài. Thử Cấp 2 hoặc Cấp 3 để nhận ×2, ×3 sao nhé!" };
      return { stars: 0, note: "Bài dễ cần đúng hết mới có 1 sao. Thử lại nhé!" };
    }
    var base = firsts >= total ? 3 : firsts >= Math.ceil(total * 0.7) ? 2 : firsts >= 4 ? 1 : 0;
    return {
      stars: base * mult,
      note: base > 0 ? ("Nhiều sao ×" + mult + " vì bài tư duy không gian cấp khó hơn!") : "Cố lên nhé, làm thêm một vòng nữa!"
    };
  }

  function begin(levelId) {
    clearTimers();
    if (HV.speech && HV.speech.cancel) HV.speech.cancel();
    bag.epoch += 1;
    var lv = LEVELS[(levelId || 1) - 1] || LEVELS[0];
    bag.session = {
      child: "mon",
      level: lv,
      rounds: lv.items.map(function (it) {
        return {
          data: it,
          choices: it.choices ? shuffle(it.choices) : null,
          mistakes: 0,
          solved: false,
          exploded: false
        };
      }),
      index: 0,
      total: lv.items.length,
      firsts: 0,
      wiggleKey: "",
      phase: "play",
      speaking: false,
      prompted: -1,
      praiseLine: "",
      praiseSaid: false,
      award: null
    };
  }

  function onCorrect(round) {
    var s = bag.session;
    if (!s) return;
    round.solved = true;
    round.exploded = true;
    s.wiggleKey = "";
    if (round.mistakes === 0) s.firsts += 1;
    if (HV.audio && HV.audio.ting) HV.audio.ting();

    /* Occasional Mon-only praise BEFORE explanation */
    var shouldPraise = (s.index === 2 || s.index === 5 || s.index === 8);
    s.speaking = true;
    renderIf();
    later(function () {
      if (shouldPraise) {
        var praise = PRAISES_MON[Math.floor(s.index / 3) % PRAISES_MON.length];
        sayVi(praise, function () {
          sayVi(round.data.explain, function () {
            if (bag.session === s) { s.speaking = false; renderIf(); }
          });
        });
      } else {
        sayVi(round.data.explain, function () {
          if (bag.session === s) { s.speaking = false; renderIf(); }
        });
      }
    }, 300);
  }

  function pickNumber(num) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = s.rounds[s.index];
    if (!round || round.solved || round.data.kind !== "count") return;

    if (num === round.data.answer) {
      onCorrect(round);
      return;
    }

    /* Wrong answer: gentle wiggle ONLY (never buzzer) */
    round.mistakes += 1;
    s.wiggleKey = "num:" + num;
    renderIf();
    later(function () {
      if (bag.session === s) { s.wiggleKey = ""; renderIf(); }
    }, 420);
  }

  function pickViewChoice(choiceId) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = s.rounds[s.index];
    if (!round || round.solved || !round.choices) return;
    var chosen = null;
    for (var i = 0; i < round.choices.length; i++) {
      if (round.choices[i].id === choiceId) { chosen = round.choices[i]; break; }
    }
    if (!chosen) return;

    if (chosen.ok) {
      onCorrect(round);
      return;
    }

    round.mistakes += 1;
    s.wiggleKey = "view:" + choiceId;
    renderIf();
    later(function () {
      if (bag.session === s) { s.wiggleKey = ""; renderIf(); }
    }, 420);
  }

  function toggleReveal() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = s.rounds[s.index];
    if (!round || !round.solved) return;
    round.exploded = !round.exploded;
    renderIf();
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    if (HV.speech && HV.speech.cancel) HV.speech.cancel();
    if (s.index >= s.total - 1) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total, s.level.mult);
      s.praiseLine = FINISH_MON[Math.floor(Math.random() * FINISH_MON.length)];
      if (HV.fresh && HV.fresh.mark) HV.fresh.mark("mon", "khoi-bang");
      renderIf();
      return;
    }
    s.index += 1;
    s.wiggleKey = "";
    s.speaking = false;
    renderIf();
  }

  function card(child) {
    if (child !== "mon") return null;
    return el("button", {
      class: "play-card is-khoibang",
      "data-go": "#/khoi-bang/mon"
    }, [
      el("span", { class: "play-ico", text: "🧊" }),
      el("span", { class: "play-name", text: "Lâu đài khối băng của Elsa" }),
      el("span", { class: "play-sub", text: "Đếm khối băng 3D, tìm khối ẩn & góc nhìn · 3 cấp" }),
      el("span", { class: "pay-badge", text: "Mới" })
    ]);
  }

  function lesson(child) {
    if (child !== "mon") return null;
    var played = HV.fresh && HV.fresh.done ? HV.fresh.done("mon", "khoi-bang") : false;
    return el("button", {
      class: "ex-card" + (played ? " is-played" : " is-new"),
      "data-go": "#/khoi-bang/mon",
      "data-state": played ? "played" : "new"
    }, [
      el("span", { class: "ex-ico", text: "🧊" }),
      el("div", { class: "ex-body" }, [
        el("div", { class: "ex-title", text: "Lâu đài khối băng của Elsa" }),
        el("div", { class: "ex-sub", text: "Đếm khối băng 3D, tìm khối ẩn · Cấp 2 ×2 sao, Cấp 3 ×3 sao" })
      ])
    ]);
  }

  function view(child) {
    if (child !== "mon") {
      location.hash = "#/c/" + (child || "mon");
      return el("div");
    }
    if (!bag.session) begin(1);
    var s = bag.session;
    var root = el("section", { class: "screen khoibang-screen" });

    root.appendChild(el("div", { class: "topbar" }, [
      el("button", {
        class: "icon-btn",
        "aria-label": "Quay lại",
        text: "←",
        onclick: function () { bag.leave("#/c/mon"); }
      }),
      el("div", { class: "top-title" }, [
        el("strong", { text: "Lâu đài khối băng" }),
        el("span", { text: s.level.name + " · Câu " + Math.min(s.index + 1, s.total) + "/" + s.total })
      ]),
      el("button", {
        class: "icon-btn",
        "aria-label": "Nghe lại",
        text: "🔊",
        onclick: function () {
            var r = s.rounds[s.index];
            if (!r) return;
            sayVi(r.solved ? r.data.explain : r.data.prompt);
          }
      })
    ]));

    /* Level switcher */
    var lvBar = el("div", { class: "kb-levels" });
    LEVELS.forEach(function (lv) {
      lvBar.appendChild(el("button", {
        class: "kb-lv-btn" + (s.level.id === lv.id ? " is-active" : ""),
        "data-kb-level": String(lv.id),
        onclick: function () {
            if (s.level.id === lv.id && s.phase === "play") return;
            begin(lv.id);
            renderIf();
          }
      }, [
        el("strong", { text: lv.name + (lv.mult > 1 ? " ×" + lv.mult : "") }),
        el("span", { text: lv.sub })
      ]));
    });
    root.appendChild(lvBar);

    /* Finish screen — stars displayed ONLY here, NEVER written to sổ sao */
    if (s.phase === "done") {
      var award = s.award || { stars: 0, note: "" };
      var doneCard = el("div", { class: "kb-done" }, [
        el("div", { class: "kb-done-ico", text: "❄️🏰✨" }),
        el("h2", { text: "Hoàn thành " + s.level.name + "!" }),
        el("p", { class: "kb-done-sub", text: s.praiseLine }),
        el("div", { class: "kb-done-score", text: "Đúng ngay lần đầu: " + s.firsts + "/" + s.total + " câu" }),
        el("div", { class: "kb-done-stars", text: award.stars > 0 ? ("⭐ +" + award.stars + " sao thưởng vòng này") : "⭐ 0 sao (cố gắng thêm nhé!)" }),
        el("p", { class: "kb-done-note", text: award.note }),
        el("div", { class: "kb-done-actions" }, [
          el("button", {
            class: "btn primary",
            text: s.level.id < 3 ? ("Chơi Cấp " + (s.level.id + 1) + " →") : "Chơi lại",
            onclick: function () {
                begin(s.level.id < 3 ? s.level.id + 1 : 1);
                renderIf();
              }
          }),
          el("button", {
            class: "btn ghost",
            text: "Về góc của Mon",
            onclick: function () { bag.leave("#/c/mon"); }
          })
        ])
      ]);
      root.appendChild(doneCard);

      if (!s.praiseSaid) {
        s.praiseSaid = true;
        later(function () {
          if (HV.audio && HV.audio.fanfare) HV.audio.fanfare();
          later(function () { sayVi(s.praiseLine); }, 420);
        }, 120);
      }
      return root;
    }

    var round = s.rounds[s.index];
    var q = round.data;

    /* Auto-read prompt once per question */
    if (s.prompted !== s.index) {
      s.prompted = s.index;
      later(function () { sayVi(q.prompt); }, 220);
    }

    /* Progress bar */
    var bar = el("div", { class: "kb-progress" }, [
      el("div", { class: "kb-progress-fill", style: "width:" + Math.round(((s.index + (round.solved ? 1 : 0)) / s.total) * 100) + "%" })
    ]);
    root.appendChild(bar);

    /* Prompt banner */
    var promptBox = el("div", { class: "kb-prompt" }, [
      el("span", { class: "kb-elsa-badge", text: "❄️" }),
      el("p", { text: round.solved ? q.explain : q.prompt })
    ]);
    root.appendChild(promptBox);

    /* 3D Ice Castle Stage */
    var stage = el("div", { class: "kb-stage" + (round.solved ? " is-solved" : "") });
    var viewHint = q.kind === "view-top" ? "top" : q.kind === "view-front" ? "front" : "";
    stage.innerHTML = drawIceCastleSVG(q.grid, { revealed: round.exploded, viewHint: viewHint });
    root.appendChild(stage);

    /* Answer area */
    if (round.solved) {
      var layers = layerCounts(q.grid);
      var layerBadges = el("div", { class: "kb-layer-pills" });
      layers.forEach(function (cnt, idx) {
        layerBadges.appendChild(el("span", {
          class: "kb-layer-pill",
          text: "Tầng " + (idx + 1) + ": " + cnt + " khối"
        }));
      });
      var revealRow = el("div", { class: "kb-reveal-bar" }, [
        layerBadges,
        el("div", { class: "kb-reveal-actions" }, [
          el("button", {
            class: "btn ghost kb-toggle-btn",
            text: round.exploded ? "🧊 Xếp lại" : "✨ Tách tầng xem khối ẩn",
            onclick: toggleReveal
          }),
          el("button", {
            class: "btn primary kb-next-btn",
            text: s.index < s.total - 1 ? "Câu tiếp theo →" : "Xem kết quả ★",
            onclick: advance
          })
        ])
      ]);
      root.appendChild(revealRow);
    } else if (q.kind === "count") {
      var keypad = el("div", { class: "kb-keypad" });
      var maxN = s.level.maxNum || 10;
      for (var n = 1; n <= maxN; n++) {
        (function (val) {
          var key = "num:" + val;
          keypad.appendChild(el("button", {
            class: "kb-num-btn" + (s.wiggleKey === key ? " is-wiggle" : ""),
            "data-kb-num": String(val),
            text: String(val),
            onclick: function () { pickNumber(val); }
          }));
        })(n);
      }
      root.appendChild(keypad);
    } else {
      var vgrid = el("div", { class: "kb-view-choices" });
      round.choices.forEach(function (ch) {
        var key = "view:" + ch.id;
        var btn = el("button", {
          class: "kb-view-btn" + (s.wiggleKey === key ? " is-wiggle" : ""),
          "data-kb-view": ch.id,
          "data-kb-ok": ch.ok ? "1" : "0",
          onclick: function () { pickViewChoice(ch.id); }
        });
        btn.innerHTML = q.kind === "view-top" ? drawTopChoiceSVG(ch.shape) : drawFrontChoiceSVG(ch.shape);
        vgrid.appendChild(btn);
      });
      root.appendChild(vgrid);
    }

    return root;
  }

  HV.khoiBang = {
    view: view,
    card: card,
    lesson: lesson,
    LEVELS: LEVELS,
    countGrid: countGrid,
    layerCounts: layerCounts,
    hasHiddenCubes: hasHiddenCubes,
    isCubeHidden: isCubeHidden,
    topView: topView,
    frontView: frontView
  };
})(window.HV = window.HV || {});
