(function (HV) {
  "use strict";

  /* Bàn cờ săn sao. Mon moves one chess piece to collect stars,
     Elsa snowflakes, or reach Pom. Stars stay on the finish screen.
     This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var STAR_NOTE = "Nhiều sao ×2 vì bài này khó hơn.";
  var MOVE_HINT = "Chạm quân của mình, rồi chạm ô muốn đi.";
  var SELECT_HINT = "Chạm quân cờ trước đã.";
  var HINT = {
    rook: "Xe chỉ đi thẳng, ngang hoặc dọc.",
    bishop: "Tượng chỉ đi chéo.",
    queen: "Hậu đi thẳng và đi chéo.",
    knight: "Mã nhảy hai ô, rồi rẽ một ô."
  };
  var PIECE_NAME = { rook: "Xe", bishop: "Tượng", queen: "Hậu", knight: "Mã" };
  var GOAL_NAME = { star: "Ngôi sao", flake: "Bông tuyết", pom: "Pom" };
  var KNIGHT = [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]];
  var ROOK_DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var BISHOP_DIR = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

  var ROUNDS = [
    {
      piece: "rook", n: 4, x: 0, y: 0, min: 1,
      goals: [{ kind: "star", x: 0, y: 3 }],
      prompt: "Xe đi thẳng. Hãy lấy ngôi sao.",
      explain: "Xe đi thẳng đến ngôi sao."
    },
    {
      piece: "rook", n: 4, x: 0, y: 1, min: 1,
      goals: [{ kind: "flake", x: 3, y: 1 }],
      prompt: "Xe đi ngang. Hãy lấy bông tuyết.",
      explain: "Xe đi ngang đến bông tuyết."
    },
    {
      piece: "bishop", n: 4, x: 0, y: 0, min: 1,
      goals: [{ kind: "star", x: 3, y: 3 }],
      prompt: "Tượng đi chéo. Hãy lấy ngôi sao.",
      explain: "Tượng đi chéo đến ngôi sao."
    },
    {
      piece: "bishop", n: 4, x: 3, y: 0, min: 1,
      goals: [{ kind: "flake", x: 0, y: 3 }],
      prompt: "Tượng đi chéo. Hãy lấy bông tuyết.",
      explain: "Tượng đi chéo đến bông tuyết."
    },
    {
      piece: "queen", n: 4, x: 0, y: 0, min: 2,
      goals: [{ kind: "flake", x: 2, y: 2 }, { kind: "star", x: 3, y: 3 }],
      prompt: "Hậu đi thẳng hoặc đi chéo. Hãy lấy bông tuyết và ngôi sao.",
      explain: "Hậu đi được cả thẳng và chéo."
    },
    {
      piece: "queen", n: 4, x: 1, y: 0, min: 2,
      goals: [{ kind: "star", x: 1, y: 3 }, { kind: "pom", x: 3, y: 3 }],
      prompt: "Hậu ơi, hãy lấy ngôi sao và đến chỗ Pom.",
      explain: "Hậu đi thẳng đến ngôi sao, rồi đến chỗ Pom."
    },
    {
      piece: "knight", n: 5, x: 0, y: 0, min: 2,
      goals: [{ kind: "star", x: 1, y: 2 }, { kind: "flake", x: 3, y: 3 }],
      prompt: "Mã nhảy hai ô rồi rẽ một ô. Hãy lấy ngôi sao và bông tuyết.",
      explain: "Mã nhảy hai ô rồi rẽ một ô."
    },
    {
      piece: "knight", n: 5, x: 0, y: 0, min: 3,
      goals: [{ kind: "star", x: 2, y: 1 }, { kind: "flake", x: 1, y: 4 }],
      prompt: "Mã nhảy tiếp vài lần. Hãy lấy ngôi sao và bông tuyết.",
      explain: "Mã nhảy hai ô rồi rẽ một ô để lấy hết."
    },
    {
      piece: "knight", n: 5, x: 0, y: 0, min: 3,
      goals: [{ kind: "pom", x: 4, y: 3 }],
      prompt: "Mã nhảy hai ô rồi rẽ một ô. Hãy đến chỗ Pom.",
      explain: "Mã nhảy hai ô rồi rẽ một ô đến chỗ Pom."
    },
    {
      piece: "knight", n: 5, x: 0, y: 0, min: 3,
      goals: [
        { kind: "star", x: 1, y: 2 },
        { kind: "flake", x: 2, y: 4 },
        { kind: "pom", x: 4, y: 3 }
      ],
      prompt: "Mã nhảy hai ô rồi rẽ một ô. Hãy lấy ngôi sao, bông tuyết và đến chỗ Pom.",
      explain: "Mã nhảy hai ô rồi rẽ một ô, lấy hết đồ trên bàn."
    }
  ];

  function dirsOf(piece) {
    if (piece === "rook") return ROOK_DIR;
    if (piece === "bishop") return BISHOP_DIR;
    if (piece === "queen") return ROOK_DIR.concat(BISHOP_DIR);
    return KNIGHT;
  }

  function onBoard(n, x, y) {
    return x >= 0 && y >= 0 && x < n && y < n;
  }

  function legal(piece, x, y, n, blocked) {
    var out = [];
    var dirs = dirsOf(piece);
    if (piece === "knight") {
      dirs.forEach(function (d) {
        var nx = x + d[0];
        var ny = y + d[1];
        if (onBoard(n, nx, ny)) out.push([nx, ny]);
      });
      return out;
    }
    dirs.forEach(function (d) {
      var nx = x + d[0];
      var ny = y + d[1];
      while (onBoard(n, nx, ny)) {
        out.push([nx, ny]);
        if (blocked && blocked[nx + "," + ny]) break;
        nx += d[0];
        ny += d[1];
      }
    });
    return out;
  }

  function blockedMap(goals) {
    var map = {};
    (goals || []).forEach(function (g) {
      if (!g.got) map[g.x + "," + g.y] = true;
    });
    return map;
  }

  function maskAll(goals) {
    return (1 << goals.length) - 1;
  }

  function minMoves(spec) {
    var goals = spec.goals;
    var all = maskAll(goals);
    var q = [[spec.x, spec.y, 0, 0]];
    var seen = {};
    seen[spec.x + "," + spec.y + ",0"] = true;
    while (q.length) {
      var cur = q.shift();
      if (cur[2] === all) return cur[3];
      var blocked = {};
      goals.forEach(function (g, i) {
        if ((cur[2] & (1 << i)) === 0) blocked[g.x + "," + g.y] = true;
      });
      legal(spec.piece, cur[0], cur[1], spec.n, blocked).forEach(function (sq) {
        var mask = cur[2];
        goals.forEach(function (g, i) {
          if (sq[0] === g.x && sq[1] === g.y) mask |= 1 << i;
        });
        var key = sq[0] + "," + sq[1] + "," + mask;
        if (seen[key]) return;
        seen[key] = true;
        q.push([sq[0], sq[1], mask, cur[3] + 1]);
      });
    }
    return -1;
  }

  function solution(spec) {
    var goals = spec.goals;
    var all = maskAll(goals);
    var q = [{ x: spec.x, y: spec.y, mask: 0, path: [] }];
    var seen = {};
    seen[spec.x + "," + spec.y + ",0"] = true;
    while (q.length) {
      var cur = q.shift();
      if (cur.mask === all) return cur.path;
      var blocked = {};
      goals.forEach(function (g, i) {
        if ((cur.mask & (1 << i)) === 0) blocked[g.x + "," + g.y] = true;
      });
      legal(spec.piece, cur.x, cur.y, spec.n, blocked).forEach(function (sq) {
        var mask = cur.mask;
        goals.forEach(function (g, i) {
          if (sq[0] === g.x && sq[1] === g.y) mask |= 1 << i;
        });
        var key = sq[0] + "," + sq[1] + "," + mask;
        if (seen[key]) return;
        seen[key] = true;
        q.push({
          x: sq[0],
          y: sq[1],
          mask: mask,
          path: cur.path.concat([{ x: sq[0], y: sq[1] }])
        });
      });
    }
    return null;
  }

  function cloneRound(row) {
    return {
      piece: row.piece,
      n: row.n,
      x: row.x,
      y: row.y,
      min: row.min,
      prompt: row.prompt,
      explain: row.explain,
      goals: row.goals.map(function (g, i) {
        return { id: "g" + i, kind: g.kind, x: g.x, y: g.y, got: false };
      })
    };
  }

  function roundStars(first, total) {
    var base = 0;
    if (total && first > 0) {
      var ratio = first / total;
      base = ratio >= 0.999 ? 3 : ratio >= 0.6 ? 2 : 1;
    }
    return { stars: base * 2, note: base ? STAR_NOTE : "" };
  }

  function say(text, lang, chain) {
    if (!text || !HV.speech) return Promise.resolve(0);
    var job = HV.speech.speak(text, { lang: lang || "vi", chain: !!chain });
    return Promise.resolve(job).then(function (sec) {
      return typeof sec === "number" && sec > 0 ? sec : 0.8;
    }).catch(function () { return 0.8; });
  }

  function sayLines(items) {
    var mine = ++bag.talk;
    if (HV.speech && HV.speech.cancel && mine > 1) HV.speech.cancel();
    var list = (items || []).filter(function (item) { return item && item.text; });
    var job = Promise.resolve();
    list.forEach(function (item, index) {
      job = job.then(function () {
        if (mine !== bag.talk || !bag.session || !bag.on()) return 0;
        return say(item.text, item.lang, index > 0);
      });
    });
    return job.then(function () { return mine; });
  }

  function renderIf() {
    if (bag.on() && HV.ui && HV.ui.render) HV.ui.render();
  }

  function afterSound(play, then) {
    var dur = 0;
    try { dur = play ? (play() || 0) : 0; } catch (err) { dur = 0; }
    var e = bag.epoch;
    var gen = bag.session ? bag.session.gen : 0;
    setTimeout(function () {
      if (e !== bag.epoch || !bag.session || bag.session.gen !== gen || !bag.on()) return;
      then();
    }, Math.round(dur * 1000) + 40);
  }

  function voicePraise() {
    var voice = HV.engine && HV.engine.shouldVoicePraise && HV.engine.shouldVoicePraise();
    if (!voice || !HV.engine.praise) return "";
    return HV.engine.praise("mon", "vi") || "";
  }

  var bag = {
    name: "san-sao",
    epoch: 0,
    talk: 0,
    session: null,
    on: function () { return (location.hash || "").indexOf("#/san-sao/") === 0; },
    leave: function (hash) {
      this.epoch += 1;
      this.talk += 1;
      this.session = null;
      if (HV.speech && HV.speech.cancel) HV.speech.cancel();
      if (hash) location.hash = hash;
    }
  };

  function current() {
    return bag.session.items[bag.session.index];
  }

  function goalLeft(round) {
    var n = 0;
    round.goals.forEach(function (g) { if (!g.got) n += 1; });
    return n;
  }

  function goalAt(round, x, y) {
    var found = null;
    round.goals.forEach(function (g) {
      if (!found && !g.got && g.x === x && g.y === y) found = g;
    });
    return found;
  }

  function legalNow(round) {
    return legal(round.piece, round.x, round.y, round.n, blockedMap(round.goals));
  }

  function isLegal(round, x, y) {
    return legalNow(round).some(function (sq) { return sq[0] === x && sq[1] === y; });
  }

  function unlockIf(mine) {
    if (mine !== bag.talk || !bag.session || !bag.on()) return;
    if (bag.session.phase !== "cheer") return;
    bag.session.speaking = false;
    renderIf();
  }

  function begin() {
    bag.epoch += 1;
    bag.talk += 1;
    bag.session = {
      child: "mon",
      items: ROUNDS.map(cloneRound),
      index: 0,
      firsts: 0,
      total: ROUNDS.length,
      phase: "play",
      misses: 0,
      picked: false,
      wiggle: "",
      hint: false,
      banner: "",
      explain: "",
      gen: 0,
      speaking: false,
      praiseLine: "",
      praiseSaid: false
    };
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    sayLines([{ text: bag.session.items[0].prompt, lang: "vi" }]);
  }

  function advance() {
    var s = bag.session;
    if (!s || s.speaking) return;
    s.gen += 1;
    s.index += 1;
    s.misses = 0;
    s.picked = false;
    s.wiggle = "";
    s.hint = false;
    s.banner = "";
    s.explain = "";
    s.phase = "play";
    s.speaking = false;
    if (s.index >= s.items.length) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = s.award.stars && HV.engine && HV.engine.praise ? HV.engine.praise("mon", "vi") : "";
      if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("mon", "san-sao");
      renderIf();
      return;
    }
    renderIf();
    sayLines([{ text: current().prompt, lang: "vi" }]);
  }

  function succeed() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    if (s.misses === 0) s.firsts += 1;
    var round = current();
    var praise = s.index < s.total - 1 ? voicePraise() : "";
    s.phase = "cheer";
    s.speaking = true;
    s.picked = false;
    s.wiggle = "";
    s.hint = false;
    s.explain = round.explain;
    s.banner = praise || round.explain;
    renderIf();
    var lines = [];
    if (praise) lines.push({ text: praise, lang: "vi" });
    lines.push({ text: round.explain, lang: "vi" });
    var e = bag.epoch;
    var gen = s.gen;
    afterSound(HV.audio && HV.audio.correct, function () {
      if (e !== bag.epoch || !bag.session || bag.session.gen !== gen) return;
      sayLines(lines).then(unlockIf);
    });
  }

  function miss(x, y, text) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    s.misses += 1;
    s.wiggle = x + "," + y;
    s.hint = !!s.picked;
    s.banner = text;
    renderIf();
    sayLines([{ text: text, lang: "vi" }]);
  }

  function tap(x, y) {
    var s = bag.session;
    if (!s || s.phase !== "play" || s.speaking) return;
    var round = current();
    if (x === round.x && y === round.y) {
      s.picked = true;
      s.wiggle = "";
      s.hint = false;
      s.banner = "";
      renderIf();
      return;
    }
    if (!s.picked) {
      miss(x, y, SELECT_HINT);
      s.hint = false;
      return;
    }
    if (!isLegal(round, x, y)) {
      miss(x, y, HINT[round.piece]);
      return;
    }
    round.x = x;
    round.y = y;
    var goal = goalAt(round, x, y);
    if (goal) goal.got = true;
    s.picked = false;
    s.wiggle = "";
    s.hint = false;
    s.banner = "";
    if (goalLeft(round) === 0) {
      succeed();
      return;
    }
    if (goal && HV.audio && HV.audio.star) HV.audio.star();
    renderIf();
  }

  function hear() {
    var s = bag.session;
    if (!s || s.phase === "done") return;
    var text = s.phase === "cheer" ? (s.explain || current().prompt) : current().prompt;
    sayLines([{ text: text, lang: "vi" }]).then(unlockIf);
  }

  function pieceSvg(type) {
    var base = '<ellipse cx="24" cy="41" rx="15" ry="4.5" fill="#e8b423" stroke="#1e293b" stroke-width="1.6"/>';
    var body = "";
    if (type === "rook") {
      body = '<rect x="14" y="18" width="20" height="18" rx="2" fill="#fffefb" stroke="#1e293b" stroke-width="1.7"/>' +
        '<rect x="14" y="10" width="5" height="9" fill="#fffefb" stroke="#1e293b" stroke-width="1.5"/>' +
        '<rect x="21.5" y="10" width="5" height="9" fill="#fffefb" stroke="#1e293b" stroke-width="1.5"/>' +
        '<rect x="29" y="10" width="5" height="9" fill="#fffefb" stroke="#1e293b" stroke-width="1.5"/>' +
        '<rect x="12" y="34" width="24" height="6" rx="2" fill="#fffefb" stroke="#1e293b" stroke-width="1.5"/>';
    } else if (type === "bishop") {
      body = '<polygon points="24,7 33,20 31,34 17,34 15,20" fill="#fffefb" stroke="#1e293b" stroke-width="1.7" stroke-linejoin="round"/>' +
        '<line x1="24" y1="14" x2="24" y2="28" stroke="#1e293b" stroke-width="1.5"/>' +
        '<circle cx="24" cy="8" r="2.8" fill="#e8b423" stroke="#1e293b" stroke-width="1.2"/>' +
        '<rect x="13" y="33" width="22" height="6" rx="2" fill="#fffefb" stroke="#1e293b" stroke-width="1.5"/>';
    } else if (type === "queen") {
      body = '<polygon points="13,35 35,35 33,20 15,20" fill="#fffefb" stroke="#1e293b" stroke-width="1.7" stroke-linejoin="round"/>' +
        '<circle cx="14" cy="16" r="2.7" fill="#e8b423" stroke="#1e293b" stroke-width="1.2"/>' +
        '<circle cx="19" cy="12" r="2.7" fill="#e8b423" stroke="#1e293b" stroke-width="1.2"/>' +
        '<circle cx="24" cy="10" r="2.9" fill="#e8b423" stroke="#1e293b" stroke-width="1.2"/>' +
        '<circle cx="29" cy="12" r="2.7" fill="#e8b423" stroke="#1e293b" stroke-width="1.2"/>' +
        '<circle cx="34" cy="16" r="2.7" fill="#e8b423" stroke="#1e293b" stroke-width="1.2"/>' +
        '<rect x="11" y="34" width="26" height="6" rx="2" fill="#fffefb" stroke="#1e293b" stroke-width="1.5"/>';
    } else {
      body = '<path d="M16 36 L31 36 L29 24 L18 23 Z" fill="#fffefb" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M18 26 C16 16 26 11 33 15 C37 17 35 21 31 21 C33 23 37 25 34 29 C28 27 22 28 18 26 Z" fill="#fffefb" stroke="#1e293b" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<circle cx="30" cy="17" r="1.4" fill="#1e293b"/>' +
        '<path d="M33 19 L38 17" fill="none" stroke="#1e293b" stroke-width="1.4" stroke-linecap="round"/>' +
        '<rect x="13" y="34" width="24" height="6" rx="2" fill="#fffefb" stroke="#1e293b" stroke-width="1.5"/>';
    }
    return '<svg viewBox="0 0 48 48" aria-hidden="true">' + base + body + "</svg>";
  }

  function goalSvg(kind) {
    if (kind === "star") {
      return '<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,6 39,24 58,25 43,36 48,54 32,44 16,54 21,36 6,25 25,24" fill="#f5c518" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/></svg>';
    }
    if (kind === "flake") {
      return '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="#3d93d8" stroke-width="4" stroke-linecap="round"><path d="M32 8v48M14 18l36 28M50 18L14 46"/><path d="M32 16 26 10M32 16l6-6M32 48l-6 6M32 48l6 6"/></g><circle cx="32" cy="32" r="4" fill="#7ec8e3"/></svg>';
    }
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="38" cy="40" rx="16" ry="11" fill="#f0b429"/><circle cx="20" cy="30" r="12" fill="#f2c14e" stroke="#d8922c" stroke-width="1.5"/><ellipse cx="10" cy="24" rx="5" ry="8" fill="#d8922c"/><ellipse cx="28" cy="20" rx="4" ry="7" fill="#d8922c"/><circle cx="16" cy="28" r="1.6" fill="#2b2118"/><circle cx="24" cy="27" r="1.6" fill="#2b2118"/><ellipse cx="14" cy="34" rx="5" ry="3.2" fill="#ffe7b8"/><path d="M50 38q8-2 7-12" fill="none" stroke="#e0a04a" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  function topbar(title, sub) {
    return el("header", { class: "topbar" }, [
      el("button", {
        class: "icon-btn",
        text: "←",
        "aria-label": "Quay lại",
        onClick: function () { bag.leave("#/c/mon/khampha"); }
      }),
      el("div", { class: "top-title" }, [
        el("strong", { text: title }),
        el("span", { text: sub })
      ]),
      el("button", { class: "icon-btn speak-btn", text: "🗣️", "aria-label": "Nghe lại", onClick: hear })
    ]);
  }

  function square(round, x, y) {
    var s = bag.session;
    var pieceHere = round.x === x && round.y === y;
    var goal = goalAt(round, x, y);
    var key = x + "," + y;
    var cls = "hunt-sq" + ((x + y) % 2 === 0 ? " is-light" : " is-dark");
    if (pieceHere && s.picked) cls += " is-picked";
    if (s.wiggle === key) cls += " is-wiggle";
    if (s.hint && s.picked && isLegal(round, x, y)) cls += " is-hint";
    var label = pieceHere ? "Quân " + PIECE_NAME[round.piece] : goal ? GOAL_NAME[goal.kind] : "Ô trống";
    var node = el("button", {
      class: cls,
      "data-x": String(x),
      "data-y": String(y),
      "data-piece": pieceHere ? round.piece : "",
      "data-goal": goal ? goal.kind : "",
      "aria-label": label,
      onClick: function () { tap(x, y); }
    });
    if (goal) node.innerHTML = goalSvg(goal.kind);
    if (pieceHere) node.innerHTML = pieceSvg(round.piece);
    return node;
  }

  function playView() {
    var s = bag.session;
    var round = current();
    var root = el("section", {
      class: "play stage hunt-play",
      "data-activity": "san-sao",
      "data-phase": s.phase,
      "data-q": String(s.index + 1),
      "data-piece": round.piece,
      "data-left": String(goalLeft(round)),
      "data-speaking": s.speaking ? "1" : "0"
    });
    root.appendChild(topbar("Bàn cờ săn sao", "Câu " + (s.index + 1) + " / " + s.total));
    root.appendChild(el("p", { class: "prompt hunt-prompt", text: round.prompt }));
    var board = el("div", { class: "hunt-board", "data-n": String(round.n) });
    var sy;
    var x;
    for (sy = round.n - 1; sy >= 0; sy--) {
      for (x = 0; x < round.n; x++) board.appendChild(square(round, x, sy));
    }
    root.appendChild(board);
    if (s.phase === "play") {
      root.appendChild(el("p", { class: "fine hunt-help", text: s.banner || MOVE_HINT }));
    } else {
      if (s.banner && s.banner !== s.explain) root.appendChild(el("p", { class: "tan-banner", text: s.banner }));
      root.appendChild(el("p", { class: "hunt-eq", role: "status", text: s.explain }));
      root.appendChild(el("button", {
        class: "btn btn-primary hunt-next",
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
      class: "play hunt-done",
      "data-activity": "san-sao",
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
    root.appendChild(el("h2", { text: s.praiseLine || "Mon ơi giỏi quá!" }));
    root.appendChild(el("p", { class: "result-stars", text: U.starText(award.stars) }));
    root.appendChild(el("p", { class: "lede", text: "Đúng lần đầu " + s.firsts + "/" + s.total + " câu." }));
    if (award.note) root.appendChild(el("p", { class: "lede", text: award.note }));
    root.appendChild(el("p", { class: "fine", text: "Sao của bài chơi, không cộng vào sổ." }));
    root.appendChild(el("div", { class: "result-actions" }, [
      el("button", {
        class: "btn btn-primary",
        text: "Chơi lại",
        onClick: function () {
          bag.epoch += 1;
          bag.session = null;
          begin();
          renderIf();
        }
      }),
      el("button", { class: "btn", text: "Về nhà", onClick: function () { bag.leave("#/c/mon/khampha"); } })
    ]));
    if (!s.praiseSaid) {
      s.praiseSaid = true;
      var explain = (award && award.note) || ("Đúng lần đầu " + U.readNumber(s.firsts) + " trên " + U.readNumber(s.total) + " câu.");
      var lines = [];
      if (s.praiseLine) lines.push({ text: s.praiseLine, lang: "vi" });
      lines.push({ text: explain, lang: "vi" });
      sayLines(lines).then(function () {
        if (!bag.session || bag.session.phase !== "done" || !bag.on()) return;
        if (HV.audio && HV.audio.fanfare) HV.audio.fanfare();
      });
    }
    return root;
  }

  function played(child, id) {
    return HV.fresh && HV.fresh.done(child, id);
  }

  function lesson(child) {
    if (child !== "mon") return null;
    var done = played(child, "san-sao");
    return el("button", {
      class: "ex-card is-high is-rich" + (done ? " is-played" : " is-new"),
      "data-go": "#/san-sao/mon",
      "data-state": done ? "played" : "new",
      "data-band": "high"
    }, [
      el("span", { class: "ex-icon", text: "♟️" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Bàn cờ săn sao" }),
        el("small", { text: "Xe, Tượng, Hậu, rồi Mã · 10 câu" }),
        el("span", { class: "lvl-chip lvl-high", text: "Cấp 3 · ×2" })
      ])
    ]);
  }

  function view(child) {
    if (child !== "mon") {
      var bounce = el("section", { class: "play" });
      bounce.appendChild(el("header", { class: "topbar" }, [
        el("button", {
          class: "icon-btn",
          text: "←",
          "aria-label": "Quay lại",
          onClick: function () { location.hash = "#/c/" + child; }
        }),
        el("div", { class: "top-title" }, [el("strong", { text: "Bàn cờ săn sao" })])
      ]));
      bounce.appendChild(el("p", { class: "lede", text: "Bài này dành cho Mon." }));
      return bounce;
    }
    if (bag.session && bag.session.child !== "mon") {
      bag.epoch += 1;
      bag.session = null;
    }
    if (!bag.session) begin();
    if (bag.session.phase === "done") return doneView();
    return playView();
  }

  function sameSquare(list, x, y) {
    return list.some(function (sq) { return sq[0] === x && sq[1] === y; });
  }

  function audit() {
    var problems = [];
    if (ROUNDS.length !== 10) problems.push("len");
    var order = ["rook", "rook", "bishop", "bishop", "queen", "queen", "knight", "knight", "knight", "knight"];
    var prompts = {};
    ROUNDS.forEach(function (row, index) {
      if (row.piece !== order[index]) problems.push("order " + index);
      if (index < 4 && row.min !== 1) problems.push("early " + index);
      if (index >= 4 && (row.min < 2 || row.min > 3)) problems.push("later " + index);
      if (!row.goals.length || row.goals.length > 3) problems.push("goals " + index);
      var seen = {};
      row.goals.forEach(function (g) {
        if (g.kind !== "star" && g.kind !== "flake" && g.kind !== "pom") problems.push("kind " + index);
        if (!onBoard(row.n, g.x, g.y)) problems.push("off " + index);
        if (g.x === row.x && g.y === row.y) problems.push("start " + index);
        var key = g.x + "," + g.y;
        if (seen[key]) problems.push("dup " + index);
        seen[key] = true;
      });
      var got = minMoves(row);
      if (got !== row.min) problems.push("min " + index + " " + got);
      var path = solution(row);
      if (!path || path.length !== row.min) problems.push("path " + index);
      if (!row.prompt || prompts[row.prompt]) problems.push("prompt " + index);
      prompts[row.prompt] = true;
      if (!row.explain) problems.push("explain " + index);
    });
    var rook = legal("rook", 0, 0, 4, {});
    if (!sameSquare(rook, 0, 3) || !sameSquare(rook, 3, 0) || sameSquare(rook, 1, 1)) problems.push("rook");
    var blockedRook = legal("rook", 0, 0, 4, { "0,2": true });
    if (!sameSquare(blockedRook, 0, 2) || sameSquare(blockedRook, 0, 3)) problems.push("rookblock");
    var bishop = legal("bishop", 0, 0, 4, {});
    if (!sameSquare(bishop, 3, 3) || sameSquare(bishop, 0, 3) || sameSquare(bishop, 3, 0)) problems.push("bishop");
    var queen = legal("queen", 0, 0, 4, { "2,2": true });
    if (!sameSquare(queen, 2, 2) || sameSquare(queen, 3, 3) || !sameSquare(queen, 0, 3)) problems.push("queen");
    var knight = legal("knight", 0, 0, 5, { "1,1": true, "0,1": true });
    if (!sameSquare(knight, 1, 2) || !sameSquare(knight, 2, 1)) problems.push("knightl");
    if (sameSquare(knight, 1, 0) || sameSquare(knight, 0, 1) || sameSquare(knight, 1, 1)) problems.push("knightbad");
    if (knight.length !== 2) problems.push("knightcount " + knight.length);
    return problems;
  }

  function lines() {
    var out = [MOVE_HINT, SELECT_HINT, STAR_NOTE];
    Object.keys(HINT).forEach(function (key) { out.push(HINT[key]); });
    var n;
    for (n = 0; n <= 10; n++) out.push("Đúng lần đầu " + n + " trên 10 câu.");
    ROUNDS.forEach(function (row) {
      out.push(row.prompt);
      out.push(row.explain);
    });
    var seen = {};
    return out.filter(function (line) {
      if (!line || seen[line]) return false;
      seen[line] = true;
      return true;
    });
  }

  HV.sanSao = {
    id: "san-sao",
    band: "high",
    subject: "khampha",
    category: "chess",
    lesson: lesson,
    view: view,
    audit: audit,
    lines: lines,
    rounds: function () { return ROUNDS; },
    legal: legal,
    solution: solution,
    minMoves: minMoves
  };
})(globalThis.HV = globalThis.HV || {});
