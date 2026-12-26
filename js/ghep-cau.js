(function (HV) {
  "use strict";

  /* Ghép câu phép thuật của Elsa và Pom.
     Mon arranges 3–4 shuffled word tiles into a Vietnamese or English sentence.
     Stars stay on the finish screen. This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var STAR_NOTE = "Nhiều sao ×2 vì bài này khó hơn.";
  var PROMPT_VI = "Ghép các thẻ thành câu Tiếng Việt nhé!";
  var PROMPT_EN = "Build the English sentence!";
  var HINT_VI = "Thử đổi vị trí thẻ nhé!";
  var HINT_EN = "Try another order!";

  var ROUNDS = [
    {
      id: "gc1",
      lang: "vi",
      words: ["Pom", "vẫy", "đuôi"],
      sentence: "Pom vẫy đuôi.",
      scene: "pom-tail",
      caption: "Pom vẫy đuôi vui vẻ!"
    },
    {
      id: "gc2",
      lang: "en",
      words: ["Elsa", "loves", "snow"],
      sentence: "Elsa loves snow.",
      scene: "elsa-snow",
      caption: "Elsa loves snow!"
    },
    {
      id: "gc3",
      lang: "vi",
      words: ["Elsa", "xây", "lâu đài", "băng"],
      sentence: "Elsa xây lâu đài băng.",
      scene: "elsa-castle",
      caption: "Lâu đài băng lấp lánh!"
    },
    {
      id: "gc4",
      lang: "en",
      words: ["Pom", "loves", "the", "ball"],
      sentence: "Pom loves the ball.",
      scene: "pom-ball",
      caption: "Pom loves the ball!"
    },
    {
      id: "gc5",
      lang: "vi",
      words: ["Kỳ lân", "bay", "qua", "cầu vồng"],
      sentence: "Kỳ lân bay qua cầu vồng.",
      scene: "unicorn-rainbow",
      caption: "Kỳ lân bay qua cầu vồng!"
    },
    {
      id: "gc6",
      lang: "en",
      words: ["The", "unicorn", "can", "fly"],
      sentence: "The unicorn can fly.",
      scene: "unicorn-fly",
      caption: "The unicorn can fly!"
    },
    {
      id: "gc7",
      lang: "vi",
      words: ["Rapunzel", "thả", "đèn", "trời"],
      sentence: "Rapunzel thả đèn trời.",
      scene: "rapunzel-lantern",
      caption: "Đèn trời bay lên lung linh!"
    },
    {
      id: "gc8",
      lang: "en",
      words: ["Pom", "runs", "very", "fast"],
      sentence: "Pom runs very fast.",
      scene: "pom-run",
      caption: "Pom runs very fast!"
    },
    {
      id: "gc9",
      lang: "vi",
      words: ["Elsa", "tặng", "hoa", "tuyết"],
      sentence: "Elsa tặng hoa tuyết.",
      scene: "elsa-flower",
      caption: "Bông hoa tuyết phép thuật!"
    },
    {
      id: "gc10",
      lang: "en",
      words: ["Elsa", "and", "Pom", "play"],
      sentence: "Elsa and Pom play.",
      scene: "elsa-pom",
      caption: "Elsa and Pom play together!"
    }
  ];

  function shuffleNotSolved(words) {
    var items = words.map(function (w, i) {
      return { id: "t" + i, text: w, target: i };
    });
    if (items.length < 2) return items;
    var tries = 0;
    var arr = items.slice();
    while (tries < 12) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      var same = arr.every(function (t, idx) { return t.text === words[idx]; });
      if (!same) return arr;
      tries += 1;
    }
    return arr.slice(1).concat(arr[0]);
  }

  function cloneRound(row) {
    return {
      id: row.id,
      lang: row.lang,
      words: row.words.slice(),
      sentence: row.sentence,
      scene: row.scene,
      caption: row.caption,
      bank: shuffleNotSolved(row.words),
      slots: row.words.map(function () { return null; }),
      locked: row.words.map(function () { return false; })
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
      return typeof sec === "number" && sec > 0 ? sec : 0.7;
    }).catch(function () { return 0.7; });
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

  function voicePraise(lang) {
    var voice = HV.engine && HV.engine.shouldVoicePraise && HV.engine.shouldVoicePraise();
    if (!voice || !HV.engine.praise) return "";
    return HV.engine.praise("mon", lang === "en" ? "en" : "vi") || "";
  }

  var bag = {
    name: "ghep-cau",
    epoch: 0,
    talk: 0,
    session: null,
    on: function () { return (location.hash || "").indexOf("#/ghep-cau/") === 0; },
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

  function promptOf(round) {
    return round.lang === "en" ? PROMPT_EN : PROMPT_VI;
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
      wiggle: false,
      checking: false,
      banner: "",
      gen: 0,
      speaking: false,
      praiseLine: "",
      praiseSaid: false
    };
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    var r = current();
    sayLines([{ text: promptOf(r), lang: r.lang }]);
  }

  function advance() {
    var s = bag.session;
    if (!s || s.speaking) return;
    s.gen += 1;
    s.index += 1;
    s.misses = 0;
    s.wiggle = false;
    s.checking = false;
    s.banner = "";
    s.phase = "play";
    s.speaking = false;
    if (s.index >= s.items.length) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = s.award.stars && HV.engine && HV.engine.praise ? HV.engine.praise("mon", "vi") : "";
      if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("mon", "ghep-cau");
      renderIf();
      return;
    }
    renderIf();
    var r = current();
    sayLines([{ text: promptOf(r), lang: r.lang }]);
  }

  function isPlaced(round, tileId) {
    return round.slots.some(function (t) { return t && t.id === tileId; });
  }

  function succeed() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    if (s.misses === 0) s.firsts += 1;
    var round = current();
    var praise = s.index < s.total - 1 ? voicePraise(round.lang) : "";
    s.phase = "cheer";
    s.speaking = true;
    s.checking = false;
    s.wiggle = false;
    s.banner = praise || round.caption;
    renderIf();
    var lines = [];
    if (praise) lines.push({ text: praise, lang: round.lang });
    lines.push({ text: round.sentence, lang: round.lang });
    var e = bag.epoch;
    var gen = s.gen;
    afterSound(HV.audio && HV.audio.correct, function () {
      if (e !== bag.epoch || !bag.session || bag.session.gen !== gen) return;
      sayLines(lines).then(unlockIf);
    });
  }

  function checkFull() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = current();
    var full = round.slots.every(function (t) { return !!t; });
    if (!full) return;
    var ok = round.slots.every(function (t, idx) { return t.text === round.words[idx]; });
    if (ok) {
      succeed();
      return;
    }
    s.misses += 1;
    s.wiggle = true;
    s.checking = true;
    s.banner = round.lang === "en" ? HINT_EN : HINT_VI;
    renderIf();
    var e = bag.epoch;
    var gen = s.gen;
    setTimeout(function () {
      if (e !== bag.epoch || !bag.session || bag.session.gen !== gen || !bag.on()) return;
      s.wiggle = false;
      s.checking = false;
      for (var i = 0; i < round.slots.length; i++) {
        if (round.slots[i] && round.slots[i].text === round.words[i]) {
          round.locked[i] = true;
        } else {
          round.slots[i] = null;
          round.locked[i] = false;
        }
      }
      renderIf();
    }, 520);
  }

  function pickTile(tile) {
    var s = bag.session;
    if (!s || s.phase !== "play" || s.checking) return;
    var round = current();
    if (isPlaced(round, tile.id)) return;
    var emptyIdx = -1;
    for (var i = 0; i < round.slots.length; i++) {
      if (!round.slots[i]) { emptyIdx = i; break; }
    }
    if (emptyIdx < 0) return;
    round.slots[emptyIdx] = tile;
    s.wiggle = false;
    s.banner = "";
    renderIf();
    var nowFull = round.slots.every(function (t) { return !!t; });
    if (nowFull) {
      var ok = round.slots.every(function (t, idx) { return t.text === round.words[idx]; });
      if (ok) {
        checkFull();
      } else {
        sayLines([{ text: tile.text, lang: round.lang }]);
        checkFull();
      }
    } else {
      sayLines([{ text: tile.text, lang: round.lang }]);
    }
  }

  function removeSlot(idx) {
    var s = bag.session;
    if (!s || s.phase !== "play" || s.checking) return;
    var round = current();
    if (!round.slots[idx] || round.locked[idx]) return;
    round.slots[idx] = null;
    s.wiggle = false;
    renderIf();
  }

  function hear() {
    var s = bag.session;
    if (!s || s.phase === "done") return;
    var r = current();
    var text = s.phase === "cheer" ? r.sentence : promptOf(r);
    sayLines([{ text: text, lang: r.lang }]).then(unlockIf);
  }

  /* Original SVG illustrations for each sentence */
  function pomSvg(cx, cy, scale) {
    return '<g transform="translate(' + cx + ',' + cy + ') scale(' + (scale || 1) + ')">' +
      '<ellipse cx="0" cy="18" rx="26" ry="18" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>' +
      '<ellipse cx="26" cy="8" rx="11" ry="6" transform="rotate(-32 26 8)" fill="#fbbf24" stroke="#92400e" stroke-width="2"/>' +
      '<circle cx="-18" cy="-4" r="18" fill="#fbbf24" stroke="#92400e" stroke-width="2"/>' +
      '<ellipse cx="-30" cy="0" rx="7" ry="13" fill="#d97706" stroke="#92400e" stroke-width="2"/>' +
      '<ellipse cx="-6" cy="0" rx="7" ry="13" fill="#d97706" stroke="#92400e" stroke-width="2"/>' +
      '<circle cx="-24" cy="-6" r="2.7" fill="#1e293b"/>' +
      '<circle cx="-12" cy="-6" r="2.7" fill="#1e293b"/>' +
      '<ellipse cx="-18" cy="1" rx="4.5" ry="3.2" fill="#1e293b"/>' +
      '<path d="M-22 6 Q-18 11 -14 6" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>' +
      '<rect x="-18" y="30" width="9" height="14" rx="4" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/>' +
      '<rect x="6" y="30" width="9" height="14" rx="4" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/>' +
      '<path d="M-25 13 Q-18 19 -10 13" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>' +
      '</g>';
  }

  function elsaSvg(cx, cy, scale) {
    return '<g transform="translate(' + cx + ',' + cy + ') scale(' + (scale || 1) + ')">' +
      '<path d="M-12 10 L-28 56 L28 56 L12 10 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>' +
      '<path d="M-14 14 Q-34 32 -36 52 L-18 48 Z" fill="#bae6fd" opacity="0.85"/>' +
      '<path d="M14 14 Q34 32 36 52 L18 48 Z" fill="#bae6fd" opacity="0.85"/>' +
      '<circle cx="0" cy="-10" r="15" fill="#fde68a" stroke="#d97706" stroke-width="1.8"/>' +
      '<path d="M-15 -14 Q0 -30 15 -14 Q18 -2 12 4 Q18 18 10 34" fill="none" stroke="#fef08a" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="-5" cy="-10" r="2.2" fill="#0f172a"/>' +
      '<circle cx="5" cy="-10" r="2.2" fill="#0f172a"/>' +
      '<path d="M-4 -3 Q0 1 4 -3" fill="none" stroke="#be185d" stroke-width="1.8" stroke-linecap="round"/>' +
      '<polygon points="-10,-24 -4,-33 0,-26 4,-33 10,-24" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>' +
      '</g>';
  }

  function snowflakeSvg(cx, cy, r) {
    var d = r || 12;
    return '<g transform="translate(' + cx + ',' + cy + ')" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round">' +
      '<line x1="0" y1="' + (-d) + '" x2="0" y2="' + d + '"/>' +
      '<line x1="' + (-d) + '" y1="0" x2="' + d + '" y2="0"/>' +
      '<line x1="' + (-d * 0.7) + '" y1="' + (-d * 0.7) + '" x2="' + (d * 0.7) + '" y2="' + (d * 0.7) + '"/>' +
      '<line x1="' + (d * 0.7) + '" y1="' + (-d * 0.7) + '" x2="' + (-d * 0.7) + '" y2="' + (d * 0.7) + '"/>' +
      '<circle cx="0" cy="0" r="3" fill="#bae6fd" stroke="none"/>' +
      '</g>';
  }

  function unicornSvg(cx, cy, scale) {
    return '<g transform="translate(' + cx + ',' + cy + ') scale(' + (scale || 1) + ')">' +
      '<ellipse cx="0" cy="14" rx="28" ry="17" fill="#ffffff" stroke="#a855f7" stroke-width="2"/>' +
      '<path d="M-12 6 Q-2 -18 16 -6 Q4 10 -12 6 Z" fill="#f9a8d4" stroke="#db2777" stroke-width="1.6"/>' +
      '<circle cx="-24" cy="-6" r="15" fill="#ffffff" stroke="#a855f7" stroke-width="2"/>' +
      '<polygon points="-28,-20 -36,-40 -18,-22" fill="#facc15" stroke="#ca8a04" stroke-width="1.6"/>' +
      '<path d="M-14,-16 Q-4,-22 0,-8 Q-8,-2 -12,4" fill="#ec4899"/>' +
      '<path d="M26,10 Q42,4 40,22 Q30,26 24,18" fill="#c084fc"/>' +
      '<circle cx="-29" cy="-8" r="2.5" fill="#1e293b"/>' +
      '<path d="M-34,-1 Q-29,3 -25,-1" fill="none" stroke="#be185d" stroke-width="1.8" stroke-linecap="round"/>' +
      '<rect x="-18" y="26" width="8" height="16" rx="4" fill="#ffffff" stroke="#a855f7" stroke-width="1.8"/>' +
      '<rect x="8" y="26" width="8" height="16" rx="4" fill="#ffffff" stroke="#a855f7" stroke-width="1.8"/>' +
      '</g>';
  }

  function sceneSvg(scene, solved) {
    var inner = "";
    var bg = "linear-gradient(180deg,#e0f2fe,#f5f3ff)";
    if (scene === "pom-tail") {
      inner = '<rect width="360" height="150" rx="20" fill="#dcfce7"/>' +
        '<rect y="102" width="360" height="48" fill="#86efac"/>' +
        '<circle cx="52" cy="36" r="20" fill="#fde047"/>' +
        pomSvg(185, 78, 1.15) +
        '<text x="242" y="56" font-size="24">💛</text>' +
        '<text x="266" y="76" font-size="18">✨</text>';
    } else if (scene === "elsa-snow") {
      inner = '<rect width="360" height="150" rx="20" fill="#0ea5e9"/>' +
        '<rect y="108" width="360" height="42" fill="#e0f2fe"/>' +
        elsaSvg(180, 68, 1.05) +
        snowflakeSvg(68, 42, 13) + snowflakeSvg(292, 38, 15) + snowflakeSvg(110, 86, 10) + snowflakeSvg(254, 88, 11);
    } else if (scene === "elsa-castle") {
      inner = '<rect width="360" height="150" rx="20" fill="#0284c7"/>' +
        '<rect y="114" width="360" height="36" fill="#e0f2fe"/>' +
        '<g transform="translate(215,24)">' +
        '<rect x="12" y="34" width="68" height="60" rx="4" fill="#bae6fd" stroke="#ffffff" stroke-width="2"/>' +
        '<rect x="0" y="22" width="22" height="72" rx="3" fill="#7dd3fc" stroke="#ffffff" stroke-width="2"/>' +
        '<polygon points="-2,22 11,0 24,22" fill="#e0f2fe"/>' +
        '<rect x="70" y="22" width="22" height="72" rx="3" fill="#7dd3fc" stroke="#ffffff" stroke-width="2"/>' +
        '<polygon points="68,22 81,0 94,22" fill="#e0f2fe"/>' +
        '<polygon points="28,34 46,4 64,34" fill="#f0f9ff"/>' +
        '<path d="M36 94 L36 68 Q46 58 56 68 L56 94 Z" fill="#0369a1"/>' +
        '</g>' +
        elsaSvg(115, 72, 1.0) +
        snowflakeSvg(60, 34, 11) + snowflakeSvg(170, 32, 10);
    } else if (scene === "pom-ball") {
      inner = '<rect width="360" height="150" rx="20" fill="#fef3c7"/>' +
        '<rect y="106" width="360" height="44" fill="#86efac"/>' +
        pomSvg(145, 78, 1.1) +
        '<circle cx="255" cy="96" r="22" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>' +
        '<path d="M236 88 Q255 104 274 88" fill="none" stroke="#fde047" stroke-width="5"/>' +
        '<circle cx="255" cy="96" r="6" fill="#ffffff"/>';
    } else if (scene === "unicorn-rainbow") {
      inner = '<rect width="360" height="150" rx="20" fill="#ede9fe"/>' +
        '<path d="M36 140 A144 115 0 0 1 324 140" fill="none" stroke="#f87171" stroke-width="11"/>' +
        '<path d="M48 140 A132 104 0 0 1 312 140" fill="none" stroke="#facc15" stroke-width="11"/>' +
        '<path d="M60 140 A120 93 0 0 1 300 140" fill="none" stroke="#4ade80" stroke-width="11"/>' +
        '<path d="M72 140 A108 82 0 0 1 288 140" fill="none" stroke="#60a5fa" stroke-width="11"/>' +
        unicornSvg(185, 64, 1.05);
    } else if (scene === "unicorn-fly") {
      inner = '<rect width="360" height="150" rx="20" fill="#1e1b4b"/>' +
        '<circle cx="52" cy="36" r="4" fill="#fde047"/><circle cx="305" cy="30" r="5" fill="#fde047"/>' +
        '<circle cx="268" cy="108" r="4" fill="#f9a8d4"/><circle cx="94" cy="112" r="4" fill="#bae6fd"/>' +
        '<ellipse cx="86" cy="122" rx="44" ry="18" fill="#e0e7ff" opacity="0.9"/>' +
        '<ellipse cx="274" cy="126" rx="48" ry="18" fill="#e0e7ff" opacity="0.9"/>' +
        unicornSvg(182, 62, 1.1);
    } else if (scene === "rapunzel-lantern") {
      inner = '<rect width="360" height="150" rx="20" fill="#312e81"/>' +
        '<rect x="44" y="48" width="44" height="102" fill="#fde68a" stroke="#b45309" stroke-width="2"/>' +
        '<polygon points="36,48 66,14 96,48" fill="#9333ea" stroke="#581c87" stroke-width="2"/>' +
        '<rect x="57" y="64" width="18" height="24" rx="9" fill="#fef08a"/>' +
        '<g fill="#fbbf24" stroke="#f59e0b" stroke-width="1.5">' +
        '<rect x="148" y="34" width="22" height="30" rx="6"/>' +
        '<rect x="206" y="18" width="24" height="32" rx="6"/>' +
        '<rect x="266" y="46" width="20" height="28" rx="6"/>' +
        '<rect x="180" y="78" width="18" height="24" rx="5"/>' +
        '<rect x="242" y="92" width="18" height="24" rx="5"/>' +
        '</g>';
    } else if (scene === "pom-run") {
      inner = '<rect width="360" height="150" rx="20" fill="#bae6fd"/>' +
        '<rect y="102" width="360" height="48" fill="#4ade80"/>' +
        '<line x1="44" y1="74" x2="104" y2="74" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="60" y1="90" x2="112" y2="90" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>' +
        pomSvg(205, 76, 1.15);
    } else if (scene === "elsa-flower") {
      inner = '<rect width="360" height="150" rx="20" fill="#0369a1"/>' +
        '<rect y="112" width="360" height="38" fill="#e0f2fe"/>' +
        elsaSvg(140, 72, 1.05) +
        '<g transform="translate(242,74)">' +
        '<circle cx="0" cy="-16" r="12" fill="#bae6fd"/>' +
        '<circle cx="15" cy="-5" r="12" fill="#7dd3fc"/>' +
        '<circle cx="10" cy="13" r="12" fill="#bae6fd"/>' +
        '<circle cx="-10" cy="13" r="12" fill="#7dd3fc"/>' +
        '<circle cx="-15" cy="-5" r="12" fill="#bae6fd"/>' +
        '<circle cx="0" cy="0" r="10" fill="#fde047"/>' +
        '</g>' +
        snowflakeSvg(296, 36, 11);
    } else {
      inner = '<rect width="360" height="150" rx="20" fill="#0284c7"/>' +
        '<rect y="108" width="360" height="42" fill="#e0f2fe"/>' +
        elsaSvg(128, 70, 1.0) +
        pomSvg(240, 82, 1.02) +
        snowflakeSvg(66, 36, 11) + snowflakeSvg(296, 34, 12);
    }
    var sparkles = solved
      ? '<text x="24" y="34" font-size="22">✨</text><text x="316" y="36" font-size="22">✨</text>'
      : "";
    return '<svg viewBox="0 0 360 150" class="gc-svg" aria-hidden="true">' + inner + sparkles + '</svg>';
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
      class: "play stage gc-play",
      "data-activity": "ghep-cau",
      "data-phase": s.phase,
      "data-lang": round.lang,
      "data-q": String(s.index + 1),
      "data-speaking": s.speaking ? "1" : "0"
    });
    root.appendChild(topbar("Ghép câu phép thuật", "Câu " + (s.index + 1) + " / " + s.total));

    var headRow = el("div", { class: "gc-head-row" }, [
      el("span", {
        class: "gc-lang-pill is-" + round.lang,
        text: round.lang === "en" ? "🇬🇧 English" : "🇻🇳 Tiếng Việt"
      }),
      el("p", { class: "prompt gc-prompt", text: cheer ? round.sentence : promptOf(round) })
    ]);
    root.appendChild(headRow);

    var stage = el("div", { class: "gc-scene" + (cheer ? " is-bloom" : " is-preview") });
    stage.innerHTML = sceneSvg(round.scene, cheer);
    root.appendChild(stage);

    var tray = el("div", {
      class: "gc-tray" + (s.wiggle ? " is-wiggle" : "") + (cheer ? " is-solved" : ""),
      "data-slots": String(round.words.length)
    });
    round.slots.forEach(function (tile, idx) {
      var cls = "gc-slot" + (tile ? " is-filled" : " is-empty") + (round.locked[idx] ? " is-locked" : "");
      var slotBtn = el("button", {
        class: cls,
        "data-slot": String(idx),
        disabled: cheer || !tile || round.locked[idx],
        "aria-label": tile ? tile.text : "Ô " + (idx + 1),
        onClick: function () { removeSlot(idx); }
      }, [
        el("span", { text: tile ? tile.text : String(idx + 1) })
      ]);
      tray.appendChild(slotBtn);
    });
    root.appendChild(tray);

    if (!cheer) {
      var bank = el("div", { class: "gc-bank" });
      round.bank.forEach(function (tile) {
        var used = isPlaced(round, tile.id);
        var btn = el("button", {
          class: "gc-tile" + (used ? " is-used" : ""),
          "data-tile": tile.text,
          disabled: used || s.checking,
          onClick: function () { pickTile(tile); }
        }, [
          el("span", { text: tile.text })
        ]);
        bank.appendChild(btn);
      });
      root.appendChild(bank);
      if (s.banner) {
        root.appendChild(el("p", { class: "fine gc-help", role: "status", text: s.banner }));
      } else {
        root.appendChild(el("p", {
          class: "fine gc-help",
          text: round.lang === "en" ? "Tap each word to build the sentence." : "Chạm từng thẻ từ để ghép câu."
        }));
      }
    } else {
      if (s.banner && s.banner !== round.sentence) {
        root.appendChild(el("p", { class: "tan-banner", role: "status", text: s.banner }));
      }
      root.appendChild(el("button", {
        class: "btn btn-primary gc-next",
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
      class: "play gc-done",
      "data-activity": "ghep-cau",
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
    copy.appendChild(el("h2", { text: s.praiseLine || "Mon ghép câu giỏi quá!" }));
    copy.appendChild(el("p", { class: "lede", text: "Đúng ngay lần đầu " + s.firsts + " / " + s.total + " câu." }));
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
      var line = s.praiseLine || "Mon giỏi quá!";
      afterSound(HV.audio && HV.audio.fanfare, function () {
        sayLines([{ text: line, lang: "vi" }]);
      });
    }
    return root;
  }

  function played(child, id) {
    return HV.fresh && HV.fresh.done(child, id);
  }

  function card(child) {
    if (child !== "mon") return null;
    var done = played(child, "ghep-cau");
    return el("button", {
      class: "week-card gc-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/ghep-cau/mon",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "❄️" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Ghép câu phép thuật" }),
      el("p", { text: "10 câu · Elsa & Pom" })
    ]);
  }

  function lesson(child) {
    if (child !== "mon") return null;
    var done = played(child, "ghep-cau");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/ghep-cau/mon",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "❄️" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Ghép câu phép thuật của Elsa và Pom" }),
        el("small", { text: "10 câu · Xếp thẻ thành câu Việt – Anh" })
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
        el("div", { class: "top-title" }, [el("strong", { text: "Ghép câu phép thuật" })])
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

  function audit() {
    var vi = [PROMPT_VI, HINT_VI, "Mon giỏi quá!"];
    var en = [PROMPT_EN, HINT_EN];
    ROUNDS.forEach(function (r) {
      if (r.lang === "vi") {
        vi.push(r.sentence);
        r.words.forEach(function (w) { vi.push(w); });
      } else {
        en.push(r.sentence);
        r.words.forEach(function (w) { en.push(w); });
      }
    });
    return { rounds: ROUNDS.length, viLines: vi, enLines: en };
  }

  HV.ghepCau = {
    card: card,
    lesson: lesson,
    view: view,
    leave: function () { bag.leave(); },
    audit: audit
  };
})(window.HV = window.HV || {});
