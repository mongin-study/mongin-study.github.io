(function (HV) {
  "use strict";

  /* Gương băng của Elsa. Mon paints the mirror half of a picture.
     Stars stay on the finish screen. This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var INK = {
    W: "#ffffff",
    B: "#7ec8e3",
    D: "#3d93d8",
    Y: "#f6d56a",
    P: "#fb7185",
    L: "#c4b5fd",
    G: "#86efac",
    K: "#f2c14e",
    O: "#fb923c",
    N: "#1e4b82",
    R: "#f9a8d4"
  };

  var SMALL = [
    { id: "tuyet", name: "Bông tuyết", rows: [".WW.", "W..W", "WWWW", "W..W", ".WW."] },
    { id: "tim", name: "Trái tim", rows: ["P..P", "PPPP", "PPPP", ".PP."] },
    { id: "sao", name: "Ngôi sao", rows: [".YY.", ".YY.", "YYYY", ".YY.", "Y..Y"] },
    { id: "vuong", name: "Vương miện", rows: ["Y..Y", "YYYY", ".YY.", ".BB."] }
  ];
  var MED = [
    { id: "lau-dai", name: "Lâu đài của Elsa", rows: ["D.DD.D", "DDDDDD", "D.DD.D", "..DD.."] },
    { id: "buom", name: "Con bướm", rows: ["P....P", "PP..PP", "PPPPPP", ".PLLP.", "..PP.."] },
    { id: "pom", name: "Pom", rows: [".K..K.", "KK..KK", "K.WW.K", ".KWWK.", "..KK.."] },
    { id: "hoa", name: "Bông hoa", rows: ["..PP..", ".PGGP.", "PPGGPP", ".PGGP.", "..PP..", "..GG.."] }
  ];
  var LARGE = [
    { id: "ky-lan", name: "Kỳ lân", rows: ["...YY...", "..YYYY..", ".WWYYWW.", ".KKWWKK.", "..WWWW..", "...KK..."] },
    { id: "thap", name: "Tháp của Rapunzel", rows: ["...YY...", "...DD...", "..DDDD..", "..D..D..", "..D..D..", "..DDDD..", ".DDDDDD."] },
    { id: "dua", name: "Cây đũa phép", rows: ["...YY...", "..YLLY..", "...LL...", "...LL...", "...KK...", "...KK..."] },
    { id: "nguoi-tuyet", name: "Người tuyết", rows: ["...WW...", "..WWWW..", "..WKKW..", "...WW...", "..WWWW..", ".WWWWWW.", "..W..W.."] }
  ];

  var ASK = "Chạm ô bên phải cho giống gương.";
  var SNOW = "Elsa rắc tuyết lấp lánh.";

  function roundStars(first, total) {
    var base = 0;
    if (total && first > 0) {
      var ratio = first / total;
      base = ratio >= 0.999 ? 3 : ratio >= 0.6 ? 2 : 1;
    }
    return {
      stars: base * 2,
      note: base ? "Nhiều sao ×2 vì bài này khó hơn." : ""
    };
  }

  function say(text, lang, chain) {
    if (!text || !HV.speech) return Promise.resolve(0);
    var job = HV.speech.speak(text, { lang: lang || "vi", chain: !!chain });
    return Promise.resolve(job).then(function (sec) {
      return typeof sec === "number" && sec > 0 ? sec : 0.8;
    }).catch(function () { return 0.8; });
  }

  function sayLines(items) {
    var list = (items || []).filter(function (item) { return item && item.text; });
    if (!list.length) return Promise.resolve();
    if (HV.engine && HV.engine.speakLines) return HV.engine.speakLines(list);
    var job = Promise.resolve();
    list.forEach(function (item, index) {
      job = job.then(function () { return say(item.text, item.lang, index > 0); });
    });
    return job;
  }

  function renderIf() {
    if (bag.on() && HV.ui && HV.ui.render) HV.ui.render();
  }

  function afterSound(play, then) {
    var dur = 0;
    try { dur = play ? play() || 0 : 0; } catch (err) { dur = 0; }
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

  function rotate(list, n) {
    var i = ((n % list.length) + list.length) % list.length;
    return list.slice(i).concat(list.slice(0, i));
  }

  function buildRound(seed) {
    var n = Math.abs(Number(seed) || 0);
    return rotate(SMALL, n).slice(0, 3).concat(rotate(MED, n), rotate(LARGE, n).slice(0, 3));
  }

  function wideOf(pic) {
    return pic.rows[0].length;
  }

  function mirrorColor(pic, r, c) {
    var row = pic.rows[r] || "";
    var from = row.charAt(wideOf(pic) - 1 - c);
    return INK[from] || "";
  }

  function needed(pic) {
    var wide = wideOf(pic);
    var half = wide / 2;
    var n = 0;
    for (var r = 0; r < pic.rows.length; r++) {
      for (var c = half; c < wide; c++) if (mirrorColor(pic, r, c)) n += 1;
    }
    return n;
  }

  var bag = {
    name: "guong-bang",
    epoch: 0,
    session: null,
    cursor: null,
    on: function () { return (location.hash || "").indexOf("#/guong-bang/") === 0; },
    leave: function (hash) {
      this.epoch += 1;
      this.session = null;
      if (hash) location.hash = hash;
    }
  };

  function dayNumber() {
    return Math.floor(Date.now() / 86400000);
  }

  function current() {
    return bag.session.items[bag.session.index];
  }

  function speakPic(pic) {
    sayLines([
      { text: pic.name + ".", lang: "vi" },
      { text: ASK, lang: "vi" }
    ]);
  }

  function begin(advance) {
    if (bag.cursor == null) bag.cursor = dayNumber() % 4;
    else if (advance) bag.cursor = (bag.cursor + 1) % 4;
    var items = buildRound(bag.cursor);
    bag.epoch += 1;
    bag.session = {
      child: "mon",
      items: items,
      index: 0,
      firsts: 0,
      total: items.length,
      phase: "play",
      misses: 0,
      lit: {},
      wiggle: "",
      banner: "",
      gen: 0,
      praiseLine: "",
      praiseSaid: false
    };
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    speakPic(items[0]);
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    s.gen += 1;
    s.index += 1;
    s.misses = 0;
    s.lit = {};
    s.wiggle = "";
    s.banner = "";
    s.phase = "play";
    if (s.index >= s.items.length) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = s.award.stars && HV.engine && HV.engine.praise ? HV.engine.praise("mon", "vi") : "";
      if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("mon", "guong-bang");
      renderIf();
      return;
    }
    renderIf();
    speakPic(current());
  }

  function finishPic() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    if (s.misses === 0) s.firsts += 1;
    var praise = s.index < s.total - 1 ? voicePraise() : "";
    s.phase = "spark";
    s.banner = praise || SNOW;
    s.wiggle = "";
    renderIf();
    var lines = [];
    if (praise) lines.push({ text: praise, lang: "vi" });
    lines.push({ text: SNOW, lang: "vi" });
    var e = bag.epoch;
    var gen = s.gen;
    afterSound(HV.audio && HV.audio.correct, function () {
      sayLines(lines).then(function () {
        setTimeout(function () {
          if (e !== bag.epoch || !bag.session || bag.session.gen !== gen) return;
          advance();
        }, 700);
      });
    });
  }

  function paint(r, c) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var pic = current();
    var wide = wideOf(pic);
    var half = wide / 2;
    if (c < half) return;
    var key = r + "," + c;
    if (s.lit[key]) return;
    var color = mirrorColor(pic, r, c);
    if (!color) {
      s.misses += 1;
      s.wiggle = key;
      renderIf();
      return;
    }
    s.lit[key] = color;
    s.wiggle = "";
    if (Object.keys(s.lit).length < needed(pic)) {
      if (HV.audio && HV.audio.correct) HV.audio.correct();
      renderIf();
      return;
    }
    finishPic();
  }

  function cell(pic, r, c, interactive) {
    var s = bag.session;
    var color = mirrorColor(pic, r, c);
    var key = r + "," + c;
    if (!interactive) {
      return el("span", {
        class: "ice-cell" + (color ? " is-ink" : " is-empty"),
        style: color ? { background: color } : null,
        "aria-hidden": "true"
      });
    }
    var lit = s.lit[key] || "";
    var cls = "ice-tap";
    if (lit) cls += " is-lit";
    if (s.wiggle === key) cls += " is-wiggle";
    return el("button", {
      class: cls,
      style: lit ? { background: lit } : null,
      "data-need": color ? "1" : "0",
      "data-row": String(r),
      "data-col": String(c),
      "aria-label": "Ô gương",
      disabled: s.phase === "play" ? null : true,
      onClick: function () { paint(r, c); }
    });
  }

  function half(pic, side) {
    var wide = wideOf(pic);
    var halfN = wide / 2;
    var start = side === "right" ? halfN : 0;
    var box = el("div", { class: "ice-half" });
    box.style.setProperty("--half", String(halfN));
    box.style.setProperty("--rows", String(pic.rows.length));
    for (var r = 0; r < pic.rows.length; r++) {
      for (var c = start; c < start + halfN; c++) box.appendChild(cell(pic, r, c, side === "right"));
    }
    return box;
  }

  function whole(pic) {
    var box = el("div", { class: "ice-full" });
    box.style.setProperty("--cols", String(wideOf(pic)));
    box.style.setProperty("--rows", String(pic.rows.length));
    for (var r = 0; r < pic.rows.length; r++) {
      for (var c = 0; c < wideOf(pic); c++) {
        var color = INK[pic.rows[r].charAt(c)] || "";
        box.appendChild(el("span", {
          class: "ice-cell" + (color ? " is-ink" : " is-empty"),
          style: color ? { background: color } : null,
          "aria-hidden": "true"
        }));
      }
    }
    return box;
  }

  function snowLayer() {
    var layer = el("div", { class: "ice-snow", "aria-hidden": "true" });
    for (var i = 0; i < 14; i++) {
      layer.appendChild(el("i", {
        text: i % 3 === 0 ? "✦" : "❄",
        style: {
          left: ((i * 13 + (i % 4) * 5) % 100) + "%",
          animationDelay: (i * 0.08) + "s",
          fontSize: (12 + (i % 4) * 4) + "px"
        }
      }));
    }
    return layer;
  }

  function topbar(title, sub, onSpeak) {
    return el("header", { class: "topbar" }, [
      el("button", {
        class: "icon-btn",
        text: "←",
        "aria-label": "Quay lại",
        onClick: function () { bag.leave("#/c/mon"); }
      }),
      el("div", { class: "top-title" }, [
        el("strong", { text: title }),
        el("span", { text: sub })
      ]),
      onSpeak
        ? el("button", { class: "icon-btn speak-btn", text: "🗣️", "aria-label": "Nghe lại", onClick: onSpeak })
        : el("span", { class: "icon-spacer" })
    ]);
  }

  function playView() {
    var s = bag.session;
    var pic = current();
    var wide = wideOf(pic);
    var spark = s.phase === "spark";
    var root = el("section", {
      class: "play stage ice-play",
      "data-activity": "guong-bang",
      "data-picture": pic.id,
      "data-wide": String(wide),
      "data-phase": s.phase,
      "data-q": String(s.index + 1)
    });
    root.appendChild(topbar("Gương băng", "Câu " + (s.index + 1) + "/" + s.total, function () {
      speakPic(pic);
    }));
    root.appendChild(el("p", { class: "prompt ice-name", text: pic.name }));
    root.appendChild(el("p", {
      class: "ice-hint",
      text: spark ? (s.banner || SNOW) : ASK
    }));
    var stage = el("div", { class: "ice-stage" });
    var grid = el("div", { class: "ice-grid" + (spark ? " is-whole" : "") });
    grid.style.setProperty("--cols", String(wide));
    grid.style.setProperty("--rows", String(pic.rows.length));
    if (spark) {
      grid.appendChild(whole(pic));
      grid.appendChild(snowLayer());
      var cheer = el("div", { class: "ice-celebrate" });
      if (HV.art && HV.art.princess) cheer.appendChild(HV.art.princess());
      grid.appendChild(cheer);
    } else {
      grid.appendChild(half(pic, "left"));
      grid.appendChild(el("div", { class: "ice-bar", "aria-hidden": "true" }));
      grid.appendChild(half(pic, "right"));
    }
    stage.appendChild(grid);
    root.appendChild(stage);
    return root;
  }

  function doneView() {
    var s = bag.session;
    var award = s.award || roundStars(s.firsts, s.total);
    var root = el("section", { class: "play ice-done", "data-activity": "guong-bang", "data-phase": "done" });
    root.appendChild(topbar("Xong bài rồi", "", null));
    var frame = el("div", { class: "result-photo is-mon" });
    frame.appendChild(el("span", { class: "spark spark-a", text: "✦" }));
    frame.appendChild(el("img", { class: "avatar", src: "assets/kids/mon.webp", alt: "" }));
    frame.appendChild(el("span", { class: "deco-crown", text: "👑" }));
    var cast = el("div", { class: "result-art" });
    cast.appendChild(frame);
    if (HV.art && HV.art.princess) cast.appendChild(HV.art.princess());
    else if (HV.art) cast.appendChild(HV.art.puppy());
    root.appendChild(cast);
    root.appendChild(el("h2", { text: s.praiseLine || "Mon ơi giỏi quá!" }));
    root.appendChild(el("p", { class: "result-stars", text: U.starText(award.stars) }));
    root.appendChild(el("p", { class: "lede", text: "Đúng lần đầu " + s.firsts + "/" + s.total + " hình." }));
    if (award.note) root.appendChild(el("p", { class: "lede", text: award.note }));
    root.appendChild(el("p", { class: "fine", text: "Sao của bài chơi, không cộng vào sổ." }));
    root.appendChild(el("div", { class: "result-actions" }, [
      el("button", {
        class: "btn btn-primary",
        text: "Chơi lại",
        onClick: function () {
          bag.epoch += 1;
          bag.session = null;
          begin(true);
          renderIf();
        }
      }),
      el("button", { class: "btn", text: "Về nhà", onClick: function () { bag.leave("#/c/mon"); } })
    ]));
    if (!s.praiseSaid) {
      s.praiseSaid = true;
      var explain = (award && award.note)
        || ("Đúng lần đầu " + U.readNumber(s.firsts) + " trên " + U.readNumber(s.total) + " hình.");
      var lines = [];
      if (s.praiseLine) lines.push({ text: s.praiseLine, lang: "vi" });
      lines.push({ text: explain, lang: "vi" });
      sayLines(lines).then(function () {
        if (!bag.session || bag.session.phase !== "done") return;
        if (HV.audio && HV.audio.fanfare) HV.audio.fanfare();
      });
    }
    return root;
  }

  function played(child, id) {
    return HV.fresh && HV.fresh.done(child, id);
  }

  function card(child) {
    if (child !== "mon") return null;
    var done = played(child, "guong-bang");
    return el("button", {
      class: "week-card ice-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/guong-bang/mon",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "🪞" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Gương băng của Elsa" }),
      el("p", { text: "10 hình · tô nửa bên kia" })
    ]);
  }

  function lesson(child) {
    if (child !== "mon") return null;
    var done = played(child, "guong-bang");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/guong-bang/mon",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "🪞" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Gương băng của Elsa" }),
        el("small", { text: "Tô nửa gương, lưới 4 rồi 6 rồi 8" })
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
        el("div", { class: "top-title" }, [el("strong", { text: "Gương băng" })])
      ]));
      bounce.appendChild(el("p", { class: "lede", text: "Bài này dành cho Mon." }));
      return bounce;
    }
    if (bag.session && bag.session.child !== "mon") {
      bag.epoch += 1;
      bag.session = null;
    }
    if (!bag.session) begin(false);
    if (bag.session.phase === "done") return doneView();
    return playView();
  }

  function symmetric(pic) {
    var wide = wideOf(pic);
    for (var r = 0; r < pic.rows.length; r++) {
      var row = pic.rows[r];
      if (row.length !== wide) return false;
      for (var c = 0; c < wide; c++) {
        if (row.charAt(c) !== row.charAt(wide - 1 - c)) return false;
      }
    }
    return true;
  }

  function audit() {
    var problems = [];
    [0, 1, 2, 3].forEach(function (seed) {
      var round = buildRound(seed);
      if (round.length !== 10) problems.push("len " + seed + " " + round.length);
      var wides = round.map(wideOf);
      if (wides.slice(0, 3).some(function (w) { return w !== 4; })) problems.push("w4 " + seed);
      if (wides.slice(3, 7).some(function (w) { return w !== 6; })) problems.push("w6 " + seed);
      if (wides.slice(7).some(function (w) { return w !== 8; })) problems.push("w8 " + seed);
      var ids = {};
      round.forEach(function (pic) {
        if (ids[pic.id]) problems.push("dup " + pic.id);
        ids[pic.id] = true;
        if (!symmetric(pic)) problems.push("sym " + pic.id);
        var n = needed(pic);
        if (n < 4 || n > 14) problems.push("need " + pic.id + " " + n);
        var empty = 0;
        var wide = wideOf(pic);
        for (var r = 0; r < pic.rows.length; r++) {
          for (var c = wide / 2; c < wide; c++) if (!mirrorColor(pic, r, c)) empty += 1;
        }
        if (empty < 2) problems.push("empty " + pic.id);
        if (!pic.name) problems.push("name " + pic.id);
      });
    });
    return problems;
  }

  function lines() {
    var out = [ASK, SNOW];
    SMALL.concat(MED, LARGE).forEach(function (pic) { out.push(pic.name + "."); });
    return out;
  }

  HV.mirror = {
    card: card,
    lesson: lesson,
    view: view,
    audit: audit,
    lines: lines,
    build: buildRound
  };
})(globalThis.HV = globalThis.HV || {});
