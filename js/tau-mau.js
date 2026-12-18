(function (HV) {
  "use strict";

  /* Đoàn tàu màu sắc. Gin hears a color or shape pattern and taps
     the next carriage. No addition or subtraction.
     Stars stay on the finish screen. This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var CHEERS = ["Yay! Good job!", "Hurrah!", "Bingo!"];
  var EASY_NOTE = "Bài dễ chỉ được 1 sao khi đúng hết cả bài.";
  var EASY_MISS = "Bài dễ cần đúng hết mới có 1 sao.";
  var HELP = "Tap what comes next.";
  var PAINT = {
    red: "#ef4444",
    blue: "#3b82f6",
    yellow: "#facc15",
    green: "#22c55e",
    orange: "#f97316",
    purple: "#a855f7"
  };

  function cap(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }

  function spin(list, turn) {
    var i = ((turn % list.length) + list.length) % list.length;
    return list.slice(i).concat(list.slice(0, i));
  }

  function colorRound(a, b, choices) {
    return {
      kind: "color",
      pattern: "ABAB",
      shown: [a, b, a],
      answer: b,
      choices: choices,
      prompt: cap(a) + ", " + cap(b) + ", " + cap(a) + ". What's next?",
      explain: cap(a) + ", " + cap(b) + ", " + cap(a) + ", " + cap(b) + "."
    };
  }

  function shapeRound(a, b, choices) {
    return {
      kind: "shape",
      pattern: "ABAB",
      shown: [a, b, a],
      answer: b,
      choices: choices,
      prompt: cap(a) + ", " + cap(b) + ", " + cap(a) + ". What's next?",
      explain: cap(a) + ", " + cap(b) + ", " + cap(a) + ", " + cap(b) + "."
    };
  }

  function buildRounds() {
    var rows = [
      colorRound("red", "blue", ["blue", "yellow", "green"]),
      colorRound("yellow", "green", ["green", "red", "blue"]),
      shapeRound("circle", "square", ["square", "triangle", "circle"]),
      colorRound("blue", "yellow", ["yellow", "red", "purple"]),
      shapeRound("triangle", "circle", ["circle", "square", "star"]),
      colorRound("green", "orange", ["orange", "purple", "red"]),
      shapeRound("square", "triangle", ["triangle", "star", "circle"]),
      colorRound("purple", "red", ["red", "yellow", "blue"]),
      shapeRound("star", "circle", ["circle", "triangle", "square"]),
      {
        kind: "color",
        pattern: "AAB",
        shown: ["red", "red", "blue"],
        answer: "red",
        choices: ["red", "blue", "yellow"],
        prompt: "Red, Red, Blue. What's next?",
        explain: "Red, Red, Blue, Red."
      }
    ];
    return rows.map(function (row, index) {
      var copy = {
        kind: row.kind,
        pattern: row.pattern,
        shown: row.shown.slice(),
        answer: row.answer,
        choices: spin(row.choices, index + 1),
        prompt: row.prompt,
        explain: row.explain
      };
      return copy;
    });
  }

  var ROUNDS = buildRounds();

  function roundStars(first, total) {
    var easy = total && first >= total ? 1 : 0;
    return { stars: easy, note: easy ? EASY_NOTE : EASY_MISS };
  }

  function say(text, lang, chain) {
    if (!text || !HV.speech) return Promise.resolve(0);
    var job = HV.speech.speak(text, { lang: lang || "en", chain: !!chain });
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
    if (!voice) return "";
    var line = CHEERS[bag.cheer % CHEERS.length];
    bag.cheer += 1;
    return line;
  }

  var bag = {
    name: "tau-mau",
    epoch: 0,
    talk: 0,
    cheer: 0,
    session: null,
    on: function () { return (location.hash || "").indexOf("#/tau-mau/") === 0; },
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

  function unlockIf(mine) {
    if (mine !== bag.talk || !bag.session || !bag.on()) return;
    if (bag.session.phase !== "cheer") return;
    bag.session.speaking = false;
    bag.session.left = true;
    renderIf();
  }

  function begin() {
    bag.epoch += 1;
    bag.talk += 1;
    bag.session = {
      child: "gin",
      items: buildRounds(),
      index: 0,
      firsts: 0,
      total: ROUNDS.length,
      phase: "play",
      misses: 0,
      wiggle: "",
      banner: "",
      explain: "",
      gen: 0,
      speaking: false,
      left: false,
      praiseLine: "",
      praiseSaid: false
    };
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    sayLines([{ text: bag.session.items[0].prompt, lang: "en" }]);
  }

  function advance() {
    var s = bag.session;
    if (!s || s.speaking) return;
    s.gen += 1;
    s.index += 1;
    s.misses = 0;
    s.wiggle = "";
    s.banner = "";
    s.explain = "";
    s.phase = "play";
    s.speaking = false;
    s.left = false;
    if (s.index >= s.items.length) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = s.award.stars ? CHEERS[bag.cheer % CHEERS.length] : "";
      if (s.praiseLine) bag.cheer += 1;
      if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("gin", "tau-mau");
      renderIf();
      return;
    }
    renderIf();
    sayLines([{ text: current().prompt, lang: "en" }]);
  }

  function succeed() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    if (s.misses === 0) s.firsts += 1;
    var round = current();
    var praise = s.index < s.total - 1 ? voicePraise() : "";
    s.phase = "cheer";
    s.speaking = true;
    s.left = false;
    s.wiggle = "";
    s.explain = round.explain;
    s.banner = praise || round.explain;
    renderIf();
    var lines = [];
    if (praise) lines.push({ text: praise, lang: "en" });
    lines.push({ text: round.explain, lang: "en" });
    var e = bag.epoch;
    var gen = s.gen;
    afterSound(HV.audio && HV.audio.correct, function () {
      if (e !== bag.epoch || !bag.session || bag.session.gen !== gen) return;
      afterSound(HV.audio && HV.audio.toot, function () {
        if (e !== bag.epoch || !bag.session || bag.session.gen !== gen) return;
        sayLines(lines).then(unlockIf);
      });
    });
  }

  function choose(token) {
    var s = bag.session;
    if (!s || s.phase !== "play" || s.speaking) return;
    var round = current();
    if (token === round.answer) {
      succeed();
      return;
    }
    s.misses += 1;
    s.wiggle = token;
    s.banner = "";
    renderIf();
  }

  function hear() {
    var s = bag.session;
    if (!s || s.phase === "done") return;
    var text = s.phase === "cheer" ? (s.explain || current().prompt) : current().prompt;
    var lang = "en";
    sayLines([{ text: text, lang: lang }]).then(unlockIf);
  }

  function shapeInner(kind) {
    if (kind === "circle") return '<circle cx="40" cy="34" r="13" fill="#2563eb" stroke="#1e293b" stroke-width="2"/>';
    if (kind === "square") return '<rect x="27" y="21" width="26" height="26" rx="4" fill="#f97316" stroke="#1e293b" stroke-width="2"/>';
    if (kind === "triangle") return '<polygon points="40,18 56,48 24,48" fill="#22c55e" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>';
    return '<polygon points="40,16 44,28 56,28 46,36 50,48 40,40 30,48 34,36 24,28 36,28" fill="#f5c518" stroke="#b45309" stroke-width="1.6" stroke-linejoin="round"/>';
  }

  function carriage(fill, inner) {
    var windowPane = inner ? "" : '<rect x="16" y="20" width="16" height="12" rx="3" fill="#ffffff" opacity="0.9"/>';
    return '<svg viewBox="0 0 80 78" aria-hidden="true">' +
      '<rect x="8" y="12" width="64" height="46" rx="10" fill="' + fill + '" stroke="#1e293b" stroke-width="3"/>' +
      windowPane +
      (inner || "") +
      '<circle cx="24" cy="64" r="7" fill="#334155"/>' +
      '<circle cx="56" cy="64" r="7" fill="#334155"/>' +
      '<rect x="0" y="30" width="8" height="6" rx="2" fill="#64748b"/>' +
      "</svg>";
  }

  function tokenSvg(round, token) {
    if (round.kind === "shape") return carriage("#fffefb", shapeInner(token));
    return carriage(PAINT[token] || "#e2e8f0", "");
  }

  function choiceSvg(round, token) {
    if (round.kind === "color") {
      return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="10" width="52" height="44" rx="12" fill="' + PAINT[token] + '" stroke="#1e293b" stroke-width="3"/></svg>';
    }
    if (token === "circle") return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="16" fill="#2563eb" stroke="#1e293b" stroke-width="2"/></svg>';
    if (token === "square") return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="16" width="32" height="32" rx="5" fill="#f97316" stroke="#1e293b" stroke-width="2"/></svg>';
    if (token === "triangle") return '<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,12 54,52 10,52" fill="#22c55e" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/></svg>';
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,8 38,24 56,24 42,34 48,52 32,42 16,52 22,34 8,24 26,24" fill="#f5c518" stroke="#b45309" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  }

  function mysterySvg() {
    return carriage("#f8fafc", '<text x="40" y="44" text-anchor="middle" font-size="28" font-weight="800" fill="#1e293b" font-family="Nunito,sans-serif">?</text>');
  }

  function engineSvg() {
    return '<svg viewBox="0 0 120 90" aria-hidden="true">' +
      '<path d="M30 32 L8 78 L42 58 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="32" y="28" width="70" height="40" rx="12" fill="#2563eb" stroke="#1e293b" stroke-width="3"/>' +
      '<rect x="50" y="12" width="30" height="22" rx="8" fill="#60a5fa" stroke="#1e293b" stroke-width="3"/>' +
      '<rect x="78" y="6" width="12" height="18" rx="3" fill="#1e293b"/>' +
      '<polygon points="48,46 51,52 58,52 52,56 54,63 48,59 42,63 44,56 38,52 45,52" fill="#facc15" stroke="#b45309" stroke-width="1"/>' +
      '<rect x="86" y="38" width="22" height="16" rx="8" fill="#fef3c7" stroke="#1e293b" stroke-width="2"/>' +
      '<path d="M88 44 h18" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="93" cy="44" r="2.1" fill="#1e293b"/>' +
      '<circle cx="102" cy="44" r="2.1" fill="#1e293b"/>' +
      '<path d="M94 50 q4 3 8 0" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="50" cy="74" r="8" fill="#334155"/>' +
      '<circle cx="80" cy="74" r="8" fill="#334155"/>' +
      '<circle cx="50" cy="74" r="3" fill="#cbd5e1"/>' +
      '<circle cx="80" cy="74" r="3" fill="#cbd5e1"/>' +
      "</svg>";
  }

  function carNode(round, token, mystery) {
    var node = el("span", {
      class: "train-car" + (mystery ? " is-mystery" : ""),
      "data-token": token || "",
      "aria-hidden": "true"
    });
    node.innerHTML = mystery ? mysterySvg() : tokenSvg(round, token);
    return node;
  }

  function topbar(title, sub) {
    return el("header", { class: "topbar" }, [
      el("button", {
        class: "icon-btn",
        text: "←",
        "aria-label": "Quay lại",
        onClick: function () { bag.leave("#/c/gin"); }
      }),
      el("div", { class: "top-title" }, [
        el("strong", { text: title }),
        el("span", { text: sub })
      ]),
      el("button", { class: "icon-btn speak-btn", text: "🗣️", "aria-label": "Nghe lại", onClick: hear })
    ]);
  }

  function playView() {
    var s = bag.session;
    var round = current();
    var cheer = s.phase === "cheer";
    var root = el("section", {
      class: "play stage train-play",
      "data-activity": "tau-mau",
      "data-phase": s.phase,
      "data-q": String(s.index + 1),
      "data-pattern": round.pattern,
      "data-kind": round.kind,
      "data-speaking": s.speaking ? "1" : "0"
    });
    root.appendChild(topbar("Đoàn tàu màu sắc", "Câu " + (s.index + 1) + " / " + s.total));
    root.appendChild(el("p", { class: "prompt train-prompt", text: round.prompt }));
    var stage = el("div", { class: "train-stage" });
    var row = el("div", { class: "train-row" + (cheer ? " is-leaving" : "") + (s.left ? " is-left" : "") });
    var engine = el("span", { class: "train-engine", "aria-hidden": "true" });
    engine.innerHTML = engineSvg();
    row.appendChild(engine);
    round.shown.forEach(function (token) {
      row.appendChild(carNode(round, token, false));
    });
    row.appendChild(carNode(round, cheer ? round.answer : "", !cheer));
    stage.appendChild(row);
    stage.appendChild(el("span", { class: "train-platform", "aria-hidden": "true" }));
    root.appendChild(stage);
    if (!cheer) {
      var choices = el("div", { class: "train-choices" });
      round.choices.forEach(function (token) {
        var btn = el("button", {
          class: "train-choice" + (s.wiggle === token ? " is-wiggle" : ""),
          "data-token": token,
          "aria-label": cap(token),
          onClick: function () { choose(token); }
        });
        var art = el("span", { class: "train-choice-art", "aria-hidden": "true" });
        art.innerHTML = choiceSvg(round, token);
        btn.appendChild(art);
        btn.appendChild(el("b", { text: cap(token) }));
        choices.appendChild(btn);
      });
      root.appendChild(choices);
      root.appendChild(el("p", { class: "fine train-help", text: HELP }));
    } else {
      if (s.banner && s.banner !== s.explain) root.appendChild(el("p", { class: "tan-banner", text: s.banner }));
      root.appendChild(el("p", { class: "train-eq", role: "status", text: s.explain }));
      root.appendChild(el("button", {
        class: "btn btn-primary train-next",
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
      class: "play train-done",
      "data-activity": "tau-mau",
      "data-phase": "done",
      "data-stars": String(award.stars)
    });
    root.appendChild(topbar("Xong bài rồi", ""));
    var frame = el("div", { class: "result-photo is-gin" });
    frame.appendChild(el("span", { class: "spark spark-a", text: "✦" }));
    frame.appendChild(el("img", { class: "avatar", src: "assets/kids/gin.webp", alt: "" }));
    var cast = el("div", { class: "result-art" });
    cast.appendChild(frame);
    if (HV.art) cast.appendChild(HV.art.puppy());
    root.appendChild(cast);
    root.appendChild(el("h2", { text: s.praiseLine || "Bingo!" }));
    root.appendChild(el("p", { class: "result-stars", text: U.starText(award.stars) }));
    root.appendChild(el("p", { class: "lede", text: "Đúng lần đầu " + s.firsts + "/" + s.total + " câu." }));
    if (award.note) root.appendChild(el("p", { class: "lede", text: award.note }));
    root.appendChild(el("p", { class: "fine", text: "Sao của bài chơi, không ghi vào sổ." }));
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
      el("button", { class: "btn", text: "Về nhà", onClick: function () { bag.leave("#/c/gin"); } })
    ]));
    if (!s.praiseSaid) {
      s.praiseSaid = true;
      var explain = (award && award.note) || ("Đúng lần đầu " + U.readNumber(s.firsts) + " trên " + U.readNumber(s.total) + " câu.");
      var lines = [];
      if (s.praiseLine) lines.push({ text: s.praiseLine, lang: "en" });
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

  function card(child) {
    if (child !== "gin") return null;
    var done = played(child, "tau-mau");
    return el("button", {
      class: "week-card train-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/tau-mau/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "🚂" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Đoàn tàu màu sắc" }),
      el("p", { text: "10 câu · Red, blue, red" })
    ]);
  }

  function lesson(child) {
    if (child !== "gin") return null;
    var done = played(child, "tau-mau");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/tau-mau/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "🚂" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Đoàn tàu màu sắc" }),
        el("small", { text: "Red, blue, red. What's next?" })
      ])
    ]);
  }

  function view(child) {
    if (child !== "gin") {
      var bounce = el("section", { class: "play" });
      bounce.appendChild(el("header", { class: "topbar" }, [
        el("button", {
          class: "icon-btn",
          text: "←",
          "aria-label": "Quay lại",
          onClick: function () { location.hash = "#/c/" + child; }
        }),
        el("div", { class: "top-title" }, [el("strong", { text: "Đoàn tàu màu sắc" })])
      ]));
      bounce.appendChild(el("p", { class: "lede", text: "Bài này dành cho Gin." }));
      return bounce;
    }
    if (bag.session && bag.session.child !== "gin") {
      bag.epoch += 1;
      bag.session = null;
    }
    if (!bag.session) begin();
    if (bag.session.phase === "done") return doneView();
    return playView();
  }

  function audit() {
    var problems = [];
    var rows = buildRounds();
    if (rows.length !== 10) problems.push("len");
    var banned = /plus|minus|add|subtract|take away|how many|[0-9]|[+\-×÷=]/i;
    var abab = 0;
    var aab = 0;
    var prompts = {};
    rows.forEach(function (row, index) {
      if (banned.test(row.prompt) || banned.test(row.explain) || banned.test(row.answer)) problems.push("ban " + index);
      if (row.shown.length !== 3) problems.push("shown " + index);
      if (row.choices.length !== 3) problems.push("choices " + index);
      if (row.choices.indexOf(row.answer) < 0) problems.push("missing " + index);
      var uniq = {};
      row.choices.forEach(function (token) {
        if (uniq[token]) problems.push("dup " + index);
        uniq[token] = true;
        if (row.kind === "color" && !PAINT[token]) problems.push("color " + token);
        if (row.kind === "shape" && ["circle", "square", "triangle", "star"].indexOf(token) < 0) problems.push("shape " + token);
      });
      if (row.kind === "color") {
        row.shown.forEach(function (token) {
          if (!PAINT[token]) problems.push("shown color " + token);
        });
      }
      if (row.pattern === "ABAB") {
        abab += 1;
        if (!(row.shown[0] === row.shown[2] && row.shown[0] !== row.shown[1] && row.answer === row.shown[1])) problems.push("abab " + index);
      } else if (row.pattern === "AAB") {
        aab += 1;
        if (index !== 9) problems.push("aab place");
        if (!(row.shown[0] === row.shown[1] && row.shown[0] !== row.shown[2] && row.answer === row.shown[0])) problems.push("aab");
      } else problems.push("pattern " + index);
      if (row.prompt.indexOf("What's next?") < 0) problems.push("ask " + index);
      if (prompts[row.prompt]) problems.push("prompt " + index);
      prompts[row.prompt] = true;
    });
    if (abab !== 9 || aab !== 1) problems.push("mix " + abab + " " + aab);
    if (rows[0].prompt !== "Red, Blue, Red. What's next?") problems.push("ex1");
    if (rows[9].prompt !== "Red, Red, Blue. What's next?") problems.push("ex10");
    if (rows[2].kind !== "shape" || rows[2].answer !== "square") problems.push("shape");
    return problems;
  }

  function lines() {
    var out = CHEERS.slice();
    ["red", "blue", "yellow", "green", "orange", "purple", "circle", "square", "triangle", "star"].forEach(function (word) {
      out.push(word);
      out.push(cap(word));
    });
    buildRounds().forEach(function (row) {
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

  function notes() {
    return [EASY_NOTE, EASY_MISS];
  }

  HV.tauMau = {
    id: "tau-mau",
    subject: "english",
    category: "listen",
    card: card,
    lesson: lesson,
    view: view,
    audit: audit,
    lines: lines,
    notes: notes,
    rounds: buildRounds
  };
})(globalThis.HV = globalThis.HV || {});
