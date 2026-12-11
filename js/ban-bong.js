(function (HV) {
  "use strict";

  /* Siêu anh hùng bắn bóng bay. Gin hears English and pops balloons.
     Counts stay inside 1–5. No addition or subtraction.
     Stars stay on the finish screen.
     This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var COLORS = [
    { id: "red", word: "Red!", say: "Pop the red balloon!", fill: "#ef4444" },
    { id: "blue", word: "Blue!", say: "Pop the blue balloon!", fill: "#3b82f6" },
    { id: "yellow", word: "Yellow!", say: "Pop the yellow balloon!", fill: "#f6d56a" },
    { id: "green", word: "Green!", say: "Pop the green balloon!", fill: "#22c55e" },
    { id: "purple", word: "Purple!", say: "Pop the purple balloon!", fill: "#a78bfa" }
  ];

  var COUNTS = [
    { n: 1, say: "Pop one balloon!" },
    { n: 2, say: "Pop two balloons!" },
    { n: 3, say: "Pop three balloons!" },
    { n: 4, say: "Pop four balloons!" },
    { n: 5, say: "Pop five balloons!" }
  ];

  var COUNT_WORDS = ["one", "two", "three", "four", "five"];
  var MOTIFS = ["cape", "mask", "bolt", "star", "shield"];
  var SPOTS = [
    { x: 22, y: 28 },
    { x: 52, y: 16 },
    { x: 80, y: 30 },
    { x: 30, y: 64 },
    { x: 68, y: 62 }
  ];
  var GRAY = "#cbd5e1";
  var EASY_NOTE = "Bài dễ chỉ được 1 sao khi đúng hết cả bài.";
  var EASY_MISS = "Bài dễ cần đúng hết mới có 1 sao.";

  function colorById(id) {
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) return COLORS[i];
    return COLORS[0];
  }

  function rotate(list, n) {
    var i = ((n % list.length) + list.length) % list.length;
    return list.slice(i).concat(list.slice(0, i));
  }

  function roundStars(first, total) {
    var easy = total && first >= total ? 1 : 0;
    return {
      stars: easy,
      note: easy ? EASY_NOTE : EASY_MISS
    };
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
    if (!voice || !HV.engine.praise) return "";
    return HV.engine.praise("gin", "en") || "";
  }

  function countRound(n, seed) {
    var gray = n >= 5 ? 0 : (n >= 4 ? 1 : 2);
    var total = n + gray;
    var spots = rotate([0, 1, 2, 3, 4], seed).slice(0, total);
    var balloons = [];
    var i;
    for (i = 0; i < n; i++) {
      var color = COLORS[(seed + i) % COLORS.length];
      balloons.push({
        id: "g" + i,
        good: true,
        color: color.id,
        spot: spots[i],
        motif: MOTIFS[(seed + i) % MOTIFS.length]
      });
    }
    for (i = 0; i < gray; i++) {
      balloons.push({
        id: "x" + i,
        good: false,
        color: "gray",
        spot: spots[n + i],
        motif: ""
      });
    }
    return {
      type: "count",
      target: n,
      say: COUNTS[n - 1].say,
      answerSay: "",
      balloons: balloons
    };
  }

  function colorRound(color, seed) {
    var others = rotate(COLORS.filter(function (item) { return item.id !== color.id; }), seed);
    var picks = rotate([color].concat(others.slice(0, 3)), seed + 1);
    var spots = rotate([0, 1, 2, 3, 4], seed + 2).slice(0, 4);
    return {
      type: "color",
      target: color.id,
      say: color.say,
      answerSay: color.word,
      balloons: picks.map(function (item, index) {
        return {
          id: item.id,
          good: item.id === color.id,
          color: item.id,
          spot: spots[index],
          motif: MOTIFS[(seed + index) % MOTIFS.length]
        };
      })
    };
  }

  function buildRound(seed) {
    var n = Math.abs(Number(seed) || 0);
    var counts = rotate(COUNTS, n);
    var colors = rotate(COLORS, n + 1);
    var items = [];
    for (var i = 0; i < 5; i++) {
      items.push(countRound(counts[i].n, n + i * 3));
      items.push(colorRound(colors[i], n + i * 3 + 1));
    }
    return items;
  }

  var bag = {
    name: "ban-bong",
    epoch: 0,
    talk: 0,
    session: null,
    cursor: null,
    on: function () { return (location.hash || "").indexOf("#/ban-bong/") === 0; },
    leave: function (hash) {
      this.epoch += 1;
      this.talk += 1;
      this.session = null;
      if (HV.speech && HV.speech.cancel) HV.speech.cancel();
      if (hash) location.hash = hash;
    }
  };

  function dayNumber() {
    return Math.floor(Date.now() / 86400000);
  }

  function current() {
    return bag.session.items[bag.session.index];
  }

  function begin(advance) {
    if (bag.cursor == null) bag.cursor = dayNumber() % COLORS.length;
    else if (advance) bag.cursor = (bag.cursor + 1) % COLORS.length;
    var items = buildRound(bag.cursor);
    bag.epoch += 1;
    bag.talk += 1;
    bag.session = {
      child: "gin",
      items: items,
      index: 0,
      firsts: 0,
      total: items.length,
      phase: "play",
      attempts: 0,
      got: 0,
      popped: {},
      hint: "",
      wiggle: "",
      banner: "",
      busy: false,
      gen: 0,
      praiseLine: "",
      praiseSaid: false
    };
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    sayLines([{ text: items[0].say, lang: "en" }]);
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    s.gen += 1;
    s.index += 1;
    s.attempts = 0;
    s.got = 0;
    s.popped = {};
    s.hint = "";
    s.wiggle = "";
    s.banner = "";
    s.busy = false;
    s.phase = "play";
    if (s.index >= s.items.length) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = s.award.stars && HV.engine && HV.engine.praise ? HV.engine.praise("gin", "en") : "";
      if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("gin", "ban-bong");
      renderIf();
      return;
    }
    renderIf();
    sayLines([{ text: current().say, lang: "en" }]);
  }

  function later(gen, wait) {
    var e = bag.epoch;
    setTimeout(function () {
      if (e !== bag.epoch || !bag.session || bag.session.gen !== gen) return;
      if (bag.session.phase !== "reveal") return;
      advance();
    }, wait);
  }

  function hintId(q) {
    var i;
    for (i = 0; i < q.balloons.length; i++) {
      var b = q.balloons[i];
      if (!b.good) continue;
      if (bag.session.popped[b.id]) continue;
      return b.id;
    }
    return "";
  }

  function miss(id) {
    var s = bag.session;
    var q = current();
    s.attempts += 1;
    s.wiggle = id;
    s.hint = hintId(q);
    s.banner = "Try again";
    renderIf();
    if (s.attempts === 1) {
      sayLines([
        { text: "Try again.", lang: "en" },
        { text: q.say, lang: "en" }
      ]);
    }
  }

  function finishRound() {
    var s = bag.session;
    var q = current();
    if (s.attempts === 0) s.firsts += 1;
    var praise = s.index < s.total - 1 ? voicePraise() : "";
    s.phase = "reveal";
    s.busy = true;
    s.hint = "";
    s.wiggle = "";
    s.banner = praise || q.answerSay || "";
    renderIf();
    var lines = [];
    if (praise) lines.push({ text: praise, lang: "en" });
    if (q.answerSay) lines.push({ text: q.answerSay, lang: "en" });
    var gen = s.gen;
    afterSound(HV.audio && HV.audio.correct, function () {
      sayLines(lines).then(function () { later(gen, 700); });
    });
  }

  function popBalloon(id, word, done) {
    var s = bag.session;
    s.popped[id] = true;
    s.got += 1;
    s.wiggle = "";
    s.hint = "";
    s.busy = true;
    s.banner = word || "";
    renderIf();
    var gen = s.gen;
    afterSound(HV.audio && HV.audio.pop, function () {
      if (!bag.session || bag.session.gen !== gen) return;
      var job = word ? say(word, "en") : Promise.resolve(0);
      job.then(function () {
        if (!bag.session || bag.session.gen !== gen || bag.session.phase !== "play") return;
        if (done) finishRound();
        else {
          bag.session.busy = false;
          bag.session.banner = "";
          renderIf();
        }
      });
    });
  }

  function tap(id) {
    var s = bag.session;
    if (!s || s.phase !== "play" || s.busy) return;
    var q = current();
    var balloon = null;
    q.balloons.forEach(function (item) { if (item.id === id) balloon = item; });
    if (!balloon || s.popped[id]) return;
    if (q.type === "color") {
      if (balloon.color !== q.target) {
        miss(id);
        return;
      }
      popBalloon(id, "", true);
      return;
    }
    if (!balloon.good) {
      miss(id);
      return;
    }
    var word = COUNT_WORDS[s.got] || "";
    var done = s.got + 1 >= q.target;
    popBalloon(id, word, done);
  }

  function badge(kind) {
    if (kind === "mask") {
      return '<rect x="20" y="40" width="40" height="14" rx="7" fill="#1d4e89"/><circle cx="32" cy="47" r="4" fill="#fde68a"/><circle cx="48" cy="47" r="4" fill="#fde68a"/>';
    }
    if (kind === "bolt") return '<path d="M44 58l-10 14h8l-4 14 14-18h-8z" fill="#fde68a" stroke="#e0a04a" stroke-width="1"/>';
    if (kind === "shield") return '<path d="M40 56l12 4v8c0 8-6 12-12 16-6-4-12-8-12-16v-8z" fill="#1d4e89" stroke="#fde68a" stroke-width="2"/>';
    return '<path d="M40 58l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#fde68a" stroke="#e0a04a" stroke-width="1"/>';
  }

  function balloonSvg(balloon) {
    var sleepy = balloon.color === "gray";
    var fill = sleepy ? GRAY : colorById(balloon.color).fill;
    var cape = sleepy ? "" : '<path d="M22 72L6 112l20-10 14 16 14-16 20 10-16-40z" fill="#dc2626"/>';
    var eyes = sleepy
      ? '<path d="M28 50q8 6 14 0M46 50q8 6 14 0" fill="none" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>'
      : (balloon.motif === "mask"
        ? ""
        : '<circle cx="32" cy="46" r="3.4" fill="#1e293b"/><circle cx="50" cy="46" r="3.4" fill="#1e293b"/>');
    var smile = sleepy
      ? ""
      : '<path d="M34 58q6 6 12 0" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 80 120" aria-hidden="true">' +
      cape +
      '<path d="M40 84c8 8 6 16 0 22" fill="none" stroke="#94a3b8" stroke-width="2"/>' +
      '<ellipse cx="40" cy="52" rx="26" ry="32" fill="' + fill + '" stroke="#fff" stroke-width="3"/>' +
      '<ellipse cx="30" cy="40" rx="7" ry="10" fill="#fff" opacity="0.4"/>' +
      '<path d="M32 80h16l-8 8z" fill="' + fill + '"/>' +
      eyes + smile +
      (sleepy ? "" : badge(balloon.motif)) +
      "</svg>";
  }

  function topbar(title, sub, onSpeak) {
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
      onSpeak
        ? el("button", { class: "icon-btn speak-btn", text: "🗣️", "aria-label": "Hear again", onClick: onSpeak })
        : el("span", { class: "icon-spacer" })
    ]);
  }

  function playView() {
    var s = bag.session;
    var q = current();
    var root = el("section", {
      class: "play stage pop-play",
      "data-activity": "ban-bong",
      "data-phase": s.phase,
      "data-q": String(s.index + 1),
      "data-type": q.type,
      "data-target": String(q.target)
    });
    root.appendChild(topbar("Siêu anh hùng bắn bóng bay", "Câu " + (s.index + 1) + "/" + s.total, function () {
      if (!bag.session) return;
      var now = current();
      if (bag.session.phase === "reveal" && now.answerSay) say(now.answerSay, "en");
      else say(now.say, "en");
    }));
    root.appendChild(el("p", { class: "prompt pop-ask", text: q.say }));
    if (s.banner) root.appendChild(el("p", { class: "tan-banner", role: "status", text: s.banner }));
    var sky = el("div", { class: "pop-sky" });
    q.balloons.forEach(function (balloon) {
      var spot = SPOTS[balloon.spot] || SPOTS[0];
      var popped = !!s.popped[balloon.id];
      var cls = "pop-balloon";
      if (popped) cls += " is-popped";
      if (s.wiggle === balloon.id) cls += " is-wiggle";
      if (s.hint === balloon.id) cls += " is-hint";
      var label = balloon.color === "gray" ? "Sleepy balloon" : (colorById(balloon.color).word.replace("!", "") + " balloon");
      var btn = el("button", {
        class: cls,
        style: { left: spot.x + "%", top: spot.y + "%" },
        "data-balloon": balloon.id,
        "data-color": balloon.color,
        "data-good": balloon.good ? "1" : "0",
        "aria-label": label,
        disabled: s.phase === "play" && !s.busy && !popped ? null : true,
        onClick: function () { tap(balloon.id); }
      });
      var bob = el("span", { class: "pop-bob" });
      bob.innerHTML = balloonSvg(balloon);
      btn.appendChild(bob);
      sky.appendChild(btn);
    });
    root.appendChild(sky);
    return root;
  }

  function doneView() {
    var s = bag.session;
    var award = s.award || roundStars(s.firsts, s.total);
    var root = el("section", { class: "play pop-done", "data-activity": "ban-bong", "data-phase": "done" });
    root.appendChild(topbar("Xong bài rồi", "", null));
    var frame = el("div", { class: "result-photo is-gin" });
    frame.appendChild(el("span", { class: "spark spark-a", text: "✦" }));
    frame.appendChild(el("img", { class: "avatar", src: "assets/kids/gin.webp", alt: "" }));
    frame.appendChild(el("span", { class: "deco-cape", text: "🦸" }));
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
          begin(true);
          renderIf();
        }
      }),
      el("button", { class: "btn", text: "Về nhà", onClick: function () { bag.leave("#/c/gin"); } })
    ]));
    if (!s.praiseSaid) {
      s.praiseSaid = true;
      var explain = (award && award.note)
        || ("Đúng lần đầu " + U.readNumber(s.firsts) + " trên " + U.readNumber(s.total) + " câu.");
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
    var done = played(child, "ban-bong");
    return el("button", {
      class: "week-card pop-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/ban-bong/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "🎈" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Siêu anh hùng bắn bóng bay" }),
      el("p", { text: "10 câu · pop balloons" })
    ]);
  }

  function lesson(child) {
    if (child !== "gin") return null;
    var done = played(child, "ban-bong");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/ban-bong/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "🎈" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Siêu anh hùng bắn bóng bay" }),
        el("small", { text: "Pop three balloons · red, blue" })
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
        el("div", { class: "top-title" }, [el("strong", { text: "Siêu anh hùng bắn bóng bay" })])
      ]));
      bounce.appendChild(el("p", { class: "lede", text: "Bài này dành cho Gin." }));
      return bounce;
    }
    if (bag.session && bag.session.child !== "gin") {
      bag.epoch += 1;
      bag.session = null;
    }
    if (!bag.session) begin(false);
    if (bag.session.phase === "done") return doneView();
    return playView();
  }

  function audit() {
    var problems = [];
    var banned = /plus|minus|add|subtract|take away|how many more|\+|\-|×|÷|[6-9]|ten|eleven/i;
    for (var seed = 0; seed < COLORS.length; seed++) {
      var round = buildRound(seed);
      if (round.length !== 10) problems.push("len " + seed);
      var counts = {};
      var colors = {};
      round.forEach(function (q) {
        if (!q.say || banned.test(q.say)) problems.push("say " + seed + " " + q.say);
        if (!q.balloons || q.balloons.length < 1 || q.balloons.length > 5) problems.push("balls " + seed);
        var spots = {};
        var ids = {};
        q.balloons.forEach(function (b) {
          if (spots[b.spot]) problems.push("spot " + seed);
          spots[b.spot] = true;
          if (ids[b.id]) problems.push("id " + b.id);
          ids[b.id] = true;
          if (b.spot < 0 || b.spot > 4) problems.push("spotn");
        });
        if (q.type === "count") {
          if (!(q.target >= 1 && q.target <= 5)) problems.push("target " + q.target);
          counts[q.target] = (counts[q.target] || 0) + 1;
          var good = q.balloons.filter(function (b) { return b.good; }).length;
          if (good !== q.target) problems.push("good " + seed + " " + q.target);
          if (q.answerSay) problems.push("count say");
          if (q.say !== COUNTS[q.target - 1].say) problems.push("csay");
        } else if (q.type === "color") {
          colors[q.target] = (colors[q.target] || 0) + 1;
          var match = q.balloons.filter(function (b) { return b.color === q.target; });
          if (match.length !== 1) problems.push("color " + q.target);
          if (q.answerSay !== colorById(q.target).word) problems.push("word");
          if (q.balloons.length !== 4) problems.push("c4");
        } else problems.push("type");
      });
      COUNTS.forEach(function (item) {
        if (counts[item.n] !== 1) problems.push("c " + item.n + " " + seed);
      });
      COLORS.forEach(function (item) {
        if (colors[item.id] !== 1) problems.push("col " + item.id + " " + seed);
      });
    }
    return problems;
  }

  function lines() {
    var out = ["Try again."];
    COUNTS.forEach(function (item) { out.push(item.say); });
    COLORS.forEach(function (item) {
      out.push(item.say);
      out.push(item.word);
    });
    COUNT_WORDS.forEach(function (word) { out.push(word); });
    var seen = {};
    return out.filter(function (line) {
      if (!line || seen[line]) return false;
      seen[line] = true;
      return true;
    });
  }

  HV.balloons = {
    card: card,
    lesson: lesson,
    view: view,
    audit: audit,
    lines: lines,
    build: buildRound
  };
})(globalThis.HV = globalThis.HV || {});
