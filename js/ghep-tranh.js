(function (HV) {
  "use strict";

  /* Ghép tranh siêu anh hùng (Gin).
     Big-piece jigsaw (2 -> 4 -> 6 pieces) with original SVG pictures.
     On completion, animates, speaks the English word, then 1 quick
     Tap-what-you-hear question with that word. 10 rounds, no arithmetic.
     Stars stay on the finish screen. This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var EASY_NOTE = "Bài dễ chỉ được 1 sao khi đúng hết cả bài.";
  var EASY_MISS = "Bài dễ cần đúng hết mới có 1 sao.";
  var CHEERS_EN = [
    "Bingo, superhero!",
    "Hurrah, little hero!",
    "Awesome!",
    "Great job!"
  ];
  var FINISH_EN = [
    "Hurrah, little hero!",
    "Bingo, superhero!"
  ];

  /* 10 original 360x240 SVG illustrations (no children's faces, no arithmetic) */
  var ITEMS = [
    {
      id: "superhero",
      word: "Superhero!",
      tapPrompt: "Tap the superhero!",
      vi: "Siêu anh hùng",
      cols: 2, rows: 1,
      anim: "is-fly",
      svg: '<rect width="360" height="240" fill="#dbeafe"/>' +
        '<circle cx="62" cy="48" r="24" fill="#fef08a"/>' +
        '<ellipse cx="290" cy="54" rx="42" ry="18" fill="#ffffff"/>' +
        '<path d="M132 108 L80 184 L164 168 Z" fill="#ef4444"/>' +
        '<path d="M228 108 L280 184 L196 168 Z" fill="#ef4444"/>' +
        '<rect x="148" y="102" width="64" height="78" rx="18" fill="#2563eb"/>' +
        '<polygon points="180,118 186,133 202,133 189,143 194,158 180,149 166,158 171,143 158,133 174,133" fill="#facc15"/>' +
        '<circle cx="180" cy="72" r="32" fill="#fde68a"/>' +
        '<path d="M148 64 Q180 50 212 64 L212 80 Q180 72 148 80 Z" fill="#ef4444"/>' +
        '<circle cx="168" cy="70" r="6" fill="#ffffff"/><circle cx="192" cy="70" r="6" fill="#ffffff"/>' +
        '<circle cx="168" cy="70" r="3" fill="#0f172a"/><circle cx="192" cy="70" r="3" fill="#0f172a"/>' +
        '<path d="M170 86 Q180 94 190 86" fill="none" stroke="#991b1b" stroke-width="3" stroke-linecap="round"/>' +
        '<rect x="154" y="176" width="20" height="40" rx="9" fill="#1d4ed8"/>' +
        '<rect x="186" y="176" width="20" height="40" rx="9" fill="#1d4ed8"/>'
    },
    {
      id: "pom",
      word: "Puppy!",
      tapPrompt: "Tap the puppy!",
      vi: "Cún Pom",
      cols: 1, rows: 2,
      anim: "is-wag",
      svg: '<rect width="360" height="240" fill="#dcfce7"/>' +
        '<rect y="164" width="360" height="76" fill="#86efac"/>' +
        '<path d="M250 144 Q292 110 282 146" fill="none" stroke="#d97706" stroke-width="14" stroke-linecap="round"/>' +
        '<ellipse cx="184" cy="156" rx="68" ry="42" fill="#fbbf24"/>' +
        '<rect x="136" y="174" width="22" height="40" rx="10" fill="#f59e0b"/>' +
        '<rect x="208" y="174" width="22" height="40" rx="10" fill="#f59e0b"/>' +
        '<ellipse cx="110" cy="96" rx="18" ry="34" fill="#d97706" transform="rotate(16 110 96)"/>' +
        '<ellipse cx="210" cy="96" rx="18" ry="34" fill="#d97706" transform="rotate(-16 210 96)"/>' +
        '<circle cx="160" cy="98" r="46" fill="#fbbf24"/>' +
        '<ellipse cx="160" cy="112" rx="24" ry="18" fill="#fef3c7"/>' +
        '<circle cx="144" cy="88" r="6" fill="#1e293b"/><circle cx="176" cy="88" r="6" fill="#1e293b"/>' +
        '<ellipse cx="160" cy="102" rx="9" ry="6" fill="#451a03"/>' +
        '<ellipse cx="160" cy="122" rx="7" ry="9" fill="#fb7185"/>' +
        '<rect x="132" y="138" width="56" height="12" rx="6" fill="#ef4444"/>' +
        '<circle cx="160" cy="148" r="7" fill="#facc15"/>'
    },
    {
      id: "firetruck",
      word: "Fire truck!",
      tapPrompt: "Tap the fire truck!",
      vi: "Xe cứu hỏa",
      cols: 2, rows: 1,
      anim: "is-bounce",
      svg: '<rect width="360" height="240" fill="#e0f2fe"/>' +
        '<rect y="180" width="360" height="60" fill="#94a3b8"/>' +
        '<rect x="44" y="92" width="186" height="92" rx="14" fill="#ef4444"/>' +
        '<path d="M230 106 L298 106 Q316 106 316 124 L316 184 L230 184 Z" fill="#dc2626"/>' +
        '<rect x="246" y="118" width="54" height="34" rx="8" fill="#bae6fd"/>' +
        '<rect x="252" y="88" width="24" height="18" rx="6" fill="#38bdf8"/>' +
        '<rect x="56" y="68" width="166" height="14" rx="6" fill="#e2e8f0" stroke="#64748b" stroke-width="3"/>' +
        '<rect x="64" y="120" width="144" height="16" rx="8" fill="#fef08a"/>' +
        '<circle cx="106" cy="186" r="28" fill="#1e293b"/><circle cx="106" cy="186" r="13" fill="#cbd5e1"/>' +
        '<circle cx="268" cy="186" r="28" fill="#1e293b"/><circle cx="268" cy="186" r="13" fill="#cbd5e1"/>'
    },
    {
      id: "rocket",
      word: "Rocket!",
      tapPrompt: "Tap the rocket!",
      vi: "Tên lửa",
      cols: 2, rows: 2,
      anim: "is-fly",
      svg: '<rect width="360" height="240" fill="#1e1b4b"/>' +
        '<circle cx="54" cy="48" r="5" fill="#fef08a"/><circle cx="300" cy="44" r="6" fill="#fef08a"/>' +
        '<circle cx="84" cy="180" r="4" fill="#e0f2fe"/><circle cx="294" cy="166" r="5" fill="#fde68a"/>' +
        '<polygon points="180,204 156,236 180,224 204,236" fill="#f97316"/>' +
        '<polygon points="180,198 166,222 194,222" fill="#facc15"/>' +
        '<polygon points="140,144 102,190 144,182" fill="#ef4444"/>' +
        '<polygon points="220,144 258,190 216,182" fill="#ef4444"/>' +
        '<path d="M180 28 Q224 72 220 184 L140 184 Q136 72 180 28 Z" fill="#f8fafc"/>' +
        '<path d="M180 28 Q206 54 212 78 L148 78 Q154 54 180 28 Z" fill="#ef4444"/>' +
        '<circle cx="180" cy="122" r="24" fill="#38bdf8" stroke="#0284c7" stroke-width="6"/>'
    },
    {
      id: "dinosaur",
      word: "Dinosaur!",
      tapPrompt: "Tap the dinosaur!",
      vi: "Khủng long",
      cols: 2, rows: 2,
      anim: "is-bounce",
      svg: '<rect width="360" height="240" fill="#fef9c3"/>' +
        '<rect y="182" width="360" height="58" fill="#86efac"/>' +
        '<polygon points="158,72 174,56 178,78" fill="#f97316"/>' +
        '<polygon points="134,94 148,76 154,100" fill="#f97316"/>' +
        '<polygon points="116,120 128,104 136,128" fill="#f97316"/>' +
        '<path d="M116 156 L58 176 L118 184 Z" fill="#22c55e"/>' +
        '<ellipse cx="164" cy="152" rx="64" ry="44" fill="#22c55e"/>' +
        '<ellipse cx="180" cy="162" rx="34" ry="26" fill="#bbf7d0"/>' +
        '<rect x="128" y="176" width="24" height="36" rx="10" fill="#16a34a"/>' +
        '<rect x="186" y="176" width="24" height="36" rx="10" fill="#16a34a"/>' +
        '<path d="M196 122 Q208 66 246 66 Q284 66 284 96 Q284 122 246 122 Z" fill="#22c55e"/>' +
        '<circle cx="246" cy="86" r="7" fill="#ffffff"/><circle cx="248" cy="86" r="4" fill="#0f172a"/>' +
        '<path d="M250 106 Q266 112 276 104" fill="none" stroke="#14532d" stroke-width="3" stroke-linecap="round"/>'
    },
    {
      id: "policecar",
      word: "Police car!",
      tapPrompt: "Tap the police car!",
      vi: "Xe cảnh sát",
      cols: 2, rows: 2,
      anim: "is-bounce",
      svg: '<rect width="360" height="240" fill="#e0f2fe"/>' +
        '<rect y="182" width="360" height="58" fill="#94a3b8"/>' +
        '<rect x="158" y="64" width="22" height="18" rx="6" fill="#ef4444"/>' +
        '<rect x="180" y="64" width="22" height="18" rx="6" fill="#2563eb"/>' +
        '<path d="M92 124 L126 82 L234 82 L268 124 Z" fill="#1e3a8a"/>' +
        '<rect x="132" y="92" width="44" height="30" rx="6" fill="#bae6fd"/>' +
        '<rect x="184" y="92" width="44" height="30" rx="6" fill="#bae6fd"/>' +
        '<rect x="52" y="120" width="256" height="64" rx="18" fill="#1e3a8a"/>' +
        '<rect x="116" y="120" width="128" height="64" fill="#ffffff"/>' +
        '<polygon points="180,132 185,144 198,144 187,152 191,164 180,156 169,164 173,152 162,144 175,144" fill="#facc15"/>' +
        '<circle cx="110" cy="186" r="28" fill="#0f172a"/><circle cx="110" cy="186" r="13" fill="#cbd5e1"/>' +
        '<circle cx="250" cy="186" r="28" fill="#0f172a"/><circle cx="250" cy="186" r="13" fill="#cbd5e1"/>'
    },
    {
      id: "robot",
      word: "Robot!",
      tapPrompt: "Tap the robot!",
      vi: "Người máy",
      cols: 2, rows: 2,
      anim: "is-wag",
      svg: '<rect width="360" height="240" fill="#f3e8ff"/>' +
        '<line x1="180" y1="22" x2="180" y2="48" stroke="#6366f1" stroke-width="6"/>' +
        '<circle cx="180" cy="20" r="10" fill="#facc15"/>' +
        '<rect x="128" y="46" width="104" height="66" rx="16" fill="#60a5fa" stroke="#2563eb" stroke-width="4"/>' +
        '<circle cx="158" cy="76" r="11" fill="#fef08a"/><circle cx="202" cy="76" r="11" fill="#fef08a"/>' +
        '<rect x="156" y="96" width="48" height="8" rx="4" fill="#1e3a8a"/>' +
        '<rect x="118" y="120" width="124" height="72" rx="16" fill="#3b82f6" stroke="#1d4ed8" stroke-width="4"/>' +
        '<rect x="148" y="138" width="64" height="34" rx="8" fill="#dbeafe"/>' +
        '<circle cx="164" cy="155" r="7" fill="#ef4444"/><circle cx="180" cy="155" r="7" fill="#facc15"/><circle cx="196" cy="155" r="7" fill="#22c55e"/>' +
        '<rect x="84" y="126" width="26" height="52" rx="12" fill="#93c5fd"/>' +
        '<rect x="250" y="126" width="26" height="52" rx="12" fill="#93c5fd"/>' +
        '<rect x="142" y="192" width="24" height="34" rx="8" fill="#1d4ed8"/>' +
        '<rect x="194" y="192" width="24" height="34" rx="8" fill="#1d4ed8"/>'
    },
    {
      id: "airplane",
      word: "Airplane!",
      tapPrompt: "Tap the airplane!",
      vi: "Máy bay",
      cols: 3, rows: 2,
      anim: "is-fly",
      svg: '<rect width="360" height="240" fill="#bae6fd"/>' +
        '<ellipse cx="74" cy="58" rx="42" ry="18" fill="#ffffff"/>' +
        '<ellipse cx="290" cy="196" rx="50" ry="20" fill="#ffffff"/>' +
        '<polygon points="150,120 112,56 184,104" fill="#ef4444"/>' +
        '<polygon points="156,144 120,204 202,150" fill="#ef4444"/>' +
        '<polygon points="74,114 48,74 96,104" fill="#2563eb"/>' +
        '<ellipse cx="184" cy="128" rx="116" ry="30" fill="#ffffff" stroke="#38bdf8" stroke-width="4"/>' +
        '<path d="M256 106 Q296 112 298 128 L256 128 Z" fill="#38bdf8"/>' +
        '<circle cx="136" cy="124" r="9" fill="#38bdf8"/><circle cx="170" cy="124" r="9" fill="#38bdf8"/><circle cx="204" cy="124" r="9" fill="#38bdf8"/>'
    },
    {
      id: "rainbow",
      word: "Rainbow!",
      tapPrompt: "Tap the rainbow!",
      vi: "Cầu vồng",
      cols: 3, rows: 2,
      anim: "is-bounce",
      svg: '<rect width="360" height="240" fill="#e0f2fe"/>' +
        '<path d="M40 194 A140 140 0 0 1 320 194" fill="none" stroke="#ef4444" stroke-width="20"/>' +
        '<path d="M60 194 A120 120 0 0 1 300 194" fill="none" stroke="#f97316" stroke-width="20"/>' +
        '<path d="M80 194 A100 100 0 0 1 280 194" fill="none" stroke="#facc15" stroke-width="20"/>' +
        '<path d="M100 194 A80 80 0 0 1 260 194" fill="none" stroke="#22c55e" stroke-width="20"/>' +
        '<path d="M120 194 A60 60 0 0 1 240 194" fill="none" stroke="#3b82f6" stroke-width="20"/>' +
        '<path d="M140 194 A40 40 0 0 1 220 194" fill="none" stroke="#a855f7" stroke-width="20"/>' +
        '<circle cx="62" cy="196" r="28" fill="#ffffff"/><circle cx="94" cy="192" r="24" fill="#ffffff"/>' +
        '<circle cx="266" cy="192" r="24" fill="#ffffff"/><circle cx="298" cy="196" r="28" fill="#ffffff"/>'
    },
    {
      id: "star",
      word: "Star!",
      tapPrompt: "Tap the star!",
      vi: "Ngôi sao",
      cols: 3, rows: 2,
      anim: "is-wag",
      svg: '<rect width="360" height="240" fill="#1e293b"/>' +
        '<circle cx="52" cy="48" r="6" fill="#fef08a"/><circle cx="310" cy="60" r="7" fill="#fef08a"/>' +
        '<circle cx="72" cy="190" r="5" fill="#bae6fd"/><circle cx="294" cy="186" r="6" fill="#fde68a"/>' +
        '<polygon points="180,26 206,92 276,96 220,140 238,208 180,170 122,208 140,140 84,96 154,92" fill="#facc15" stroke="#f59e0b" stroke-width="6" stroke-linejoin="round"/>' +
        '<circle cx="160" cy="118" r="7" fill="#1e293b"/><circle cx="200" cy="118" r="7" fill="#1e293b"/>' +
        '<path d="M164 142 Q180 156 196 142" fill="none" stroke="#b45309" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="144" cy="132" r="8" fill="#fb7185" opacity="0.65"/><circle cx="216" cy="132" r="8" fill="#fb7185" opacity="0.65"/>'
    }
  ];

  function fullSvg(item) {
    return '<svg class="gt-svg" viewBox="0 0 360 240" role="img" aria-label="' + item.vi + '">' + item.svg + "</svg>";
  }

  function pieceSvg(item, idx) {
    var col = idx % item.cols;
    var row = Math.floor(idx / item.cols);
    var pw = 360 / item.cols;
    var ph = 240 / item.rows;
    var vx = col * pw;
    var vy = row * ph;
    return '<svg class="gt-piece-svg" viewBox="' + vx + " " + vy + " " + pw + " " + ph + '" preserveAspectRatio="none" aria-hidden="true">' +
      item.svg + "</svg>";
  }

  function makeRound(item, allItems) {
    var total = item.cols * item.rows;
    var pieces = [];
    for (var i = 0; i < total; i++) pieces.push(i);
    var others = U.shuffle(allItems.filter(function (x) { return x.id !== item.id; })).slice(0, 2);
    var tapChoices = U.shuffle([item].concat(others));
    return {
      item: item,
      placed: pieces.map(function () { return false; }),
      tray: U.shuffle(pieces),
      tapChoices: tapChoices,
      mistakes: 0,
      stage: "puzzle" /* puzzle -> animate -> tap -> cheer */
    };
  }

  var bag = {
    session: null,
    epoch: 0,
    timers: [],
    dragPiece: -1,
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

  function afterSound(playFn, then) {
    var dur = 0;
    try { dur = playFn ? (playFn() || 0) : 0; } catch (e) { dur = 0; }
    later(then, Math.round(dur * 1000) + 60);
  }

  function roundStars(firsts, total) {
    if (firsts >= total) return { stars: 1, note: EASY_NOTE };
    return { stars: 0, note: EASY_MISS };
  }

  function firstUnplacedInTray(round) {
    for (var i = 0; i < round.tray.length; i++) {
      var idx = round.tray[i];
      if (!round.placed[idx]) return idx;
    }
    return -1;
  }

  function begin() {
    clearTimers();
    if (HV.speech && HV.speech.cancel) HV.speech.cancel();
    bag.epoch += 1;
    var rounds = ITEMS.map(function (it) { return makeRound(it, ITEMS); });
    bag.session = {
      child: "gin",
      rounds: rounds,
      index: 0,
      total: rounds.length,
      firsts: 0,
      selectedPiece: firstUnplacedInTray(rounds[0]),
      wiggleSlot: -1,
      wiggleTap: "",
      phase: "play",
      speaking: false,
      praiseLine: "",
      praiseSaid: false,
      award: null
    };
  }

  function tryPlace(slotIdx, pieceIdx) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = s.rounds[s.index];
    if (!round || round.stage !== "puzzle" || round.placed[slotIdx]) return;
    if (pieceIdx < 0) return;

    if (slotIdx === pieceIdx) {
      round.placed[slotIdx] = true;
      s.wiggleSlot = -1;
      if (HV.audio && HV.audio.ting) HV.audio.ting();

      var nextP = firstUnplacedInTray(round);
      if (nextP >= 0) {
        s.selectedPiece = nextP;
        renderIf();
      } else {
        /* Jigsaw completed! Animate + speak English word -> Tap what you hear */
        s.selectedPiece = -1;
        round.stage = "animate";
        s.speaking = true;
        renderIf();
        later(function () {
          sayEn(round.item.word, function () {
            later(function () {
              if (bag.session !== s) return;
              round.stage = "tap";
              s.speaking = false;
              renderIf();
              later(function () {
                sayEn(round.item.tapPrompt);
              }, 160);
            }, 650);
          });
        }, 250);
      }
      return;
    }

    /* Wrong slot: gentle wiggle ONLY (never buzzer!) */
    round.mistakes += 1;
    s.wiggleSlot = slotIdx;
    renderIf();
    later(function () {
      if (bag.session === s) { s.wiggleSlot = -1; renderIf(); }
    }, 420);
  }

  function pickTapChoice(choiceItem) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = s.rounds[s.index];
    if (!round || round.stage !== "tap") return;

    if (choiceItem.id === round.item.id) {
      round.stage = "cheer";
      s.wiggleTap = "";
      if (round.mistakes === 0) s.firsts += 1;
      if (HV.audio && HV.audio.ting) HV.audio.ting();

      /* Occasional English praise (~30% of rounds) */
      var shouldPraise = (s.index === 1 || s.index === 4 || s.index === 8);
      if (shouldPraise) {
        var cheer = CHEERS_EN[s.index % CHEERS_EN.length];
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
    s.wiggleTap = choiceItem.id;
    renderIf();
    later(function () {
      if (bag.session === s) { s.wiggleTap = ""; renderIf(); }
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
      if (HV.fresh && HV.fresh.mark) HV.fresh.mark("gin", "ghep-tranh");
      renderIf();
      return;
    }
    s.index += 1;
    s.wiggleSlot = -1;
    s.wiggleTap = "";
    s.speaking = false;
    s.selectedPiece = firstUnplacedInTray(s.rounds[s.index]);
    renderIf();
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
        sub ? el("span", { text: sub }) : null
      ])
    ]);
  }

  function playView() {
    var s = bag.session;
    var round = s.rounds[s.index];
    var item = round.item;
    var totalPieces = item.cols * item.rows;

    var root = el("section", {
      class: "play gt-play",
      "data-activity": "ghep-tranh",
      "data-round": String(s.index + 1),
      "data-stage": round.stage
    });
    root.appendChild(topbar("Ghép tranh siêu anh hùng", "Tranh " + (s.index + 1) + " / " + s.total));

    if (round.stage === "puzzle") {
      root.appendChild(el("div", { class: "gt-head-row" }, [
        el("span", { class: "gt-badge", text: totalPieces + " mảnh" }),
        el("span", { class: "gt-title", text: "Ghép tranh: " + item.vi })
      ]));

      /* Jigsaw Board with soft ghost guide */
      var board = el("div", {
        class: "gt-board",
        style: "grid-template-columns:repeat(" + item.cols + ",1fr);grid-template-rows:repeat(" + item.rows + ",1fr);"
      });
      var ghost = el("div", { class: "gt-ghost", "aria-hidden": "true" });
      ghost.innerHTML = fullSvg(item);
      board.appendChild(ghost);

      for (var i = 0; i < totalPieces; i++) {
        (function (slotIdx) {
          var isPlaced = round.placed[slotIdx];
          var cls = "gt-slot" +
            (isPlaced ? " is-placed" : " is-open") +
            (s.wiggleSlot === slotIdx ? " is-wiggle" : "");
          var slotBtn = el("button", {
            class: cls,
            "data-slot": String(slotIdx),
            disabled: isPlaced,
            "aria-label": "Ô mảnh " + (slotIdx + 1),
            onClick: function () {
              if (s.selectedPiece >= 0) tryPlace(slotIdx, s.selectedPiece);
            }
          });
          if (isPlaced) {
            slotBtn.innerHTML = pieceSvg(item, slotIdx);
          } else {
            slotBtn.appendChild(el("span", { class: "gt-slot-num", text: "+" }));
          }
          slotBtn.addEventListener("dragover", function (ev) {
            if (!isPlaced) ev.preventDefault();
          });
          slotBtn.addEventListener("drop", function (ev) {
            ev.preventDefault();
            var dp = Number(ev.dataTransfer && ev.dataTransfer.getData("text/plain"));
            if (isNaN(dp)) dp = bag.dragPiece;
            if (dp >= 0) tryPlace(slotIdx, dp);
          });
          board.appendChild(slotBtn);
        })(i);
      }
      root.appendChild(board);

      /* Big Piece Tray */
      var tray = el("div", { class: "gt-tray" });
      round.tray.forEach(function (pieceIdx) {
        var used = round.placed[pieceIdx];
        var isSel = s.selectedPiece === pieceIdx && !used;
        var pBtn = el("button", {
          class: "gt-piece" + (used ? " is-used" : "") + (isSel ? " is-selected" : ""),
          "data-piece": String(pieceIdx),
          draggable: used ? "false" : "true",
          disabled: used,
          "aria-label": "Mảnh ghép " + (pieceIdx + 1),
          onClick: function () {
            s.selectedPiece = pieceIdx;
            renderIf();
          }
        });
        pBtn.innerHTML = pieceSvg(item, pieceIdx);
        pBtn.addEventListener("dragstart", function (ev) {
          bag.dragPiece = pieceIdx;
          s.selectedPiece = pieceIdx;
          if (ev.dataTransfer) ev.dataTransfer.setData("text/plain", String(pieceIdx));
        });
        tray.appendChild(pBtn);
      });
      root.appendChild(tray);
      root.appendChild(el("p", {
        class: "fine gt-help",
        text: "Chọn mảnh tranh rồi chạm ô đúng chỗ nhé!"
      }));
    } else if (round.stage === "animate") {
      var stage = el("div", { class: "gt-done-stage " + item.anim });
      stage.innerHTML = fullSvg(item);
      root.appendChild(stage);
      root.appendChild(el("h2", { class: "gt-word-pop", text: item.word }));
    } else if (round.stage === "tap" || round.stage === "cheer") {
      var promptRow = el("div", { class: "spy-prompt-row" }, [
        el("button", {
          class: "spy-hear-btn",
          "aria-label": "Listen again",
          text: "🔊",
          onClick: function () { sayEn(item.tapPrompt); }
        }),
        el("h2", { class: "spy-prompt", text: item.tapPrompt })
      ]);
      root.appendChild(promptRow);

      var choices = el("div", { class: "gt-tap-grid" });
      round.tapChoices.forEach(function (ch) {
        var isHit = round.stage === "cheer" && ch.id === item.id;
        var btn = el("button", {
          class: "gt-tap-card" + (isHit ? " is-hit" : "") + (s.wiggleTap === ch.id ? " is-wiggle" : ""),
          "data-tap": ch.id,
          disabled: round.stage === "cheer",
          "aria-label": ch.word,
          onClick: function () { pickTapChoice(ch); }
        });
        var art = el("div", { class: "gt-tap-art" });
        art.innerHTML = fullSvg(ch);
        btn.appendChild(art);
        choices.appendChild(btn);
      });
      root.appendChild(choices);

      if (round.stage === "cheer") {
        root.appendChild(el("p", { class: "tan-banner", role: "status", text: "⭐ " + item.word }));
        root.appendChild(el("button", {
          class: "btn btn-primary gt-next",
          "data-next": "1",
          text: s.index >= s.total - 1 ? "Xem sao" : "Tiếp tục",
          disabled: !!s.speaking,
          onClick: function () { advance(); }
        }));
      }
    }

    return root;
  }

  function doneView() {
    var s = bag.session;
    var award = s.award || roundStars(s.firsts, s.total);
    var root = el("section", {
      class: "play gt-done",
      "data-activity": "ghep-tranh",
      "data-phase": "done",
      "data-stars": String(award.stars)
    });
    root.appendChild(topbar("Xong bài rồi", ""));
    var frame = el("div", { class: "result-photo is-gin" });
    frame.appendChild(el("span", { class: "spark spark-a", text: "✦" }));
    frame.appendChild(el("img", { class: "avatar", src: "assets/kids/gin.webp", alt: "" }));
    var cast = el("div", { class: "result-art" });
    cast.appendChild(frame);
    if (HV.art && HV.art.hero) cast.appendChild(HV.art.hero());
    root.appendChild(cast);

    var copy = el("div", { class: "result-copy" });
    copy.appendChild(el("h2", { text: s.praiseLine || "Hurrah, little hero!" }));
    copy.appendChild(el("p", { class: "lede", text: "Ghép đúng ngay lần đầu " + s.firsts + " / " + s.total + " tranh." }));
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
        onClick: function () { bag.leave("#/c/gin"); }
      })
    ]));
    if (!s.praiseSaid) {
      s.praiseSaid = true;
      var line = s.praiseLine || "Hurrah, little hero!";
      afterSound(HV.audio && HV.audio.fanfare, function () {
        sayEn(line);
      });
    }
    return root;
  }

  function played(child, id) {
    return HV.fresh && HV.fresh.done(child, id);
  }

  function card(child) {
    if (child !== "gin") return null;
    var done = played(child, "ghep-tranh");
    return el("button", {
      class: "week-card gt-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/ghep-tranh/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "🦸" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Ghép tranh siêu anh hùng" }),
      el("p", { text: "10 tranh · 2, 4, 6 mảnh" })
    ]);
  }

  function lesson(child) {
    if (child !== "gin") return null;
    var done = played(child, "ghep-tranh");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/ghep-tranh/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "🦸" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Ghép tranh siêu anh hùng" }),
        el("small", { text: "Ghép mảnh tranh rồi nghe tiếng Anh chọn hình" })
      ])
    ]);
  }

  function view(child) {
    if (child !== "gin") {
      var bounce = el("section", { class: "play" });
      bounce.appendChild(topbar("Ghép tranh siêu anh hùng", ""));
      bounce.appendChild(el("p", { class: "lede", text: "Bài này dành cho Gin." }));
      return bounce;
    }
    if (!bag.session) begin();
    if (bag.session.phase === "done") return doneView();
    return playView();
  }

  var SPOKEN_EN = ITEMS.reduce(function (acc, it) {
    acc.push(it.word);
    acc.push(it.tapPrompt);
    return acc;
  }, []).concat(CHEERS_EN, FINISH_EN);

  HV.ghepTranh = {
    card: card,
    lesson: lesson,
    view: view,
    spokenEn: SPOKEN_EN
  };
})(globalThis.HV = globalThis.HV || {});
