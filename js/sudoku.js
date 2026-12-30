(function (HV) {
  "use strict";

  /* Sudoku hình của Elsa (Mon).
     4x4 picture sudoku (Elsa, Pom, Rapunzel, Bông tuyết) progressing to hard
     rounds with numbers 1-4. 10 puzzles per session.
     Stars stay on the finish screen. This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var STAR_NOTE = "Nhiều sao ×2 vì bài này khó hơn.";
  var PROMPT_PIC = "Điền hình vào ô trống sao cho mỗi hàng, mỗi cột và mỗi ô vuông không trùng nhau nhé!";
  var PROMPT_NUM = "Cấp khó: Điền số 1 đến 4 sao cho mỗi hàng, mỗi cột và mỗi ô vuông không trùng nhau nhé!";
  var HINT_ROW = "Pom nhắc nè: hàng này đã có rồi!";
  var HINT_COL = "Pom nhắc nè: cột này đã có rồi!";
  var HINT_BOX = "Pom nhắc nè: ô vuông này đã có rồi!";
  var PRAISES_MON = [
    "Elsa khen Mon giỏi quá!",
    "Pom vẫy đuôi rồi nè!",
    "Tuyệt lắm!",
    "Giỏi quá!"
  ];
  var FINISH_MON = [
    "Elsa khen Mon giải Sudoku đỉnh quá!",
    "Mon thông minh quá, Pom vẫy đuôi khen nè!"
  ];

  /* 4 original SVG symbols for picture rounds */
  var PIC_SYMBOLS = [
    {
      id: 1,
      name: "Elsa",
      bg: "#e0f2fe",
      border: "#38bdf8",
      svg: '<svg viewBox="0 0 80 80" aria-hidden="true">' +
        '<circle cx="40" cy="40" r="36" fill="#e0f2fe"/>' +
        '<path d="M22 68 Q40 52 58 68 L62 76 L18 76 Z" fill="#38bdf8"/>' +
        '<path d="M48 34 Q62 46 56 68 Q50 70 48 60 Q52 48 44 38 Z" fill="#fef08a" stroke="#eab308" stroke-width="1.5"/>' +
        '<circle cx="40" cy="36" r="16" fill="#fde68a"/>' +
        '<path d="M24 34 Q26 16 40 16 Q54 16 56 34 Q48 24 40 25 Q32 24 24 34 Z" fill="#fef08a" stroke="#eab308" stroke-width="1.5"/>' +
        '<polygon points="31,20 35,11 40,17 45,11 49,20" fill="#7dd3fc" stroke="#0284c7" stroke-width="1.5"/>' +
        '<circle cx="34" cy="37" r="2.3" fill="#0f172a"/><circle cx="46" cy="37" r="2.3" fill="#0f172a"/>' +
        '<path d="M35 44 Q40 48 45 44" fill="none" stroke="#be123c" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="30" cy="41" r="2.6" fill="#fda4af" opacity="0.65"/><circle cx="50" cy="41" r="2.6" fill="#fda4af" opacity="0.65"/>' +
        '</svg>'
    },
    {
      id: 2,
      name: "Pom",
      bg: "#fef3c7",
      border: "#f59e0b",
      svg: '<svg viewBox="0 0 80 80" aria-hidden="true">' +
        '<circle cx="40" cy="40" r="36" fill="#fef3c7"/>' +
        '<ellipse cx="21" cy="40" rx="9" ry="16" fill="#d97706" transform="rotate(14 21 40)"/>' +
        '<ellipse cx="59" cy="40" rx="9" ry="16" fill="#d97706" transform="rotate(-14 59 40)"/>' +
        '<circle cx="40" cy="42" r="19" fill="#fbbf24"/>' +
        '<ellipse cx="40" cy="48" rx="11" ry="8" fill="#fef3c7"/>' +
        '<circle cx="33" cy="37" r="2.6" fill="#1e293b"/><circle cx="47" cy="37" r="2.6" fill="#1e293b"/>' +
        '<ellipse cx="40" cy="44" rx="4" ry="3" fill="#451a03"/>' +
        '<path d="M35 49 Q40 54 45 49" fill="none" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>' +
        '<ellipse cx="40" cy="54" rx="3.2" ry="4" fill="#fb7185"/>' +
        '</svg>'
    },
    {
      id: 3,
      name: "Rapunzel",
      bg: "#f3e8ff",
      border: "#a855f7",
      svg: '<svg viewBox="0 0 80 80" aria-hidden="true">' +
        '<circle cx="40" cy="40" r="36" fill="#f3e8ff"/>' +
        '<path d="M22 68 Q40 52 58 68 L62 76 L18 76 Z" fill="#a855f7"/>' +
        '<path d="M24 34 Q18 54 26 70 Q34 68 32 54" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>' +
        '<path d="M56 34 Q62 54 54 70 Q46 68 48 54" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>' +
        '<circle cx="40" cy="36" r="16" fill="#fde68a"/>' +
        '<path d="M24 34 Q26 16 40 16 Q54 16 56 34 Q46 24 40 26 Q34 24 24 34 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>' +
        '<circle cx="30" cy="22" r="4" fill="#f472b6"/><circle cx="40" cy="18" r="4" fill="#fb7185"/><circle cx="50" cy="22" r="4" fill="#c084fc"/>' +
        '<circle cx="34" cy="37" r="2.3" fill="#0f172a"/><circle cx="46" cy="37" r="2.3" fill="#0f172a"/>' +
        '<path d="M35 44 Q40 48 45 44" fill="none" stroke="#be123c" stroke-width="2" stroke-linecap="round"/>' +
        '</svg>'
    },
    {
      id: 4,
      name: "Bông tuyết",
      bg: "#ecfeff",
      border: "#06b6d4",
      svg: '<svg viewBox="0 0 80 80" aria-hidden="true">' +
        '<circle cx="40" cy="40" r="36" fill="#ecfeff"/>' +
        '<g stroke="#0284c7" stroke-width="4" stroke-linecap="round">' +
        '<line x1="40" y1="14" x2="40" y2="66"/>' +
        '<line x1="17" y1="27" x2="63" y2="53"/>' +
        '<line x1="63" y1="27" x2="17" y2="53"/>' +
        '<line x1="40" y1="22" x2="34" y2="17"/><line x1="40" y1="22" x2="46" y2="17"/>' +
        '<line x1="40" y1="58" x2="34" y2="63"/><line x1="40" y1="58" x2="46" y2="63"/>' +
        '<line x1="25" y1="32" x2="22" y2="25"/><line x1="55" y1="48" x2="58" y2="55"/>' +
        '<line x1="55" y1="32" x2="58" y2="25"/><line x1="25" y1="48" x2="22" y2="55"/>' +
        '</g>' +
        '<circle cx="40" cy="40" r="7" fill="#7dd3fc" stroke="#0284c7" stroke-width="2.5"/>' +
        '</svg>'
    }
  ];

  var NUM_SYMBOLS = [
    { id: 1, name: "Số 1", label: "1", bg: "#dbeafe", border: "#3b82f6", color: "#1d4ed8" },
    { id: 2, name: "Số 2", label: "2", bg: "#fef3c7", border: "#f59e0b", color: "#b45309" },
    { id: 3, name: "Số 3", label: "3", bg: "#f3e8ff", border: "#a855f7", color: "#7e22ce" },
    { id: 4, name: "Số 4", label: "4", bg: "#dcfce7", border: "#22c55e", color: "#15803d" }
  ];

  /* 10 rounds: 7 picture rounds (2 -> 6 blanks) + 3 hard number rounds (5 -> 7 blanks) */
  var PLAN = [
    { mode: "pic", blanks: 2, badge: "Dễ" },
    { mode: "pic", blanks: 2, badge: "Dễ" },
    { mode: "pic", blanks: 3, badge: "Dễ" },
    { mode: "pic", blanks: 4, badge: "Vừa" },
    { mode: "pic", blanks: 4, badge: "Vừa" },
    { mode: "pic", blanks: 5, badge: "Vừa" },
    { mode: "pic", blanks: 6, badge: "Khá" },
    { mode: "num", blanks: 5, badge: "Khó · Số 1–4" },
    { mode: "num", blanks: 6, badge: "Khó · Số 1–4" },
    { mode: "num", blanks: 7, badge: "Khó · Số 1–4" }
  ];

  /* Generate a valid 4x4 solved Sudoku board */
  function makeSolvedBoard() {
    var base = [
      [1, 2, 3, 4],
      [3, 4, 1, 2],
      [2, 1, 4, 3],
      [4, 3, 2, 1]
    ];
    var syms = U.shuffle([1, 2, 3, 4]);
    var rowOrder = [].concat(
      U.shuffle([0, 1]),
      U.shuffle([2, 3])
    );
    if (Math.random() < 0.5) rowOrder = rowOrder.slice(2).concat(rowOrder.slice(0, 2));
    var colOrder = [].concat(
      U.shuffle([0, 1]),
      U.shuffle([2, 3])
    );
    if (Math.random() < 0.5) colOrder = colOrder.slice(2).concat(colOrder.slice(0, 2));
    var grid = [];
    for (var r = 0; r < 4; r++) {
      var row = [];
      for (var c = 0; c < 4; c++) {
        row.push(syms[base[rowOrder[r]][colOrder[c]] - 1]);
      }
      grid.push(row);
    }
    return grid;
  }

  function isValidAt(grid, r, c, val) {
    for (var i = 0; i < 4; i++) {
      if (i !== c && grid[r][i] === val) return false;
      if (i !== r && grid[i][c] === val) return false;
    }
    var br = Math.floor(r / 2) * 2;
    var bc = Math.floor(c / 2) * 2;
    for (var rr = br; rr < br + 2; rr++) {
      for (var cc = bc; cc < bc + 2; cc++) {
        if ((rr !== r || cc !== c) && grid[rr][cc] === val) return false;
      }
    }
    return true;
  }

  /* Count solutions up to limit (2) to ensure unique puzzle solution */
  function countSolutions(grid, limit) {
    var emptyR = -1;
    var emptyC = -1;
    for (var r = 0; r < 4 && emptyR < 0; r++) {
      for (var c = 0; c < 4; c++) {
        if (grid[r][c] === 0) { emptyR = r; emptyC = c; break; }
      }
    }
    if (emptyR < 0) return 1;
    var total = 0;
    for (var v = 1; v <= 4; v++) {
      if (isValidAt(grid, emptyR, emptyC, v)) {
        grid[emptyR][emptyC] = v;
        total += countSolutions(grid, limit - total);
        grid[emptyR][emptyC] = 0;
        if (total >= limit) return total;
      }
    }
    return total;
  }

  function generatePuzzle(spec) {
    var solution = makeSolvedBoard();
    var puzzle = solution.map(function (row) { return row.slice(); });
    var coords = [];
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) coords.push([r, c]);
    }
    coords = U.shuffle(coords);
    var removed = 0;
    for (var i = 0; i < coords.length && removed < spec.blanks; i++) {
      var rr = coords[i][0];
      var cc = coords[i][1];
      var saved = puzzle[rr][cc];
      puzzle[rr][cc] = 0;
      var copy = puzzle.map(function (row) { return row.slice(); });
      if (countSolutions(copy, 2) === 1) {
        removed += 1;
      } else {
        puzzle[rr][cc] = saved;
      }
    }
    var given = puzzle.map(function (row) {
      return row.map(function (v) { return v !== 0; });
    });
    return {
      mode: spec.mode,
      badge: spec.badge,
      solution: solution,
      grid: puzzle,
      given: given,
      mistakes: 0,
      solved: false
    };
  }

  function findFirstEmpty(round) {
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) {
        if (round.grid[r][c] === 0) return { r: r, c: c };
      }
    }
    return null;
  }

  function findConflicts(grid, r, c, val) {
    var rowHits = [];
    var colHits = [];
    var boxHits = [];
    for (var i = 0; i < 4; i++) {
      if (i !== c && grid[r][i] === val) rowHits.push(r + "-" + i);
      if (i !== r && grid[i][c] === val) colHits.push(i + "-" + c);
    }
    var br = Math.floor(r / 2) * 2;
    var bc = Math.floor(c / 2) * 2;
    for (var rr = br; rr < br + 2; rr++) {
      for (var cc = bc; cc < bc + 2; cc++) {
        if ((rr !== r || cc !== c) && grid[rr][cc] === val) {
          boxHits.push(rr + "-" + cc);
        }
      }
    }
    if (rowHits.length) return { kind: "row", cells: [r + "-0", r + "-1", r + "-2", r + "-3"], hits: rowHits, msg: HINT_ROW };
    if (colHits.length) return { kind: "col", cells: ["0-" + c, "1-" + c, "2-" + c, "3-" + c], hits: colHits, msg: HINT_COL };
    if (boxHits.length) {
      var boxCells = [];
      for (var r2 = br; r2 < br + 2; r2++) {
        for (var c2 = bc; c2 < bc + 2; c2++) boxCells.push(r2 + "-" + c2);
      }
      return { kind: "box", cells: boxCells, hits: boxHits, msg: HINT_BOX };
    }
    return null;
  }

  var bag = {
    session: null,
    epoch: 0,
    timers: [],
    dragVal: 0,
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

  function afterSound(playFn, then) {
    var dur = 0;
    try { dur = playFn ? (playFn() || 0) : 0; } catch (e) { dur = 0; }
    later(then, Math.round(dur * 1000) + 60);
  }

  function roundStars(firsts, total) {
    var base = firsts >= total ? 3 : firsts >= Math.ceil(total * 0.7) ? 2 : firsts >= 4 ? 1 : 0;
    return {
      stars: base * 2,
      note: base > 0 ? STAR_NOTE : "Cố lên nhé, làm thêm một vòng nữa!"
    };
  }

  function begin() {
    clearTimers();
    if (HV.speech && HV.speech.cancel) HV.speech.cancel();
    bag.epoch += 1;
    var rounds = PLAN.map(generatePuzzle);
    var firstEmpty = findFirstEmpty(rounds[0]);
    bag.session = {
      child: "mon",
      rounds: rounds,
      index: 0,
      total: rounds.length,
      firsts: 0,
      selected: firstEmpty,
      sparkle: "",
      wiggle: "",
      conflict: null,
      phase: "play",
      speaking: false,
      prompted: -1,
      praiseLine: "",
      praiseSaid: false,
      award: null
    };
  }

  function placeValue(r, c, val) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = s.rounds[s.index];
    if (!round || round.solved || round.given[r][c] || round.grid[r][c] !== 0) return;

    s.selected = { r: r, c: c };
    var conflict = findConflicts(round.grid, r, c, val);
    var matchesSol = round.solution[r][c] === val;

    if (!conflict && matchesSol) {
      round.grid[r][c] = val;
      s.conflict = null;
      s.wiggle = "";
      s.sparkle = r + "-" + c;
      if (HV.audio && HV.audio.ting) HV.audio.ting();

      var nextEmpty = findFirstEmpty(round);
      if (nextEmpty) {
        s.selected = nextEmpty;
        renderIf();
        later(function () {
          if (bag.session === s) { s.sparkle = ""; renderIf(); }
        }, 550);
      } else {
        round.solved = true;
        s.selected = null;
        if (round.mistakes === 0) s.firsts += 1;
        /* Occasional spoken praise (rounds 3, 6, 9 -> ~30% of rounds) */
        var shouldPraise = (s.index === 2 || s.index === 5 || s.index === 8);
        if (shouldPraise) {
          var line = PRAISES_MON[s.index % PRAISES_MON.length];
          s.speaking = true;
          renderIf();
          later(function () {
            sayVi(line, function () {
              if (bag.session === s) { s.speaking = false; renderIf(); }
            });
          }, 350);
        } else {
          renderIf();
        }
      }
      return;
    }

    /* Wrong placement: gentle wiggle ONLY (never buzzer!) + Pom conflict highlight */
    round.mistakes += 1;
    s.wiggle = r + "-" + c;
    s.sparkle = "";
    s.conflict = conflict || {
      kind: "box",
      cells: [r + "-" + c],
      hits: [],
      msg: "Pom nhắc nè: thử hình khác cho ô này nhé!"
    };
    renderIf();
    later(function () {
      if (bag.session === s) { s.wiggle = ""; renderIf(); }
    }, 450);
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    if (HV.speech && HV.speech.cancel) HV.speech.cancel();
    if (s.index >= s.total - 1) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = FINISH_MON[Math.floor(Math.random() * FINISH_MON.length)];
      if (HV.fresh && HV.fresh.mark) HV.fresh.mark("mon", "sudoku");
      renderIf();
      return;
    }
    s.index += 1;
    s.conflict = null;
    s.sparkle = "";
    s.wiggle = "";
    s.speaking = false;
    s.selected = findFirstEmpty(s.rounds[s.index]);
    renderIf();
  }

  function symbolNode(mode, val, sizeClass) {
    if (!val) return el("span", { class: "sdk-empty-dot", text: "?" });
    if (mode === "num") {
      var n = NUM_SYMBOLS[val - 1];
      return el("span", {
        class: "sdk-num " + (sizeClass || ""),
        style: "background:" + n.bg + ";color:" + n.color + ";border-color:" + n.border,
        text: n.label
      });
    }
    var p = PIC_SYMBOLS[val - 1];
    var wrap = el("span", { class: "sdk-pic " + (sizeClass || ""), "aria-label": p.name });
    wrap.innerHTML = p.svg;
    return wrap;
  }

  function topbar(title, sub) {
    return el("header", { class: "topbar" }, [
      el("button", {
        class: "icon-btn",
        text: "←",
        "aria-label": "Quay lại",
        onClick: function () { bag.leave("#/c/mon"); }
      }),
      el("div", { class: "top-title" }, [
        el("strong", { text: title }),
        sub ? el("span", { text: sub }) : null
      ])
    ]);
  }

  function playView() {
    var s = bag.session;
    var round = s.rounds[s.index];
    var promptText = round.mode === "num" ? PROMPT_NUM : PROMPT_PIC;

    var root = el("section", {
      class: "play sdk-play",
      "data-activity": "sudoku",
      "data-round": String(s.index + 1),
      "data-mode": round.mode
    });
    root.appendChild(topbar("Sudoku hình của Elsa", "Câu " + (s.index + 1) + " / " + s.total));

    /* Speak intro prompt only on first picture round and first number round */
    if (s.prompted !== s.index && (s.index === 0 || s.index === 7)) {
      s.prompted = s.index;
      later(function () { sayVi(promptText); }, 180);
    }

    var headRow = el("div", { class: "sdk-head-row" }, [
      el("span", { class: "sdk-badge" + (round.mode === "num" ? " is-hard" : ""), text: round.badge }),
      el("button", {
        class: "icon-btn sdk-hear-btn",
        "aria-label": "Nghe hướng dẫn",
        text: "🔊",
        onClick: function () { sayVi(promptText); }
      })
    ]);
    root.appendChild(headRow);

    /* 4x4 Sudoku Grid */
    var board = el("div", {
      class: "sdk-board" + (round.solved ? " is-solved" : ""),
      role: "grid",
      "aria-label": "Bảng Sudoku 4 nhân 4"
    });

    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) {
        (function (rr, cc) {
          var key = rr + "-" + cc;
          var val = round.grid[rr][cc];
          var isGiven = round.given[rr][cc];
          var isSel = !!(s.selected && s.selected.r === rr && s.selected.c === cc && val === 0);
          var isConfCell = !!(s.conflict && s.conflict.cells.indexOf(key) >= 0);
          var isConfHit = !!(s.conflict && s.conflict.hits.indexOf(key) >= 0);
          var cls = "sdk-cell" +
            (isGiven ? " is-given" : " is-open") +
            (val !== 0 ? " is-filled" : " is-empty") +
            (isSel ? " is-selected" : "") +
            (s.sparkle === key ? " is-sparkle" : "") +
            (s.wiggle === key ? " is-wiggle" : "") +
            (isConfCell ? " is-conflict-band" : "") +
            (isConfHit ? " is-conflict-hit" : "") +
            (cc === 1 ? " is-box-right" : "") +
            (rr === 1 ? " is-box-bottom" : "");

          var cellBtn = el("button", {
            class: cls,
            "data-cell": key,
            "data-empty": val === 0 ? "1" : "0",
            disabled: isGiven || round.solved,
            "aria-label": "Hàng " + (rr + 1) + " cột " + (cc + 1),
            onClick: function () {
              if (round.grid[rr][cc] === 0) {
                s.selected = { r: rr, c: cc };
                s.conflict = null;
                renderIf();
              }
            }
          }, [
            symbolNode(round.mode, val, "sdk-in-cell"),
            s.sparkle === key ? el("span", { class: "sdk-flake", text: "❄️" }) : null
          ]);

          /* Drag-and-drop support */
          cellBtn.addEventListener("dragover", function (ev) {
            if (round.grid[rr][cc] === 0 && !round.solved) ev.preventDefault();
          });
          cellBtn.addEventListener("drop", function (ev) {
            ev.preventDefault();
            var dv = Number(ev.dataTransfer && ev.dataTransfer.getData("text/plain")) || bag.dragVal;
            if (dv >= 1 && dv <= 4) placeValue(rr, cc, dv);
          });

          board.appendChild(cellBtn);
        })(r, c);
      }
    }
    root.appendChild(board);

    /* Pom helper bubble on conflict */
    if (s.conflict) {
      root.appendChild(el("div", { class: "sdk-pom-hint", role: "status" }, [
        el("span", { class: "sdk-pom-icon", text: "🐶" }),
        el("span", { text: s.conflict.msg })
      ]));
    }

    if (!round.solved) {
      var syms = round.mode === "num" ? NUM_SYMBOLS : PIC_SYMBOLS;
      var palette = el("div", { class: "sdk-palette" });
      syms.forEach(function (sym) {
        var btn = el("button", {
          class: "sdk-pick",
          "data-pick": String(sym.id),
          draggable: "true",
          "aria-label": sym.name,
          onClick: function () {
            var target = s.selected || findFirstEmpty(round);
            if (target) placeValue(target.r, target.c, sym.id);
          }
        }, [
          symbolNode(round.mode, sym.id, "sdk-in-pick"),
          el("span", { class: "sdk-pick-name", text: round.mode === "num" ? sym.name : sym.name })
        ]);
        btn.addEventListener("dragstart", function (ev) {
          bag.dragVal = sym.id;
          if (ev.dataTransfer) ev.dataTransfer.setData("text/plain", String(sym.id));
        });
        palette.appendChild(btn);
      });
      root.appendChild(palette);
      root.appendChild(el("p", {
        class: "fine sdk-help",
        text: "Chạm ô trống rồi chạm hình (hoặc kéo hình thả vào ô)."
      }));
    } else {
      root.appendChild(el("p", {
        class: "tan-banner sdk-cheer",
        role: "status",
        text: "❄️ Tuyệt vời! Bảng Sudoku hoàn thành rồi!"
      }));
      root.appendChild(el("button", {
        class: "btn btn-primary sdk-next",
        "data-next": "1",
        text: s.index >= s.total - 1 ? "Xem sao" : "Tiếp tục",
        disabled: !!s.speaking,
        onClick: function () { advance(); }
      }));
    }

    return root;
  }

  function doneView() {
    var s = bag.session;
    var award = s.award || roundStars(s.firsts, s.total);
    var root = el("section", {
      class: "play sdk-done",
      "data-activity": "sudoku",
      "data-phase": "done",
      "data-stars": String(award.stars)
    });
    root.appendChild(topbar("Xong bài rồi", ""));
    var frame = el("div", { class: "result-photo is-mon" });
    frame.appendChild(el("span", { class: "spark spark-a", text: "✦" }));
    frame.appendChild(el("img", { class: "avatar", src: "assets/kids/mon.webp", alt: "" }));
    frame.appendChild(el("span", { class: "deco-elsa", text: "❄️" }));
    var cast = el("div", { class: "result-art" });
    cast.appendChild(frame);
    if (HV.art && HV.art.princess) cast.appendChild(HV.art.princess());
    root.appendChild(cast);

    var copy = el("div", { class: "result-copy" });
    copy.appendChild(el("h2", { text: s.praiseLine || "Elsa khen Mon giải Sudoku đỉnh quá!" }));
    copy.appendChild(el("p", { class: "lede", text: "Hoàn thành không sai " + s.firsts + " / " + s.total + " bảng." }));
    var starsEl = el("p", { class: "result-stars" });
    for (var i = 0; i < award.stars; i++) starsEl.appendChild(el("span", { text: "⭐" }));
    if (!award.stars) starsEl.textContent = "Cố lên nhé!";
    copy.appendChild(starsEl);
    if (award.note) copy.appendChild(el("p", { class: "fine", text: award.note }));
    root.appendChild(copy);
    root.appendChild(el("div", { class: "result-actions" }, [
      el("button", {
        class: "btn btn-primary",
        text: "Chơi lại",
        onClick: function () { begin(); renderIf(); }
      }),
      el("button", {
        class: "btn",
        text: "Về trang chính",
        onClick: function () { bag.leave("#/c/mon"); }
      })
    ]));
    if (!s.praiseSaid) {
      s.praiseSaid = true;
      var line = s.praiseLine || "Elsa khen Mon giỏi quá!";
      afterSound(HV.audio && HV.audio.fanfare, function () {
        sayVi(line);
      });
    }
    return root;
  }

  function played(child, id) {
    return HV.fresh && HV.fresh.done(child, id);
  }

  function card(child) {
    if (child !== "mon") return null;
    var done = played(child, "sudoku");
    return el("button", {
      class: "week-card sdk-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/sudoku/mon",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "🧩" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Sudoku hình của Elsa" }),
      el("p", { text: "10 bảng · Hình & số 1–4" })
    ]);
  }

  function lesson(child) {
    if (child !== "mon") return null;
    var done = played(child, "sudoku");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/sudoku/mon",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "🧩" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Sudoku hình của Elsa" }),
        el("small", { text: "10 bảng 4×4 · Elsa, Pom, Rapunzel & số 1–4" })
      ])
    ]);
  }

  function view(child) {
    if (child !== "mon") {
      var bounce = el("section", { class: "play" });
      bounce.appendChild(topbar("Sudoku hình của Elsa", ""));
      bounce.appendChild(el("p", { class: "lede", text: "Bài này dành cho Mon." }));
      return bounce;
    }
    if (!bag.session) begin();
    if (bag.session.phase === "done") return doneView();
    return playView();
  }

  var SPOKEN_VI = [
    PROMPT_PIC,
    PROMPT_NUM,
    HINT_ROW,
    HINT_COL,
    HINT_BOX
  ].concat(PRAISES_MON, FINISH_MON);

  HV.sudoku = {
    card: card,
    lesson: lesson,
    view: view,
    spokenVi: SPOKEN_VI,
    generatePuzzle: generatePuzzle
  };
})(globalThis.HV = globalThis.HV || {});
