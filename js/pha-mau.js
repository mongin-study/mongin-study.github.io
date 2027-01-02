(function (HV) {
  "use strict";

  /* Xưởng pha màu của siêu anh hùng (Gin).
     English color-mixing studio with en-US-AnaNeural voice.
     10 rounds per session:
       - Rounds 1-7: "Make ORANGE!", "Make GREEN!", "Make PURPLE!", "Make PINK!"
         Gin taps or drags 2 paint pots into the mixing bowl.
         First rounds offer only the 2 correct pots + 1 extra (3 big pots).
         Correct mix: bowl swirls into new color + ting + superhero's cape or
         Pom's scarf changes to that color + "Orange!" (occasional English praise before color).
         Wrong pair: bowl shows resulting color + gentle wiggle ONLY (no buzzer), then resets.
       - Rounds 8-10: "What color is it?" — shows two pots pouring in, Gin taps
         the right result from 2-3 big color choices.
     No arithmetic. Stars on finish screen only (easy-star cap; NEVER writes sổ sao). */

  var U = HV.util;
  var el = U.el;

  var COLORS = {
    red:    { id: "red",    label: "Red",    hex: "#ef4444", dark: "#b91c1c", light: "#fecaca" },
    yellow: { id: "yellow", label: "Yellow", hex: "#facc15", dark: "#a16207", light: "#fef9c3" },
    blue:   { id: "blue",   label: "Blue",   hex: "#3b82f6", dark: "#1d4ed8", light: "#dbeafe" },
    white:  { id: "white",  label: "White",  hex: "#f8fafc", dark: "#64748b", light: "#ffffff" },
    orange: { id: "orange", label: "Orange", hex: "#f97316", dark: "#c2410c", light: "#ffedd5" },
    green:  { id: "green",  label: "Green",  hex: "#22c55e", dark: "#15803d", light: "#dcfce7" },
    purple: { id: "purple", label: "Purple", hex: "#9333ea", dark: "#6b21a8", light: "#f3e8ff" },
    pink:   { id: "pink",   label: "Pink",   hex: "#f472b6", dark: "#be185d", light: "#fce7f3" },
    sky:    { id: "sky",    label: "Light blue",   hex: "#7dd3fc", dark: "#0369a1", light: "#e0f2fe" },
    cream:  { id: "cream",  label: "Light yellow", hex: "#fef08a", dark: "#a16207", light: "#fefce8" }
  };

  function mixPair(a, b) {
    if (!a || !b) return null;
    var pair = [a, b].sort().join("+");
    if (pair === "red+yellow") return "orange";
    if (pair === "blue+yellow") return "green";
    if (pair === "blue+red") return "purple";
    if (pair === "red+white") return "pink";
    if (pair === "blue+white") return "sky";
    if (pair === "white+yellow") return "cream";
    return a;
  }

  var PRAISES_EN = [
    "Bingo!",
    "Hurrah!",
    "Awesome!"
  ];

  var FINISH_EN = [
    "Hurrah, color hero!",
    "Bingo, super painter!"
  ];

  var EASY_NOTE = "Hoàn thành cả 10 vòng ngay lần đầu: +1 sao!";
  var EASY_MISS = "Làm tốt lắm! Chơi lại đúng hết cả 10 vòng để nhận 1 sao nhé!";

  var ROUNDS = [
    { id: "pm-1",  kind: "mix",  target: "orange", prompt: "Make ORANGE!",      sayResult: "Orange!", pots: ["red", "yellow", "blue"],   hero: "hero" },
    { id: "pm-2",  kind: "mix",  target: "green",  prompt: "Make GREEN!",       sayResult: "Green!",  pots: ["blue", "yellow", "red"],   hero: "pom"  },
    { id: "pm-3",  kind: "mix",  target: "purple", prompt: "Make PURPLE!",      sayResult: "Purple!", pots: ["red", "blue", "yellow"],   hero: "hero" },
    { id: "pm-4",  kind: "mix",  target: "orange", prompt: "Make ORANGE!",      sayResult: "Orange!", pots: ["yellow", "blue", "red"],   hero: "pom"  },
    { id: "pm-5",  kind: "mix",  target: "green",  prompt: "Make GREEN!",       sayResult: "Green!",  pots: ["red", "yellow", "blue"],   hero: "hero" },
    { id: "pm-6",  kind: "mix",  target: "pink",   prompt: "Make PINK!",        sayResult: "Pink!",   pots: ["white", "red", "blue"],    hero: "pom"  },
    { id: "pm-7",  kind: "mix",  target: "purple", prompt: "Make PURPLE!",      sayResult: "Purple!", pots: ["blue", "yellow", "red"],   hero: "hero" },
    { id: "pm-8",  kind: "quiz", target: "orange", prompt: "What color is it?", sayResult: "Orange!", inputs: ["red", "yellow"], choices: ["orange", "green"],           hero: "pom"  },
    { id: "pm-9",  kind: "quiz", target: "green",  prompt: "What color is it?", sayResult: "Green!",  inputs: ["blue", "yellow"], choices: ["purple", "green", "orange"], hero: "hero" },
    { id: "pm-10", kind: "quiz", target: "purple", prompt: "What color is it?", sayResult: "Purple!", inputs: ["red", "blue"],    choices: ["pink", "purple", "orange"],  hero: "pom"  }
  ];

  /* Cute original superhero SVG whose cape changes to capeHex! */
  function drawHeroSVG(capeHex, excited) {
    var cape = capeHex || "#94a3b8";
    return '<svg class="pm-char-svg' + (excited ? ' is-excited' : '') + '" viewBox="0 0 130 130" aria-hidden="true">' +
      /* Flowing cape */
      '<path class="pm-cape" d="M36 62 Q10 88 18 118 Q65 108 112 118 Q120 88 94 62 Z" fill="' + cape + '" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>' +
      /* Body suit */
      '<rect x="44" y="64" width="42" height="44" rx="16" fill="#2563eb" stroke="#1e293b" stroke-width="3"/>' +
      /* Star emblem */
      '<polygon points="65,73 68,81 76,81 70,86 72,94 65,89 58,94 60,86 54,81 62,81" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>' +
      /* Arms */
      '<path d="M44 74 Q28 66 24 54" fill="none" stroke="#2563eb" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M86 74 Q102 66 106 54" fill="none" stroke="#2563eb" stroke-width="10" stroke-linecap="round"/>' +
      /* Head */
      '<circle cx="65" cy="40" r="24" fill="#fde68a" stroke="#1e293b" stroke-width="3"/>' +
      /* Hair tuft */
      '<path d="M43 32 Q50 12 68 15 Q82 16 87 32 Q76 24 65 24 Q54 24 43 32 Z" fill="#1e293b"/>' +
      /* Superhero mask matching cape */
      '<path d="M42 36 Q65 30 88 36 L86 46 Q74 48 65 44 Q56 48 44 46 Z" fill="' + cape + '" stroke="#1e293b" stroke-width="2.2"/>' +
      '<circle cx="55" cy="41" r="3.2" fill="#ffffff"/><circle cx="75" cy="41" r="3.2" fill="#ffffff"/>' +
      '<circle cx="55" cy="41" r="1.7" fill="#0f172a"/><circle cx="75" cy="41" r="1.7" fill="#0f172a"/>' +
      '<path d="M57 52 Q65 59 73 52" fill="none" stroke="#b91c1c" stroke-width="2.6" stroke-linecap="round"/>' +
      (excited ? '<text x="98" y="26" font-size="20">✨</text>' : '') +
    '</svg>';
  }

  /* Cute original Pom the golden puppy SVG whose scarf changes to scarfHex! */
  function drawPomSVG(scarfHex, excited) {
    var scarf = scarfHex || "#94a3b8";
    return '<svg class="pm-char-svg' + (excited ? ' is-excited' : '') + '" viewBox="0 0 130 130" aria-hidden="true">' +
      /* Tail */
      '<path d="M92 92 Q114 78 108 62" fill="none" stroke="#f59e0b" stroke-width="10" stroke-linecap="round"/>' +
      /* Body */
      '<ellipse cx="65" cy="94" rx="28" ry="22" fill="#fbbf24" stroke="#92400e" stroke-width="3"/>' +
      '<ellipse cx="65" cy="98" rx="16" ry="13" fill="#fef3c7"/>' +
      /* Floppy ears */
      '<ellipse cx="35" cy="46" rx="11" ry="20" transform="rotate(14 35 46)" fill="#d97706" stroke="#92400e" stroke-width="2.5"/>' +
      '<ellipse cx="95" cy="46" rx="11" ry="20" transform="rotate(-14 95 46)" fill="#d97706" stroke="#92400e" stroke-width="2.5"/>' +
      /* Head */
      '<circle cx="65" cy="46" r="26" fill="#fbbf24" stroke="#92400e" stroke-width="3"/>' +
      '<ellipse cx="65" cy="54" rx="13" ry="9" fill="#fef3c7"/>' +
      '<circle cx="55" cy="42" r="3.4" fill="#1e293b"/><circle cx="75" cy="42" r="3.4" fill="#1e293b"/>' +
      '<ellipse cx="65" cy="49" rx="4.5" ry="3.3" fill="#451a03"/>' +
      '<path d="M58 55 Q65 61 72 55" fill="none" stroke="#78350f" stroke-width="2.4" stroke-linecap="round"/>' +
      '<ellipse cx="65" cy="60" rx="3.4" ry="4" fill="#fb7185"/>' +
      /* Dynamic color scarf */
      '<path class="pm-scarf" d="M40 67 Q65 77 90 67 L88 79 Q65 89 42 79 Z" fill="' + scarf + '" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path class="pm-scarf" d="M72 76 L88 96 L76 102 L64 81 Z" fill="' + scarf + '" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>' +
      (excited ? '<text x="98" y="26" font-size="20">✨</text>' : '') +
    '</svg>';
  }

  function drawPotSVG(colorId) {
    var c = COLORS[colorId] || COLORS.red;
    return '<svg class="pm-pot-svg" viewBox="0 0 80 86" aria-hidden="true">' +
      /* Paint rim & drips */
      '<rect x="14" y="24" width="52" height="52" rx="12" fill="#e2e8f0" stroke="#334155" stroke-width="3"/>' +
      '<rect x="18" y="36" width="44" height="36" rx="8" fill="' + c.hex + '"/>' +
      '<path d="M12 24 Q12 16 20 16 L60 16 Q68 16 68 24 L68 32 Q62 32 60 39 Q58 46 54 39 Q52 32 45 32 Q42 48 36 48 Q30 48 28 32 L20 32 Q12 32 12 24 Z" fill="' + c.hex + '" stroke="' + c.dark + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<ellipse cx="40" cy="20" rx="22" ry="5.5" fill="' + c.light + '" opacity="0.85"/>' +
    '</svg>';
  }

  function drawBowlSVG(fillHex, secondHex, mixed, isQuiz) {
    var liquid = "";
    if (mixed && fillHex) {
      liquid = '<ellipse cx="90" cy="54" rx="58" ry="18" fill="' + fillHex + '" stroke="#1e293b" stroke-width="2.5"/>' +
        '<path d="M52 54 Q72 44 90 54 Q108 64 128 54" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.7"/>';
    } else if (fillHex && secondHex) {
      liquid = '<path d="M32 54 A58 18 0 0 1 90 36 L90 72 A58 18 0 0 1 32 54 Z" fill="' + fillHex + '"/>' +
        '<path d="M90 36 A58 18 0 0 1 148 54 A58 18 0 0 1 90 72 Z" fill="' + secondHex + '"/>' +
        '<ellipse cx="90" cy="54" rx="58" ry="18" fill="none" stroke="#1e293b" stroke-width="2.5"/>' +
        (isQuiz ? '<text x="90" y="61" text-anchor="middle" font-size="24" font-weight="900" fill="#0f172a">?</text>' : '');
    } else if (fillHex) {
      liquid = '<ellipse cx="90" cy="54" rx="58" ry="18" fill="' + fillHex + '" opacity="0.88" stroke="#1e293b" stroke-width="2.5"/>';
    } else {
      liquid = '<ellipse cx="90" cy="54" rx="58" ry="18" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>' +
        '<text x="90" y="59" text-anchor="middle" font-size="15" font-weight="800" fill="#64748b">+ 2 màu</text>';
    }

    return '<svg class="pm-bowl-svg' + (mixed ? ' is-mixed' : '') + '" viewBox="0 0 180 116" aria-hidden="true">' +
      /* Bowl back rim */
      '<ellipse cx="90" cy="52" rx="66" ry="22" fill="#cbd5e1" stroke="#334155" stroke-width="3"/>' +
      liquid +
      /* Bowl front body */
      '<path d="M24 52 C24 94 52 108 90 108 C128 108 156 94 156 52 C142 68 118 74 90 74 C62 74 38 68 24 52 Z" fill="#e2e8f0" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M46 84 Q90 96 134 84" fill="none" stroke="#94a3b8" stroke-width="3" stroke-linecap="round" opacity="0.6"/>' +
    '</svg>';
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
      rounds: ROUNDS.map(function (r) {
        return {
          data: r,
          picked: [],
          resultColor: "",
          mistakes: 0,
          solved: false,
          wiggleBowl: false
        };
      }),
      index: 0,
      total: ROUNDS.length,
      firsts: 0,
      wiggleId: "",
      phase: "play",
      speaking: false,
      prompted: -1,
      praiseLine: "",
      praiseSaid: false,
      award: null
    };
  }

  function celebrate(round) {
    var s = bag.session;
    if (!s) return;
    round.solved = true;
    round.wiggleBowl = false;
    round.resultColor = round.data.target;
    s.wiggleId = "";
    if (round.mistakes === 0) s.firsts += 1;
    if (HV.audio && HV.audio.ting) HV.audio.ting();

    /* Occasional English praise BEFORE saying the color name */
    var shouldPraise = (s.index === 1 || s.index === 4 || s.index === 8);
    s.speaking = true;
    renderIf();
    later(function () {
      if (shouldPraise) {
        var cheer = PRAISES_EN[Math.floor(s.index / 3) % PRAISES_EN.length];
        sayEn(cheer, function () {
          sayEn(round.data.sayResult, function () {
            if (bag.session === s) { s.speaking = false; renderIf(); }
          });
        });
      } else {
        sayEn(round.data.sayResult, function () {
          if (bag.session === s) { s.speaking = false; renderIf(); }
        });
      }
    }, 300);
  }

  function addPot(colorId) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = s.rounds[s.index];
    if (!round || round.solved || round.data.kind !== "mix" || round.wiggleBowl) return;
    if (round.picked.indexOf(colorId) >= 0) return;

    round.picked.push(colorId);
    if (round.picked.length < 2) {
      renderIf();
      return;
    }

    var mixed = mixPair(round.picked[0], round.picked[1]);
    round.resultColor = mixed;

    if (mixed === round.data.target) {
      celebrate(round);
      return;
    }

    /* Wrong pair: show resulting color + gentle wiggle ONLY (no buzzer), then reset */
    round.mistakes += 1;
    round.wiggleBowl = true;
    renderIf();
    later(function () {
      if (bag.session !== s || round.solved) return;
      round.picked = [];
      round.resultColor = "";
      round.wiggleBowl = false;
      renderIf();
    }, 1050);
  }

  function pickQuizColor(colorId) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = s.rounds[s.index];
    if (!round || round.solved || round.data.kind !== "quiz") return;

    if (colorId === round.data.target) {
      celebrate(round);
      return;
    }

    round.mistakes += 1;
    s.wiggleId = colorId;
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
      if (HV.fresh && HV.fresh.mark) HV.fresh.mark("gin", "pha-mau");
      renderIf();
      return;
    }
    s.index += 1;
    s.wiggleId = "";
    s.speaking = false;
    renderIf();
  }

  /* Attach pointer drag-and-drop onto a pot button so Gin can either TAP or DRAG into the bowl */
  function wirePotPointer(btn, colorId, bowlEl) {
    btn.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0 && ev.pointerType === "mouse") return;
      var startX = ev.clientX;
      var startY = ev.clientY;
      var dragged = false;
      var ghost = null;

      function onMove(e) {
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        if (!dragged && (dx * dx + dy * dy) > 144) {
          dragged = true;
          ghost = document.createElement("div");
          ghost.className = "pm-drag-ghost";
          ghost.innerHTML = drawPotSVG(colorId);
          document.body.appendChild(ghost);
        }
        if (ghost) {
          ghost.style.left = (e.clientX - 40) + "px";
          ghost.style.top = (e.clientY - 43) + "px";
        }
      }

      function onUp(e) {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
        if (dragged && bowlEl) {
          var rect = bowlEl.getBoundingClientRect();
          if (e.clientX >= rect.left - 30 && e.clientX <= rect.right + 30 &&
              e.clientY >= rect.top - 30 && e.clientY <= rect.bottom + 30) {
            addPot(colorId);
          }
          btn._pmJustDragged = true;
          setTimeout(function () { btn._pmJustDragged = false; }, 60);
        }
      }

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  }

  function card(child) {
    if (child !== "gin") return null;
    return el("button", {
      class: "play-card is-phamau",
      "data-go": "#/pha-mau/gin"
    }, [
      el("span", { class: "play-ico", text: "🎨" }),
      el("span", { class: "play-name", text: "Xưởng pha màu siêu anh hùng" }),
      el("span", { class: "play-sub", text: "Nghe tiếng Anh trộn màu cho áo choàng & khăn Pom · 10 vòng" }),
      el("span", { class: "pay-badge", text: "Mới" })
    ]);
  }

  function lesson(child) {
    if (child !== "gin") return null;
    var played = HV.fresh && HV.fresh.done ? HV.fresh.done("gin", "pha-mau") : false;
    return el("button", {
      class: "ex-card" + (played ? " is-played" : " is-new"),
      "data-go": "#/pha-mau/gin",
      "data-state": played ? "played" : "new"
    }, [
      el("span", { class: "ex-ico", text: "🎨" }),
      el("div", { class: "ex-body" }, [
        el("div", { class: "ex-title", text: "Xưởng pha màu siêu anh hùng" }),
        el("div", { class: "ex-sub", text: "Make ORANGE, GREEN, PURPLE, PINK & What color is it? · 10 vòng" })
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
    var root = el("section", { class: "screen phamau-screen" });

    root.appendChild(el("div", { class: "topbar" }, [
      el("button", {
        class: "icon-btn",
        "aria-label": "Quay lại",
        text: "←",
        onclick: function () { bag.leave("#/c/gin"); }
      }),
      el("div", { class: "top-title" }, [
        el("strong", { text: "Xưởng pha màu" }),
        el("span", { text: "Vòng " + Math.min(s.index + 1, s.total) + "/" + s.total })
      ]),
      el("button", {
        class: "icon-btn",
        "aria-label": "Nghe lại",
        text: "🔊",
        onclick: function () {
            var r = s.rounds[s.index];
            if (!r) return;
            sayEn(r.solved ? r.data.sayResult : r.data.prompt);
          }
      })
    ]));

    /* Finish screen — stars displayed ONLY here, NEVER written to sổ sao */
    if (s.phase === "done") {
      var award = s.award || { stars: 0, note: "" };
      root.appendChild(el("div", { class: "pm-done" }, [
        el("div", { class: "pm-done-ico", text: "🎨🦸‍♂️🐶✨" }),
        el("h2", { text: "Super Painter!" }),
        el("p", { class: "pm-done-sub", text: s.praiseLine }),
        el("div", { class: "pm-done-score", text: "Đúng ngay lần đầu: " + s.firsts + "/" + s.total + " vòng" }),
        el("div", { class: "pm-done-stars", text: award.stars > 0 ? ("⭐ +" + award.stars + " sao thưởng vòng này") : "⭐ 0 sao" }),
        el("p", { class: "pm-done-note", text: award.note }),
        el("div", { class: "pm-done-actions" }, [
          el("button", {
            class: "btn primary",
            text: "Chơi lại 🎨",
            onclick: function () { begin(); renderIf(); }
          }),
          el("button", {
            class: "btn ghost",
            text: "Về góc của Gin",
            onclick: function () { bag.leave("#/c/gin"); }
          })
        ])
      ]));

      if (!s.praiseSaid) {
        s.praiseSaid = true;
        later(function () {
          if (HV.audio && HV.audio.fanfare) HV.audio.fanfare();
          later(function () { sayEn(s.praiseLine); }, 420);
        }, 120);
      }
      return root;
    }

    var round = s.rounds[s.index];
    var q = round.data;
    var targetColor = COLORS[q.target];

    /* Auto-speak English prompt once per round */
    if (s.prompted !== s.index) {
      s.prompted = s.index;
      later(function () { sayEn(q.prompt); }, 240);
    }

    /* Progress bar */
    root.appendChild(el("div", { class: "pm-progress" }, [
      el("div", { class: "pm-progress-fill", style: "width:" + Math.round(((s.index + (round.solved ? 1 : 0)) / s.total) * 100) + "%" })
    ]));

    /* Prompt pill with target color swatch (only for mix rounds, not quiz rounds!) */
    var promptCard = el("button", {
      class: "pm-prompt-btn",
      onclick: function () { sayEn(round.solved ? q.sayResult : q.prompt); }
    }, [
      el("span", { class: "pm-speaker", text: "🔊" }),
      el("strong", { text: round.solved ? (targetColor.label + "!") : q.prompt }),
      (q.kind === "mix" || round.solved)
        ? el("span", { class: "pm-target-dot", style: "background:" + targetColor.hex })
        : el("span", { class: "pm-target-dot is-mystery", text: "?" })
    ]);
    root.appendChild(promptCard);

    /* Stage: Hero / Pom + Mixing Bowl */
    var stage = el("div", { class: "pm-stage" });

    var activeHex = round.solved ? targetColor.hex : "#94a3b8";
    var charBox = el("div", { class: "pm-char-box" });
    charBox.innerHTML = q.hero === "pom"
      ? drawPomSVG(activeHex, round.solved)
      : drawHeroSVG(activeHex, round.solved);
    stage.appendChild(charBox);

    var bowlWrap = el("div", {
      class: "pm-bowl-wrap" + (round.wiggleBowl ? " is-wiggle" : "") + (round.solved ? " is-solved" : "")
    });
    var fill1 = "";
    var fill2 = "";
    var mixed = false;
    if (q.kind === "mix") {
      if (round.resultColor) {
        fill1 = (COLORS[round.resultColor] || targetColor).hex;
        mixed = true;
      } else if (round.picked.length === 1) {
        fill1 = COLORS[round.picked[0]].hex;
      }
    } else {
      if (round.solved) {
        fill1 = targetColor.hex;
        mixed = true;
      } else {
        fill1 = COLORS[q.inputs[0]].hex;
        fill2 = COLORS[q.inputs[1]].hex;
      }
    }
    bowlWrap.innerHTML = drawBowlSVG(fill1, fill2, mixed, q.kind === "quiz" && !round.solved);

    /* Visual formula pills for quiz or picked colors */
    if (q.kind === "quiz") {
      var eq = el("div", { class: "pm-mix-eq" }, [
        el("span", { class: "pm-chip", style: "background:" + COLORS[q.inputs[0]].hex, title: COLORS[q.inputs[0]].label }),
        el("span", { class: "pm-plus", text: "+" }),
        el("span", { class: "pm-chip", style: "background:" + COLORS[q.inputs[1]].hex, title: COLORS[q.inputs[1]].label }),
        el("span", { class: "pm-plus", text: "=" }),
        el("span", {
          class: "pm-chip" + (round.solved ? "" : " is-q"),
          style: round.solved ? ("background:" + targetColor.hex) : "",
          text: round.solved ? "" : "?"
        })
      ]);
      bowlWrap.appendChild(eq);
    } else if (round.wiggleBowl && round.resultColor) {
      var wrongCol = COLORS[round.resultColor];
      bowlWrap.appendChild(el("div", {
        class: "pm-try-note",
        text: (wrongCol ? wrongCol.label : "") + " — thử cặp khác nhé!"
      }));
    }
    stage.appendChild(bowlWrap);
    root.appendChild(stage);

    /* Controls: Next button when solved, or big Paint Pots / Color Choices */
    if (round.solved) {
      root.appendChild(el("div", { class: "pm-next-wrap" }, [
        el("button", {
          class: "btn primary pm-next-btn",
          text: s.index < s.total - 1 ? "Tiếp theo →" : "Xem sao ★",
          onclick: advance
        })
      ]));
    } else if (q.kind === "mix") {
      var potRow = el("div", { class: "pm-pots" });
      q.pots.forEach(function (cid) {
        var c = COLORS[cid];
        var used = round.picked.indexOf(cid) >= 0;
        var btn = el("button", {
          class: "pm-pot-btn" + (used ? " is-used" : ""),
          "data-pm-pot": cid,
          "aria-label": c.label,
          onclick: function () {
              if (btn._pmJustDragged) return;
              addPot(cid);
            }
        });
        btn.innerHTML = drawPotSVG(cid) + '<span class="pm-pot-name">' + c.label + '</span>';
        wirePotPointer(btn, cid, bowlWrap);
        potRow.appendChild(btn);
      });
      root.appendChild(potRow);
    } else {
      var choiceRow = el("div", { class: "pm-choices" });
      q.choices.forEach(function (cid) {
        var c = COLORS[cid];
        var btn = el("button", {
          class: "pm-choice-btn" + (s.wiggleId === cid ? " is-wiggle" : ""),
          "data-pm-choice": cid,
          style: "--pm-swatch:" + c.hex + ";--pm-dark:" + c.dark,
          onclick: function () { pickQuizColor(cid); }
        }, [
          el("span", { class: "pm-swatch", style: "background:" + c.hex }),
          el("strong", { text: c.label })
        ]);
        choiceRow.appendChild(btn);
      });
      root.appendChild(choiceRow);
    }

    return root;
  }

  HV.phaMau = {
    view: view,
    card: card,
    lesson: lesson,
    ROUNDS: ROUNDS,
    mixPair: mixPair
  };
})(window.HV = window.HV || {});
