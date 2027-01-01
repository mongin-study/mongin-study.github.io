(function (HV) {
  "use strict";

  /* Pom du hành vũ trụ (Gin).
     10 rounds: Gin hears English prompts (en-US-AnaNeural) like "Fly to the Moon!"
     and later position prompts like "Find the star under the Moon!".
     Reuses planet stickers from assets/stickers/vu-tru-*.svg.
     Gin drags Astronaut Pom or taps the target. Ting + Pom waves on correct;
     gentle wiggle only on wrong. No arithmetic. Stars on finish screen only
     (respects easy-star cap; never writes sổ sao). */

  var U = HV.util;
  var el = U.el;

  var EASY_NOTE = "Bài dễ chỉ được 1 sao khi đúng hết cả bài.";
  var EASY_MISS = "Bài dễ cần đúng hết mới có 1 sao.";
  var POM_IMG = "assets/stickers/vu-tru-pom-phi-hanh-gia.svg";

  var CHEERS_EN = [
    "Bingo, little astronaut!",
    "Hurrah, space hero!",
    "Awesome flying!"
  ];
  var FINISH_EN = [
    "Hurrah, space hero!",
    "Bingo, little astronaut!"
  ];

  var BODIES = {
    moon: { label: "Moon", src: "assets/stickers/vu-tru-mat-trang.svg" },
    sun: { label: "Sun", src: "assets/stickers/vu-tru-mat-troi.svg" },
    earth: { label: "Earth", src: "assets/stickers/vu-tru-trai-dat.svg" },
    mars: { label: "Mars", src: "assets/stickers/vu-tru-sao-hoa.svg" },
    saturn: { label: "Saturn", src: "assets/stickers/vu-tru-sao-tho.svg" },
    jupiter: { label: "Jupiter", src: "assets/stickers/vu-tru-sao-moc.svg" },
    neptune: { label: "Neptune", src: "assets/stickers/vu-tru-sao-hai-vuong.svg" },
    rocket: { label: "Rocket", src: "assets/stickers/vu-tru-ten-lua-bong-tuyet.svg" },
    star: { label: "Star", src: "assets/stickers/vu-tru-sao-bang.svg" },
    comet: { label: "Comet", src: "assets/stickers/vu-tru-sao-choi.svg" }
  };

  /* 10 rounds: 1-3 (2 choices), 4-6 (3 choices), 7 (4 choices), 8-10 (position scenes) */
  var ROUNDS = [
    { kind: "body", prompt: "Fly to the Moon!", answer: "moon", choices: ["moon", "sun"] },
    { kind: "body", prompt: "Fly to the Sun!", answer: "sun", choices: ["earth", "sun"] },
    { kind: "body", prompt: "Fly to Earth!", answer: "earth", choices: ["earth", "mars"] },
    { kind: "body", prompt: "Fly to Mars!", answer: "mars", choices: ["moon", "mars", "saturn"] },
    { kind: "body", prompt: "Fly to Saturn!", answer: "saturn", choices: ["sun", "earth", "saturn"] },
    { kind: "body", prompt: "Fly to Jupiter!", answer: "jupiter", choices: ["jupiter", "mars", "neptune"] },
    { kind: "body", prompt: "Fly to the rocket!", answer: "rocket", choices: ["moon", "rocket", "saturn", "earth"] },
    {
      kind: "pos",
      prompt: "Find the star under the Moon!",
      answer: "star-under-moon",
      scenes: [
        { id: "star-under-moon", main: "moon", item: "star", pos: "under", tag: "UNDER" },
        { id: "star-on-moon", main: "moon", item: "star", pos: "on", tag: "ON" },
        { id: "star-next-sun", main: "sun", item: "star", pos: "next", tag: "NEXT TO" }
      ]
    },
    {
      kind: "pos",
      prompt: "Find the rocket on the planet!",
      answer: "rocket-on-earth",
      scenes: [
        { id: "rocket-under-earth", main: "earth", item: "rocket", pos: "under", tag: "UNDER" },
        { id: "rocket-on-earth", main: "earth", item: "rocket", pos: "on", tag: "ON" },
        { id: "rocket-next-saturn", main: "saturn", item: "rocket", pos: "next", tag: "NEXT TO" }
      ]
    },
    {
      kind: "pos",
      prompt: "Find the star next to the Sun!",
      answer: "star-next-sun-2",
      scenes: [
        { id: "star-under-mars", main: "mars", item: "star", pos: "under", tag: "UNDER" },
        { id: "star-on-moon-2", main: "moon", item: "star", pos: "on", tag: "ON" },
        { id: "star-next-sun-2", main: "sun", item: "star", pos: "next", tag: "NEXT TO" }
      ]
    }
  ];

  var bag = {
    session: null,
    epoch: 0,
    timers: [],
    leave: function (hash) {
      clearTimers();
      if (HV.speech && HV.speech.cancel) HV.speech.cancel();
      bag.epoch += 1;
      bag.session = null;
      location.hash = hash || "#/c/gin";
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

  function sayEn(text, done) {
    if (!text || !HV.speech || !HV.speech.speak) {
      if (done) done();
      return;
    }
    var ep = bag.epoch;
    Promise.resolve(HV.speech.speak(text, { lang: "en", keepSound: true })).then(function () {
      if (bag.epoch !== ep) return;
      if (done) done();
    }, function () {
      if (bag.epoch !== ep) return;
      if (done) done();
    });
  }

  function roundStars(firsts, total) {
    if (firsts >= total) return { stars: 1, note: EASY_NOTE };
    return { stars: 0, note: EASY_MISS };
  }

  function begin() {
    clearTimers();
    if (HV.speech && HV.speech.cancel) HV.speech.cancel();
    bag.epoch += 1;
    bag.session = {
      child: "gin",
      rounds: ROUNDS.map(function (r) { return { data: r, mistakes: 0, solved: false }; }),
      index: 0,
      total: ROUNDS.length,
      firsts: 0,
      wiggleId: "",
      landedId: "",
      phase: "play",
      speaking: false,
      prompted: -1,
      praiseLine: "",
      praiseSaid: false,
      award: null
    };
  }

  function pickTarget(choiceId) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = s.rounds[s.index];
    if (!round || round.solved) return;

    if (choiceId === round.data.answer) {
      round.solved = true;
      s.wiggleId = "";
      s.landedId = choiceId;
      if (round.mistakes === 0) s.firsts += 1;
      if (HV.audio && HV.audio.ting) HV.audio.ting();

      var shouldPraise = (s.index === 1 || s.index === 4 || s.index === 8);
      if (shouldPraise) {
        var cheer = CHEERS_EN[Math.floor(s.index / 3) % CHEERS_EN.length];
        s.speaking = true;
        renderIf();
        later(function () {
          sayEn(cheer, function () {
            if (bag.session === s) { s.speaking = false; renderIf(); }
          });
        }, 320);
      } else {
        renderIf();
      }
      return;
    }

    /* Wrong choice: gentle wiggle ONLY */
    round.mistakes += 1;
    s.wiggleId = choiceId;
    renderIf();
    later(function () {
      if (bag.session === s) { s.wiggleId = ""; renderIf(); }
    }, 420);
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    if (HV.speech && HV.speech.cancel) HV.speech.cancel();
    if (s.index >= s.total - 1) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = FINISH_EN[Math.floor(Math.random() * FINISH_EN.length)];
      if (HV.fresh && HV.fresh.mark) HV.fresh.mark("gin", "du-hanh");
      renderIf();
      return;
    }
    s.index += 1;
    s.wiggleId = "";
    s.landedId = "";
    s.speaking = false;
    renderIf();
  }

  function card(child) {
    if (child !== "gin") return null;
    return el("button", {
      class: "play-card is-duhanh",
      "data-go": "#/du-hanh/gin"
    }, [
      el("span", { class: "play-ico", text: "🚀" }),
      el("span", { class: "play-name", text: "Pom du hành vũ trụ" }),
      el("span", { class: "play-sub", text: "Nghe tiếng Anh đưa Pom bay đến hành tinh · 10 vòng" })
    ]);
  }

  function lesson(child) {
    if (child !== "gin") return null;
    var played = HV.fresh && HV.fresh.done ? HV.fresh.done("gin", "du-hanh") : false;
    return el("button", {
      class: "ex-card" + (played ? " is-played" : " is-new"),
      "data-go": "#/du-hanh/gin",
      "data-state": played ? "played" : "new"
    }, [
      el("span", { class: "ex-ico", text: "🚀" }),
      el("div", { class: "ex-body" }, [
        el("div", { class: "ex-title", text: "Pom du hành vũ trụ" }),
        el("div", { class: "ex-sub", text: "Fly to the Moon, Mars, Saturn & on / under · 10 vòng" })
      ])
    ]);
  }

  function view(child) {
    if (child !== "gin") {
      location.hash = "#/c/" + (child || "gin");
      return el("div");
    }
    if (!bag.session) begin();
    var s = bag.session;
    var root = el("section", { class: "screen duhanh-screen" });

    root.appendChild(el("div", { class: "topbar" }, [
      el("button", {
        class: "btn btn-ghost",
        text: "← Về",
        onclick: function () { bag.leave("#/c/gin"); }
      }),
      el("span", { class: "top-title", text: "Pom du hành vũ trụ" }),
      el("span", { class: "top-pill", text: s.phase === "done" ? "Done!" : (s.index + 1) + "/" + s.total })
    ]));

    if (s.phase === "done") {
      if (!s.praiseSaid) {
        s.praiseSaid = true;
        later(function () {
          if (HV.audio && HV.audio.fanfare) HV.audio.fanfare();
          later(function () { sayEn(s.praiseLine); }, 420);
        }, 120);
      }
      var award = s.award || { stars: 0, note: "" };
      root.appendChild(el("div", { class: "done-card" }, [
        el("div", { class: "done-emoji", text: "🚀🐶🪐" }),
        el("h2", { text: s.praiseLine }),
        el("p", { class: "done-score", text: "Đúng ngay lần đầu: " + s.firsts + "/" + s.total }),
        el("div", { class: "done-stars", text: award.stars > 0 ? "⭐ (+1 sao)" : "Chơi lại để nhận sao nhé!" }),
        el("p", { class: "done-note", text: award.note }),
        el("div", { class: "done-actions" }, [
          el("button", { class: "btn btn-primary", text: "Chơi lại", onclick: function () { begin(); renderIf(); } }),
          el("button", { class: "btn btn-ghost", text: "Về trang Gin", onclick: function () { bag.leave("#/c/gin"); } })
        ])
      ]));
      return root;
    }

    var round = s.rounds[s.index];
    if (s.prompted !== s.index) {
      s.prompted = s.index;
      later(function () { sayEn(round.data.prompt); }, 200);
    }

    /* Space stage with Pom astronaut & prompt speaker */
    var banner = el("div", { class: "dh-banner" }, [
      el("button", {
        class: "dh-speak",
        onclick: function () { sayEn(round.data.prompt); }
      }, [
        el("span", { class: "dh-spk-ico", text: "🔊" }),
        el("span", { class: "dh-spk-txt", text: round.data.prompt })
      ])
    ]);
    root.appendChild(banner);

    var stage = el("div", { class: "dh-stage" });

    /* Draggable Pom astronaut dock */
    var pomDock = el("div", { class: "dh-pom-dock" + (round.solved ? " is-landed" : "") });
    var pomImg = el("img", {
      class: "dh-pom-img" + (round.solved ? " is-wave" : ""),
      src: POM_IMG,
      alt: "Pom phi hành gia",
      draggable: "true"
    });
    pomImg.addEventListener("dragstart", function (ev) {
      try { ev.dataTransfer.setData("text/plain", "pom"); } catch (e) {}
    });
    pomDock.appendChild(pomImg);
    pomDock.appendChild(el("span", { class: "dh-pom-cap", text: round.solved ? "Pom vẫy tay chào nè!" : "Kéo Pom hoặc chạm hành tinh!" }));
    stage.appendChild(pomDock);

    /* Choices grid */
    var count = round.data.kind === "body" ? round.data.choices.length : round.data.scenes.length;
    var grid = el("div", { class: "dh-grid is-c" + count });

    if (round.data.kind === "body") {
      round.data.choices.forEach(function (cid) {
        var b = BODIES[cid];
        var isRight = round.solved && s.landedId === cid;
        var cls = "dh-target" +
          (s.wiggleId === cid ? " is-wiggle" : "") +
          (isRight ? " is-right" : "");
        var btn = el("button", {
          class: cls,
          "data-choice": cid,
          onclick: function () { pickTarget(cid); }
        }, [
          el("img", { class: "dh-planet-img", src: b.src, alt: b.label }),
          isRight ? el("img", { class: "dh-pom-mini is-wave", src: POM_IMG, alt: "Pom" }) : null,
          el("span", { class: "dh-label", text: b.label })
        ]);
        btn.addEventListener("dragover", function (ev) { ev.preventDefault(); });
        btn.addEventListener("drop", function (ev) { ev.preventDefault(); pickTarget(cid); });
        grid.appendChild(btn);
      });
    } else {
      round.data.scenes.forEach(function (sc) {
        var mainB = BODIES[sc.main];
        var itemB = BODIES[sc.item];
        var isRight = round.solved && s.landedId === sc.id;
        var cls = "dh-target is-scene" +
          (s.wiggleId === sc.id ? " is-wiggle" : "") +
          (isRight ? " is-right" : "");
        var sceneBox = el("div", { class: "dh-scene is-pos-" + sc.pos }, [
          el("img", { class: "dh-scene-main", src: mainB.src, alt: mainB.label }),
          el("img", { class: "dh-scene-item", src: itemB.src, alt: itemB.label })
        ]);
        var btn = el("button", {
          class: cls,
          "data-choice": sc.id,
          onclick: function () { pickTarget(sc.id); }
        }, [
          sceneBox,
          isRight ? el("img", { class: "dh-pom-mini is-wave", src: POM_IMG, alt: "Pom" }) : null
        ]);
        btn.addEventListener("dragover", function (ev) { ev.preventDefault(); });
        btn.addEventListener("drop", function (ev) { ev.preventDefault(); pickTarget(sc.id); });
        grid.appendChild(btn);
      });
    }

    stage.appendChild(grid);
    root.appendChild(stage);

    if (round.solved) {
      root.appendChild(el("div", { class: "dh-next-bar" }, [
        el("button", {
          class: "btn btn-primary",
          text: s.index < s.total - 1 ? "Next planet →" : "Finish ⭐",
          onclick: advance
        })
      ]));
    }

    return root;
  }

  HV.duHanh = {
    id: "du-hanh",
    card: card,
    lesson: lesson,
    view: view
  };
})(globalThis.HV = globalThis.HV || {});
