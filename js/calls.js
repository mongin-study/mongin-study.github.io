(function (HV) {
  "use strict";

  /* Con gì kêu thế? Gin hears an animal and taps its picture.
     The puppy is Pom. Stars stay on the finish screen.
     This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var ANIMALS = [
    { id: "cow", name: "Cow", sound: "Moo!", emoji: "🐄" },
    { id: "duck", name: "Duck", sound: "Quack quack!", emoji: "🦆" },
    { id: "dog", name: "Dog", sound: "Woof woof!", emoji: "🐶", pom: true },
    { id: "cat", name: "Cat", sound: "Meow!", emoji: "🐱" },
    { id: "sheep", name: "Sheep", sound: "Baa baa!", emoji: "🐑" },
    { id: "pig", name: "Pig", sound: "Oink oink!", emoji: "🐷" },
    { id: "frog", name: "Frog", sound: "Ribbit!", emoji: "🐸" },
    { id: "lion", name: "Lion", sound: "Roar!", emoji: "🦁" },
    { id: "bird", name: "Bird", sound: "Tweet tweet!", emoji: "🐦" },
    { id: "horse", name: "Horse", sound: "Neigh!", emoji: "🐴" },
    { id: "chicken", name: "Chicken", sound: "Cluck cluck!", emoji: "🐔" },
    { id: "bee", name: "Bee", sound: "Buzz buzz!", emoji: "🐝" }
  ];

  var INTRO = "Nghe tiếng kêu rồi chạm con vật.";

  function roundStars(first, total) {
    var easy = total && first >= total ? 1 : 0;
    return {
      stars: easy,
      note: easy ? "Bài dễ chỉ được 1 sao khi đúng hết cả bài." : "Bài dễ cần đúng hết mới có 1 sao."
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
    return HV.engine.praise("gin", "en") || "";
  }

  function rotate(list, n) {
    var i = ((n % list.length) + list.length) % list.length;
    return list.slice(i).concat(list.slice(0, i));
  }

  function buildRound(seed) {
    var n = Math.abs(Number(seed) || 0);
    var order = rotate(ANIMALS, n);
    var dogAt = 0;
    order.forEach(function (animal, index) { if (animal.id === "dog") dogAt = index; });
    if (dogAt >= 10) {
      var dog = order.splice(dogAt, 1)[0];
      order.unshift(dog);
    }
    return order.slice(0, 10).map(function (animal, index) {
      var pool = rotate(ANIMALS.filter(function (other) { return other.id !== animal.id; }), n + index);
      var choices = rotate([animal, pool[0], pool[1]], n + index * 3);
      return { animal: animal, choices: choices };
    });
  }

  var bag = {
    name: "con-keu",
    epoch: 0,
    session: null,
    cursor: null,
    on: function () { return (location.hash || "").indexOf("#/con-keu/") === 0; },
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

  function speakAsk() {
    var s = bag.session;
    var sound = current().animal.sound;
    if (!s.intro) {
      s.intro = true;
      sayLines([
        { text: INTRO, lang: "vi" },
        { text: sound, lang: "en" }
      ]);
      return;
    }
    say(sound, "en");
  }

  function begin(advance) {
    if (bag.cursor == null) bag.cursor = dayNumber() % ANIMALS.length;
    else if (advance) bag.cursor = (bag.cursor + 1) % ANIMALS.length;
    var items = buildRound(bag.cursor);
    bag.epoch += 1;
    bag.session = {
      child: "gin",
      items: items,
      index: 0,
      firsts: 0,
      total: items.length,
      phase: "play",
      attempts: 0,
      intro: false,
      banner: "",
      wiggle: "",
      gen: 0,
      praiseLine: "",
      praiseSaid: false
    };
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    speakAsk();
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    s.gen += 1;
    s.index += 1;
    s.attempts = 0;
    s.banner = "";
    s.wiggle = "";
    s.phase = "play";
    s.busy = false;
    if (s.index >= s.items.length) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = s.award.stars && HV.engine && HV.engine.praise ? HV.engine.praise("gin", "en") : "";
      if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("gin", "con-keu");
      renderIf();
      return;
    }
    renderIf();
    speakAsk();
  }

  function later(gen, wait) {
    var e = bag.epoch;
    setTimeout(function () {
      if (e !== bag.epoch || !bag.session || bag.session.gen !== gen) return;
      advance();
    }, wait);
  }

  function pick(id) {
    var s = bag.session;
    if (!s || s.phase !== "play" || s.busy) return;
    var q = current();
    if (id === q.animal.id) {
      s.busy = true;
      if (s.attempts === 0) s.firsts += 1;
      s.phase = "reveal";
      s.wiggle = "";
      var praise = s.index < s.total - 1 ? voicePraise() : "";
      s.banner = praise || (q.animal.name + "!");
      renderIf();
      var lines = [];
      if (praise) lines.push({ text: praise, lang: "en" });
      lines.push({ text: q.animal.name + "!", lang: "en" });
      var gen = s.gen;
      afterSound(HV.audio && HV.audio.correct, function () {
        sayLines(lines).then(function () { later(gen, 1100); });
      });
      return;
    }
    s.attempts += 1;
    s.wiggle = id;
    if (s.attempts < 2) {
      s.banner = "Thử lại nhé";
      renderIf();
      afterSound(HV.audio && HV.audio.wrong, function () {
        if (!bag.session || bag.session.phase !== "play") return;
        sayLines([
          { text: "Thử lại nhé", lang: "vi" },
          { text: q.animal.sound, lang: "en" }
        ]);
      });
      return;
    }
    s.busy = true;
    s.phase = "reveal";
    s.banner = q.animal.name + "!";
    renderIf();
    var genMiss = s.gen;
    afterSound(HV.audio && HV.audio.wrong, function () {
      sayLines([{ text: q.animal.name + "!", lang: "en" }]).then(function () { later(genMiss, 1100); });
    });
  }

  function face(animal) {
    if (animal.pom && HV.art && HV.art.puppy) {
      var pup = HV.art.puppy();
      pup.classList.add("call-pom");
      return pup;
    }
    return el("span", { class: "call-emoji", text: animal.emoji, "aria-hidden": "true" });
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
        ? el("button", { class: "icon-btn speak-btn", text: "🗣️", "aria-label": "Nghe lại", onClick: onSpeak })
        : el("span", { class: "icon-spacer" })
    ]);
  }

  function playView() {
    var s = bag.session;
    var q = current();
    var reveal = s.phase === "reveal";
    var root = el("section", {
      class: "play stage call-play",
      "data-activity": "con-keu",
      "data-animal": q.animal.id,
      "data-phase": s.phase,
      "data-q": String(s.index + 1)
    });
    root.appendChild(topbar("Con gì kêu thế?", "Câu " + (s.index + 1) + "/" + s.total, function () {
      if (reveal) say(q.animal.name + "!", "en");
      else say(q.animal.sound, "en");
    }));
    root.appendChild(el("p", { class: "prompt call-ask", text: "Con gì kêu thế?" }));
    root.appendChild(el("button", {
      class: "call-sound",
      text: reveal ? (q.animal.name + "!") : q.animal.sound,
      "aria-label": reveal ? q.animal.name : "Nghe lại",
      onClick: function () {
        if (!bag.session) return;
        say(reveal ? (q.animal.name + "!") : q.animal.sound, "en");
      }
    }));
    if (s.banner) root.appendChild(el("p", { class: "tan-banner", role: "status", text: s.banner }));
    var row = el("div", { class: "call-choices" });
    q.choices.forEach(function (animal) {
      var cls = "choice call-choice";
      if (animal.pom) cls += " is-pom";
      if (reveal && animal.id === q.animal.id) cls += " is-correct";
      if (s.wiggle === animal.id && animal.id !== q.animal.id) cls += " is-wiggle";
      row.appendChild(el("button", {
        class: cls,
        "data-animal": animal.id,
        "data-correct": animal.id === q.animal.id ? "1" : "0",
        "aria-label": animal.pom ? "Pom" : animal.name,
        disabled: s.phase === "play" && !s.busy ? null : true,
        onClick: function () { pick(animal.id); }
      }, [face(animal)]));
    });
    root.appendChild(row);
    return root;
  }

  function doneView() {
    var s = bag.session;
    var award = s.award || roundStars(s.firsts, s.total);
    var root = el("section", { class: "play call-done", "data-activity": "con-keu", "data-phase": "done" });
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
    if (child !== "gin") return null;
    var done = played(child, "con-keu");
    return el("button", {
      class: "week-card call-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/con-keu/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "🐮" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Con gì kêu thế?" }),
      el("p", { text: "10 tiếng kêu · chạm con vật" })
    ]);
  }

  function lesson(child) {
    if (child !== "gin") return null;
    var done = played(child, "con-keu");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/con-keu/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "🐮" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Con gì kêu thế?" }),
        el("small", { text: "Moo, quack, woof · nói tên tiếng Anh" })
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
        el("div", { class: "top-title" }, [el("strong", { text: "Con gì kêu thế?" })])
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
    for (var seed = 0; seed < ANIMALS.length; seed++) {
      var round = buildRound(seed);
      if (round.length !== 10) problems.push("len " + seed);
      var ids = {};
      var sawDog = false;
      round.forEach(function (q) {
        if (ids[q.animal.id]) problems.push("dup " + q.animal.id);
        ids[q.animal.id] = true;
        if (q.animal.id === "dog") sawDog = true;
        if (!q.animal.sound || !q.animal.name) problems.push("line " + q.animal.id);
        if (q.choices.length !== 3) problems.push("choices " + q.animal.id);
        var correct = q.choices.filter(function (c) { return c.id === q.animal.id; });
        if (correct.length !== 1) problems.push("correct " + q.animal.id);
        var seen = {};
        q.choices.forEach(function (c) {
          if (seen[c.id]) problems.push("same " + c.id);
          seen[c.id] = true;
        });
      });
      if (!sawDog) problems.push("pom " + seed);
    }
    return problems;
  }

  function lines() {
    var out = ["Con gì kêu thế?", INTRO, "Thử lại nhé"];
    ANIMALS.forEach(function (animal) {
      out.push(animal.sound);
      out.push(animal.name + "!");
    });
    return out;
  }

  HV.calls = {
    card: card,
    lesson: lesson,
    view: view,
    audit: audit,
    lines: lines,
    animals: ANIMALS,
    build: buildRound
  };
})(globalThis.HV = globalThis.HV || {});
