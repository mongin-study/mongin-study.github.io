(function (HV) {
  "use strict";

  /* Cho Pom ăn. Gin hears English and counts food into Pom's bowl.
     Counts stay inside 1–5. No addition or subtraction.
     Stars stay on the finish screen. This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var COUNT_WORDS = ["one", "two", "three", "four", "five"];
  var CHEERS = ["Yay! Good job!", "Hurrah! Yummy!", "Bingo!"];
  var EASY_NOTE = "Bài dễ chỉ được 1 sao khi đúng hết cả bài.";
  var EASY_MISS = "Bài dễ cần đúng hết mới có 1 sao.";
  var TOO_MANY = "Too many.";
  var TRY_AGAIN = "Try again.";

  var FOODS = [
    { id: "apple", single: "apple", plural: "apples" },
    { id: "banana", single: "banana", plural: "bananas" },
    { id: "cookie", single: "cookie", plural: "cookies" },
    { id: "carrot", single: "carrot", plural: "carrots" },
    { id: "strawberry", single: "strawberry", plural: "strawberries" },
    { id: "cupcake", single: "cupcake", plural: "cupcakes" },
    { id: "cheese", single: "piece of cheese", plural: "pieces of cheese" },
    { id: "watermelon", single: "watermelon", plural: "watermelons" },
    { id: "orange", single: "orange", plural: "oranges" },
    { id: "bone", single: "bone", plural: "bones" }
  ];
  var COUNTS = [3, 2, 4, 1, 5, 2, 1, 3, 4, 5];

  function rotate(list, n) {
    var i = ((n % list.length) + list.length) % list.length;
    return list.slice(i).concat(list.slice(0, i));
  }

  function foodName(food, n) {
    return n === 1 ? food.single : food.plural;
  }

  function promptFor(food, n) {
    return "Give Pom " + COUNT_WORDS[n - 1] + " " + foodName(food, n) + "!";
  }

  function confirmFor(food, n) {
    var word = COUNT_WORDS[n - 1];
    return word.charAt(0).toUpperCase() + word.slice(1) + " " + foodName(food, n) + "!";
  }

  function buildRound(seed) {
    var n = Math.abs(Number(seed) || 0);
    var foods = rotate(FOODS, n);
    return foods.map(function (food, index) {
      var count = COUNTS[index];
      return {
        food: food.id,
        single: food.single,
        plural: food.plural,
        n: count,
        say: promptFor(food, count),
        confirm: confirmFor(food, count)
      };
    });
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
    if (!voice) return "";
    var line = CHEERS[bag.cheer % CHEERS.length];
    bag.cheer += 1;
    return line;
  }

  var bag = {
    name: "cho-pom",
    epoch: 0,
    talk: 0,
    cheer: 0,
    session: null,
    cursor: null,
    drag: null,
    on: function () { return (location.hash || "").indexOf("#/cho-pom/") === 0; },
    leave: function (hash) {
      this.epoch += 1;
      this.talk += 1;
      if (this.session && this.session.hold) clearTimeout(this.session.hold);
      this.session = null;
      this.drag = null;
      clearGhost();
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

  function bowlCount() {
    var n = 0;
    var i;
    for (i = 0; i < 5; i++) if (bag.session.where[i] === "bowl") n += 1;
    return n;
  }

  function clearHold() {
    var s = bag.session;
    if (s && s.hold) {
      clearTimeout(s.hold);
      s.hold = 0;
    }
  }

  function begin(advance) {
    if (bag.cursor == null) bag.cursor = dayNumber() % FOODS.length;
    else if (advance) bag.cursor = (bag.cursor + 1) % FOODS.length;
    var items = buildRound(bag.cursor);
    bag.epoch += 1;
    bag.talk += 1;
    clearGhost();
    bag.session = {
      child: "gin",
      items: items,
      index: 0,
      firsts: 0,
      total: items.length,
      phase: "play",
      misses: 0,
      where: { 0: "tray", 1: "tray", 2: "tray", 3: "tray", 4: "tray" },
      wiggle: "",
      banner: "",
      gen: 0,
      hold: 0,
      praiseLine: "",
      praiseSaid: false
    };
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    sayLines([{ text: items[0].say, lang: "en" }]);
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    clearHold();
    s.gen += 1;
    s.index += 1;
    s.misses = 0;
    s.where = { 0: "tray", 1: "tray", 2: "tray", 3: "tray", 4: "tray" };
    s.wiggle = "";
    s.banner = "";
    s.phase = "play";
    if (s.index >= s.items.length) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = s.award.stars && HV.engine && HV.engine.praise ? HV.engine.praise("gin", "en") : "";
      if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("gin", "cho-pom");
      renderIf();
      return;
    }
    renderIf();
    sayLines([{ text: current().say, lang: "en" }]);
  }

  function succeed() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    clearHold();
    if (s.misses === 0) s.firsts += 1;
    var q = current();
    var praise = s.index < s.total - 1 ? voicePraise() : "";
    s.phase = "yum";
    s.wiggle = "";
    s.banner = praise || q.confirm;
    renderIf();
    var lines = [];
    if (praise) lines.push({ text: praise, lang: "en" });
    lines.push({ text: q.confirm, lang: "en" });
    var e = bag.epoch;
    var gen = s.gen;
    afterSound(HV.audio && HV.audio.correct, function () {
      sayLines(lines).then(function () {
        setTimeout(function () {
          if (e !== bag.epoch || !bag.session || bag.session.gen !== gen) return;
          if (bag.session.phase !== "yum") return;
          advance();
        }, 650);
      });
    });
  }

  function maybeAuto() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    clearHold();
    if (bowlCount() !== current().n) return;
    var e = bag.epoch;
    var gen = s.gen;
    s.hold = setTimeout(function () {
      if (e !== bag.epoch || !bag.session || bag.session.gen !== gen) return;
      if (bag.session.phase !== "play" || bowlCount() !== current().n) return;
      succeed();
    }, 380);
  }

  function tooMany() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    clearHold();
    s.misses += 1;
    s.wiggle = "bowl";
    s.banner = TOO_MANY;
    renderIf();
    sayLines([{ text: TOO_MANY, lang: "en" }]);
  }

  function tooSoon() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    clearHold();
    s.misses += 1;
    s.wiggle = "bowl";
    s.banner = TRY_AGAIN;
    renderIf();
    sayLines([
      { text: TRY_AGAIN, lang: "en" },
      { text: current().say, lang: "en" }
    ]);
  }

  function moveFood(index, dest) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    if (dest !== "tray" && dest !== "bowl") return;
    if (s.where[index] === dest) return;
    clearHold();
    var before = bowlCount();
    s.where[index] = dest;
    var after = bowlCount();
    s.wiggle = "";
    if (dest === "bowl" && after > current().n && before <= current().n) {
      s.misses += 1;
      s.wiggle = "bowl";
      s.banner = TOO_MANY;
      renderIf();
      sayLines([{ text: TOO_MANY, lang: "en" }]);
      return;
    }
    if (dest === "tray") s.banner = "";
    renderIf();
    maybeAuto();
  }

  function clearGhost() {
    var old = document.querySelector(".pom-ghost");
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function showGhost(kind, x, y) {
    var ghost = document.querySelector(".pom-ghost");
    if (!ghost) {
      ghost = document.createElement("div");
      ghost.className = "pom-ghost";
      ghost.setAttribute("aria-hidden", "true");
      document.body.appendChild(ghost);
    }
    ghost.innerHTML = foodSvg(kind);
    ghost.style.left = x + "px";
    ghost.style.top = y + "px";
  }

  function startDrag(ev, index) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    if (ev.button != null && ev.button !== 0) return;
    ev.preventDefault();
    ev.stopPropagation();
    var kind = current().food;
    bag.drag = { index: index, x: ev.clientX, y: ev.clientY, pid: ev.pointerId, moved: false };
    function move(e) {
      if (!bag.drag || e.pointerId !== bag.drag.pid) return;
      if (Math.abs(e.clientX - bag.drag.x) + Math.abs(e.clientY - bag.drag.y) > 12) {
        bag.drag.moved = true;
        showGhost(kind, e.clientX, e.clientY);
      }
    }
    function up(e) {
      if (!bag.drag || e.pointerId !== bag.drag.pid) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      var moved = bag.drag.moved;
      var foodIndex = bag.drag.index;
      bag.drag = null;
      clearGhost();
      if (!bag.session || bag.session.phase !== "play") return;
      if (!moved) {
        moveFood(foodIndex, bag.session.where[foodIndex] === "bowl" ? "tray" : "bowl");
        return;
      }
      var hit = document.elementFromPoint(e.clientX, e.clientY);
      var bowl = hit && hit.closest ? hit.closest("[data-bowl]") : null;
      var tray = hit && hit.closest ? hit.closest("[data-tray]") : null;
      if (bowl) moveFood(foodIndex, "bowl");
      else if (tray) moveFood(foodIndex, "tray");
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  function hear() {
    var s = bag.session;
    if (!s) return;
    var q = current();
    if (s.phase === "yum") sayLines([{ text: q.confirm, lang: "en" }]);
    else sayLines([{ text: q.say, lang: "en" }]);
  }

  function foodSvg(kind) {
    var art = {
      apple: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 14c2-6 8-8 12-6" fill="none" stroke="#166534" stroke-width="3" stroke-linecap="round"/><path d="M30 16c4-6 2-10-2-12 6 2 10 8 8 12" fill="#22c55e"/><circle cx="32" cy="38" r="18" fill="#ef4444"/><ellipse cx="26" cy="32" rx="4" ry="6" fill="#fecaca" opacity=".8"/></svg>',
      banana: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 40c8 16 28 16 38-2 2-6-6-6-8 0-6 12-20 12-24-2-2-8-10-8-6 4z" fill="#f6d56a" stroke="#e0a04a" stroke-width="3"/><path d="M18 38c6 8 16 8 22 0" fill="none" stroke="#f59e0b" stroke-width="2"/></svg>',
      cookie: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="18" fill="#d97706"/><circle cx="24" cy="30" r="3" fill="#7c2d12"/><circle cx="36" cy="28" r="2.5" fill="#7c2d12"/><circle cx="34" cy="40" r="3" fill="#7c2d12"/><circle cx="26" cy="40" r="2" fill="#7c2d12"/></svg>',
      carrot: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 18c10 8 14 20 8 36-8 4-16 2-20-8C14 32 20 22 32 18z" fill="#f97316"/><path d="M24 16c2-8 6-10 8-12M32 14c2-8 8-8 12-6M34 16c6-4 12-2 14 2" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/></svg>',
      strawberry: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 16c12 4 18 16 14 32-6 8-22 8-28 0C14 32 20 20 32 16z" fill="#e11d48"/><path d="M22 18c4-8 8-10 10-12 2 6 6 8 12 8-6 2-8 6-10 8-2-4-6-6-12-4z" fill="#22c55e"/><circle cx="28" cy="32" r="1.4" fill="#fff"/><circle cx="36" cy="36" r="1.4" fill="#fff"/><circle cx="30" cy="42" r="1.4" fill="#fff"/></svg>',
      cupcake: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 36c0-10 8-16 14-16s14 6 14 16z" fill="#f9a8d4"/><path d="M20 36h24l-4 16H24z" fill="#f6d56a"/><rect x="22" y="48" width="20" height="6" rx="2" fill="#e0a04a"/><circle cx="32" cy="22" r="4" fill="#fff"/></svg>',
      cheese: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 46 32 16l22 30z" fill="#f6d56a" stroke="#e0a04a" stroke-width="3" stroke-linejoin="round"/><circle cx="28" cy="36" r="3" fill="#fde68a"/><circle cx="38" cy="40" r="2.4" fill="#fde68a"/></svg>',
      watermelon: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 36c0 12 9 18 20 18s20-6 20-18z" fill="#22c55e"/><path d="M16 36c0 8 7 14 16 14s16-6 16-14z" fill="#fb7185"/><path d="M14 36h36" stroke="#166534" stroke-width="4"/><circle cx="26" cy="42" r="1.5" fill="#111"/><circle cx="34" cy="44" r="1.5" fill="#111"/><circle cx="40" cy="40" r="1.5" fill="#111"/></svg>',
      orange: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="36" r="16" fill="#fb923c"/><path d="M32 20c2-6 6-8 8-8" fill="none" stroke="#166534" stroke-width="3" stroke-linecap="round"/><path d="M32 22v28M18 36h28" stroke="#f97316" stroke-width="2" opacity=".7"/></svg>',
      bone: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M16 28a8 8 0 1 1 8-10l8 8 8-8a8 8 0 1 1 8 10l-8 8 8 8a8 8 0 1 1-8 10l-8-8-8 8a8 8 0 1 1-8-10l8-8z" fill="#f8fafc" stroke="#94a3b8" stroke-width="3" stroke-linejoin="round"/></svg>'
    };
    return art[kind] || art.apple;
  }

  function pomSvg() {
    return '<svg viewBox="0 0 220 160" aria-hidden="true">' +
      '<g class="pom-hearts"><path class="pom-heart" d="M40 28c-3-5-11-3-11 3 0 5 11 11 11 11s11-6 11-11c0-6-8-8-11-3z"/><path class="pom-heart" d="M78 18c-2.4-4-8-2-8 3 0 4 8 8 8 8s8-4 8-8c0-5-5.6-7-8-3z"/></g>' +
      '<g class="pom-body">' +
      '<path class="pom-tail" d="M168 96q36-8 28-42" fill="none" stroke="#e0a04a" stroke-width="12" stroke-linecap="round"/>' +
      '<ellipse cx="118" cy="108" rx="52" ry="30" fill="#f0b429"/>' +
      '<ellipse cx="124" cy="116" rx="22" ry="14" fill="#ffe3b0"/>' +
      '<rect x="86" y="122" width="16" height="22" rx="8" fill="#e09a2e"/>' +
      '<rect x="132" y="122" width="16" height="22" rx="8" fill="#e09a2e"/>' +
      '<circle cx="62" cy="86" r="34" fill="#f2c14e"/>' +
      '<g class="pom-ear"><ellipse cx="36" cy="78" rx="14" ry="22" fill="#d8922c" transform="rotate(-18 36 78)"/></g>' +
      '<g class="pom-ear pom-ear-r"><ellipse cx="84" cy="64" rx="12" ry="18" fill="#d8922c" transform="rotate(16 84 64)"/></g>' +
      '<ellipse cx="46" cy="98" rx="16" ry="11" fill="#ffe7b8"/>' +
      '<ellipse cx="36" cy="96" rx="5" ry="3.4" fill="#3a2a22"/>' +
      '<circle cx="54" cy="78" r="4" fill="#2b2118"/>' +
      '<circle cx="72" cy="76" r="4" fill="#2b2118"/>' +
      '<circle cx="55.4" cy="76.6" r="1.3" fill="#fff"/>' +
      '<circle cx="73.4" cy="74.6" r="1.3" fill="#fff"/>' +
      '<path class="pom-mouth" d="M44 104q8 10 14 0" fill="#ff8fa3"/>' +
      "</g></svg>";
  }

  function foodButton(index, where) {
    var s = bag.session;
    var q = current();
    var cls = "pom-food" + (s.wiggle === "food" + index ? " is-wiggle" : "") + (where === "bowl" ? " is-in" : "");
    var node = el("button", {
      class: cls,
      "data-food": String(index),
      "data-where": where,
      "data-kind": q.food,
      "aria-label": q.single,
      onPointerdown: function (ev) { startDrag(ev, index); }
    });
    node.innerHTML = foodSvg(q.food);
    return node;
  }

  function topbar(title, sub) {
    return el("header", { class: "topbar" }, [
      el("button", {
        class: "icon-btn",
        text: "←",
        "aria-label": "Quay lại",
        onClick: function () { bag.leave("#/c/gin/english/listen"); }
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
    var q = current();
    var got = bowlCount();
    var root = el("section", {
      class: "play stage pom-play" + (s.phase === "yum" ? " is-yum" : ""),
      "data-activity": "cho-pom",
      "data-phase": s.phase,
      "data-q": String(s.index + 1),
      "data-need": String(q.n),
      "data-got": String(got),
      "data-food": q.food
    });
    root.appendChild(topbar("Cho Pom ăn", "Câu " + (s.index + 1) + " / " + s.total));
    root.appendChild(el("p", { class: "prompt pom-ask", text: q.say }));
    var stage = el("div", { class: "pom-stage" });
    var dog = el("div", { class: "pom-dog", "aria-hidden": "true" });
    dog.innerHTML = pomSvg();
    stage.appendChild(dog);
    var bowl = el("div", {
      class: "pom-bowl" + (s.wiggle === "bowl" ? " is-wiggle" : "") + (s.phase === "yum" ? " is-eat" : ""),
      "data-bowl": "1",
      "aria-label": "Pom's bowl, " + got
    });
    bowl.appendChild(el("span", { class: "pom-bowl-rim" }));
    var inside = el("span", { class: "pom-bowl-foods" });
    var i;
    for (i = 0; i < 5; i++) {
      if (s.where[i] === "bowl") inside.appendChild(foodButton(i, "bowl"));
    }
    bowl.appendChild(inside);
    bowl.appendChild(el("b", { class: "pom-got", text: String(got) }));
    stage.appendChild(bowl);
    root.appendChild(stage);
    var meter = el("div", { class: "pom-meter", "aria-hidden": "true" });
    for (i = 1; i <= 5; i++) {
      meter.appendChild(el("i", { class: i <= got ? "is-on" : "", text: String(i) }));
    }
    root.appendChild(meter);
    if (s.banner) root.appendChild(el("p", { class: "pom-banner", role: "status", text: s.banner }));
    if (s.phase === "play") {
      var tray = el("div", { class: "pom-tray", "data-tray": "1" });
      for (i = 0; i < 5; i++) {
        if (s.where[i] === "tray") tray.appendChild(foodButton(i, "tray"));
      }
      root.appendChild(tray);
      root.appendChild(el("button", {
        class: "btn btn-primary pom-yum",
        "data-yum": "1",
        text: "Yum!",
        onClick: function () {
          if (!bag.session || bag.session.phase !== "play") return;
          if (bowlCount() === current().n) succeed();
          else if (bowlCount() > current().n) tooMany();
          else tooSoon();
        }
      }));
    }
    return root;
  }

  function doneView() {
    var s = bag.session;
    var award = s.award || roundStars(s.firsts, s.total);
    var root = el("section", { class: "play pom-done", "data-activity": "cho-pom", "data-phase": "done" });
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
          begin(true);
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
    var done = played(child, "cho-pom");
    return el("button", {
      class: "week-card pom-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/cho-pom/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "🐶" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Cho Pom ăn" }),
      el("p", { text: "10 câu · Give Pom apples" })
    ]);
  }

  function lesson(child) {
    if (child !== "gin") return null;
    var done = played(child, "cho-pom");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/cho-pom/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "🐶" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Cho Pom ăn" }),
        el("small", { text: "Give Pom three apples" })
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
        el("div", { class: "top-title" }, [el("strong", { text: "Cho Pom ăn" })])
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
    var countsAll = {};
    for (var seed = 0; seed < FOODS.length; seed++) {
      var round = buildRound(seed);
      if (round.length !== 10) problems.push("len " + seed);
      var foods = {};
      var counts = {};
      round.forEach(function (q) {
        if (!(q.n >= 1 && q.n <= 5)) problems.push("n " + q.n);
        if (banned.test(q.say) || banned.test(q.confirm)) problems.push("ban " + q.say);
        if (q.say.indexOf("Give Pom ") !== 0) problems.push("say " + q.say);
        if (q.say.indexOf("Pom") < 0) problems.push("pom");
        foods[q.food] = (foods[q.food] || 0) + 1;
        counts[q.n] = (counts[q.n] || 0) + 1;
        countsAll[q.n] = true;
        var food = null;
        FOODS.forEach(function (item) { if (item.id === q.food) food = item; });
        if (!food) problems.push("food " + q.food);
        else if (q.say !== promptFor(food, q.n)) problems.push("prompt " + q.say);
      });
      FOODS.forEach(function (food) {
        if (foods[food.id] !== 1) problems.push("once " + food.id + " " + seed);
      });
      if (round[0].n < 1) problems.push("first");
    }
    [1, 2, 3, 4, 5].forEach(function (n) {
      if (!countsAll[n]) problems.push("missing " + n);
    });
    var sample = buildRound(0);
    if (sample[0].say !== "Give Pom three apples!") problems.push("ex1");
    if (sample[1].say !== "Give Pom two bananas!") problems.push("ex2");
    if (sample[2].say !== "Give Pom four cookies!") problems.push("ex3");
    if (sample[3].say !== "Give Pom one carrot!") problems.push("ex4");
    if (sample[4].say !== "Give Pom five strawberries!") problems.push("ex5");
    return problems;
  }

  function lines() {
    var out = [TOO_MANY, TRY_AGAIN].concat(CHEERS);
    COUNT_WORDS.forEach(function (word) { out.push(word); });
    FOODS.forEach(function (food) {
      for (var n = 1; n <= 5; n++) {
        out.push(promptFor(food, n));
        out.push(confirmFor(food, n));
      }
    });
    var seen = {};
    return out.filter(function (line) {
      if (!line || seen[line]) return false;
      seen[line] = true;
      return true;
    });
  }

  function notes() {
    var out = [EASY_NOTE, EASY_MISS];
    var n;
    for (n = 0; n <= 10; n++) out.push("Đúng lần đầu " + n + " trên 10 câu.");
    return out;
  }

  HV.choPom = {
    id: "cho-pom",
    subject: "english",
    category: "listen",
    card: card,
    lesson: lesson,
    view: view,
    audit: audit,
    lines: lines,
    notes: notes,
    build: buildRound
  };
})(globalThis.HV = globalThis.HV || {});
