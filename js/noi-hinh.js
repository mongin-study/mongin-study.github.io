(function (HV) {
  "use strict";

  /* Nối số hiện hình. Mon connects numbered dots. The picture appears
     when the line is finished. Stars stay on the finish screen.
     This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var INTRO = "Nối các chấm theo thứ tự.";
  var FROM_ONE = "Bắt đầu từ số một.";
  var SKIP = "Đếm cách hai. Bắt đầu từ hai.";
  var FROM_ELEVEN = "Bắt đầu từ mười một.";
  var STAR_NOTE = "Nhiều sao ×2 vì bài này khó hơn.";

  var PICS = [
    {
      id: "tuyet",
      name: "Bông tuyết",
      speak: "Bông tuyết.",
      prompt: FROM_ONE,
      label: "Nối từ 1 đến 6.",
      fill: "#7ec8e3",
      nums: [1, 2, 3, 4, 5, 6],
      pts: [[180, 80], [293, 145], [293, 275], [180, 340], [67, 275], [67, 145]]
    },
    {
      id: "pom",
      name: "Chú Pom",
      speak: "Chú Pom.",
      prompt: FROM_ONE,
      label: "Nối từ 1 đến 8.",
      fill: "#f2c14e",
      nums: [1, 2, 3, 4, 5, 6, 7, 8],
      pts: [[64, 250], [108, 140], [168, 72], [240, 120], [310, 210], [280, 330], [170, 390], [70, 340]]
    },
    {
      id: "hoa",
      name: "Bông hoa",
      speak: "Bông hoa.",
      prompt: FROM_ONE,
      label: "Nối từ 1 đến 8.",
      fill: "#fb7185",
      nums: [1, 2, 3, 4, 5, 6, 7, 8],
      pts: [[180, 88], [273, 127], [312, 220], [273, 313], [180, 352], [87, 313], [48, 220], [87, 127]]
    },
    {
      id: "sao",
      name: "Ngôi sao",
      speak: "Ngôi sao.",
      prompt: FROM_ONE,
      label: "Nối từ 1 đến 10.",
      fill: "#f6d56a",
      nums: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      pts: [[180, 80], [218, 168], [313, 177], [241, 240], [262, 333], [180, 284], [98, 333], [119, 240], [47, 177], [142, 168]]
    },
    {
      id: "lau-dai",
      name: "Lâu đài Elsa",
      speak: "Lâu đài Elsa.",
      prompt: FROM_ONE,
      label: "Nối từ 1 đến 10.",
      fill: "#93c5fd",
      nums: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      pts: [[48, 360], [48, 190], [96, 120], [140, 190], [180, 64], [220, 190], [268, 110], [312, 200], [312, 360], [180, 400]]
    },
    {
      id: "ky-lan",
      name: "Kỳ lân",
      speak: "Kỳ lân.",
      prompt: FROM_ONE,
      label: "Nối từ 1 đến 8.",
      fill: "#c4b5fd",
      nums: [1, 2, 3, 4, 5, 6, 7, 8],
      pts: [[46, 220], [124, 140], [200, 86], [292, 48], [318, 168], [286, 292], [176, 372], [68, 348]]
    },
    {
      id: "thap",
      name: "Tháp của Rapunzel",
      speak: "Tháp của Rapunzel.",
      prompt: FROM_ONE,
      label: "Nối từ 1 đến 10.",
      fill: "#f9a8d4",
      nums: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      pts: [[180, 48], [108, 120], [118, 230], [90, 320], [160, 392], [250, 392], [250, 270], [230, 150], [300, 90], [318, 210]]
    },
    {
      id: "cau-vong",
      name: "Cầu vồng",
      speak: "Cầu vồng.",
      prompt: SKIP,
      label: "Đếm cách 2.",
      fill: "#fb7185",
      nums: [2, 4, 6, 8, 10],
      pts: [[48, 300], [110, 150], [180, 70], [250, 150], [312, 300]]
    },
    {
      id: "vuong-mien",
      name: "Vương miện",
      speak: "Vương miện.",
      prompt: SKIP,
      label: "Đếm cách 2, đến 20.",
      fill: "#f6d56a",
      nums: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
      pts: [[40, 360], [78, 150], [118, 280], [158, 70], [198, 280], [238, 90], [278, 280], [318, 160], [300, 360], [170, 400]]
    },
    {
      id: "lau-bang",
      name: "Lâu đài băng",
      speak: "Lâu đài băng.",
      prompt: FROM_ELEVEN,
      label: "Nối từ 11 đến 20.",
      fill: "#7dd3fc",
      nums: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
      pts: [[48, 370], [48, 190], [100, 120], [155, 48], [200, 140], [248, 56], [292, 168], [320, 250], [320, 370], [168, 400]]
    }
  ];

  var ART = {
    tuyet: '<svg viewBox="0 0 360 440" aria-hidden="true"><rect width="360" height="440" fill="#e0f2fe"/><circle cx="70" cy="70" r="28" fill="#fff" opacity=".8"/><circle cx="300" cy="90" r="18" fill="#fff"/><g fill="none" stroke="#3d93d8" stroke-width="10" stroke-linecap="round"><path d="M180 70v300M70 140l220 180M290 140L70 320"/><path d="M180 110l-22-28M180 110l22-28M180 330l-22 28M180 330l22 28M110 168l-28-8M250 292l28 8M250 168l28-8M110 292l-28 8"/></g><circle cx="180" cy="220" r="22" fill="#7ec8e3"/><circle cx="180" cy="220" r="10" fill="#fff"/></svg>',
    pom: '<svg viewBox="0 0 360 440" aria-hidden="true"><rect width="360" height="440" fill="#d7efff"/><rect y="300" width="360" height="140" fill="#b7e4a8"/><circle cx="70" cy="64" r="26" fill="#fff" opacity=".85"/><ellipse cx="200" cy="300" rx="90" ry="52" fill="#f0b429"/><ellipse cx="210" cy="318" rx="40" ry="26" fill="#ffe3b0"/><rect x="150" y="330" width="28" height="42" rx="14" fill="#e09a2e"/><rect x="230" y="330" width="28" height="42" rx="14" fill="#e09a2e"/><circle cx="120" cy="250" r="58" fill="#f2c14e"/><ellipse cx="78" cy="230" rx="22" ry="34" fill="#d8922c" transform="rotate(-16 78 230)"/><ellipse cx="158" cy="214" rx="18" ry="30" fill="#d8922c" transform="rotate(16 158 214)"/><ellipse cx="92" cy="272" rx="26" ry="18" fill="#ffe7b8"/><ellipse cx="78" cy="270" rx="8" ry="6" fill="#3a2a22"/><circle cx="108" cy="238" r="7" fill="#2b2118"/><circle cx="140" cy="234" r="7" fill="#2b2118"/><circle cx="110" cy="235" r="2.4" fill="#fff"/><circle cx="142" cy="231" r="2.4" fill="#fff"/><path d="M96 286q12 18 22 0" fill="#ff8fa3"/><path d="M250 250q40-16 34-58" fill="none" stroke="#e0a04a" stroke-width="14" stroke-linecap="round"/><path d="M48 86c-6-10-22-6-22 6 0 10 22 22 22 22s22-12 22-22c0-12-16-16-22-6z" fill="#fb7185"/></svg>',
    hoa: '<svg viewBox="0 0 360 440" aria-hidden="true"><rect width="360" height="440" fill="#fff1f5"/><circle cx="300" cy="70" r="28" fill="#fde68a"/><path d="M180 250c20 70 10 120 0 160" fill="none" stroke="#22c55e" stroke-width="14" stroke-linecap="round"/><ellipse cx="130" cy="330" rx="36" ry="16" fill="#4ade80" transform="rotate(-30 130 330)"/><ellipse cx="230" cy="340" rx="36" ry="16" fill="#86efac" transform="rotate(28 230 340)"/><g><circle cx="180" cy="150" r="42" fill="#fb7185"/><circle cx="250" cy="190" r="42" fill="#f472b6"/><circle cx="230" cy="270" r="42" fill="#fb7185"/><circle cx="130" cy="270" r="42" fill="#f9a8d4"/><circle cx="110" cy="190" r="42" fill="#fb7185"/><circle cx="180" cy="210" r="36" fill="#f6d56a"/></g><circle cx="168" cy="200" r="6" fill="#fff" opacity=".8"/></svg>',
    sao: '<svg viewBox="0 0 360 440" aria-hidden="true"><rect width="360" height="440" fill="#1e3a5f"/><circle cx="70" cy="60" r="3" fill="#fff"/><circle cx="140" cy="90" r="2" fill="#fff"/><circle cx="280" cy="50" r="3" fill="#fff"/><circle cx="320" cy="120" r="2" fill="#fff"/><circle cx="40" cy="160" r="2" fill="#fff"/><circle cx="300" cy="200" r="2.5" fill="#fff"/><path d="M180 70l28 64 70 8-52 46 16 68-62-36-62 36 16-68-52-46 70-8z" fill="#f6d56a" stroke="#e0a04a" stroke-width="6" stroke-linejoin="round"/><circle cx="164" cy="190" r="6" fill="#1d4e89"/><circle cx="196" cy="190" r="6" fill="#1d4e89"/><path d="M166 214q14 16 28 0" fill="none" stroke="#1d4e89" stroke-width="4" stroke-linecap="round"/></svg>',
    "lau-dai": '<svg viewBox="0 0 360 440" aria-hidden="true"><rect width="360" height="440" fill="#dbeafe"/><circle cx="300" cy="70" r="26" fill="#fde68a"/><rect y="330" width="360" height="110" fill="#e0f2fe"/><path d="M40 340V200l40-70 40 70V340" fill="#93c5fd" stroke="#1d4e89" stroke-width="6" stroke-linejoin="round"/><path d="M130 340V210l50-120 50 120V340" fill="#7dd3fc" stroke="#1d4e89" stroke-width="6" stroke-linejoin="round"/><path d="M250 340V190l40-60 40 60V340" fill="#93c5fd" stroke="#1d4e89" stroke-width="6" stroke-linejoin="round"/><rect x="160" y="250" width="40" height="90" rx="8" fill="#1d4e89"/><circle cx="90" cy="250" r="10" fill="#fde68a"/><circle cx="180" cy="180" r="10" fill="#fde68a"/><circle cx="290" cy="240" r="10" fill="#fde68a"/><path d="M180 70v-28" stroke="#1d4e89" stroke-width="4"/><path d="M168 48h24" stroke="#fb7185" stroke-width="6"/></svg>',
    "ky-lan": '<svg viewBox="0 0 360 440" aria-hidden="true"><rect width="360" height="440" fill="#f5f3ff"/><path d="M20 250c40-80 80-80 120-20 40-70 90-90 140-20 30 40 50 30 70 10" fill="none" stroke="#f9a8d4" stroke-width="16" stroke-linecap="round"/><path d="M40 290c50-40 90-20 120 10 40-40 90-30 140 10" fill="none" stroke="#93c5fd" stroke-width="16" stroke-linecap="round"/><path d="M30 330c60-30 110-10 150 16 40-30 100-16 150 20" fill="none" stroke="#fde68a" stroke-width="16" stroke-linecap="round"/><ellipse cx="168" cy="300" rx="78" ry="48" fill="#fff" stroke="#c4b5fd" stroke-width="6"/><circle cx="250" cy="250" r="36" fill="#fff" stroke="#c4b5fd" stroke-width="6"/><path d="M246 214l16-70 18 62" fill="#f6d56a" stroke="#e0a04a" stroke-width="4" stroke-linejoin="round"/><path d="M210 240c-30-40-20-80 10-90" fill="none" stroke="#fb7185" stroke-width="10" stroke-linecap="round"/><path d="M220 230c-10-50 20-80 40-70" fill="none" stroke="#a78bfa" stroke-width="10" stroke-linecap="round"/><circle cx="262" cy="246" r="5" fill="#1d4e89"/><path d="M280 258h28" stroke="#f9a8d4" stroke-width="4" stroke-linecap="round"/><path d="M100 300c-30 10-40 40-10 46 8-20 16-30 10-46z" fill="#c4b5fd"/><path d="M120 340c30 40 90 36 130 4" fill="none" stroke="#c4b5fd" stroke-width="12" stroke-linecap="round"/></svg>',
    thap: '<svg viewBox="0 0 360 440" aria-hidden="true"><rect width="360" height="440" fill="#fdf2f8"/><rect y="360" width="360" height="80" fill="#bbf7d0"/><path d="M150 80l-40 50h40V360h80V130h40L210 80z" fill="#fbcfe8" stroke="#9d174d" stroke-width="6" stroke-linejoin="round"/><path d="M150 70h60l-10-28h-40z" fill="#f9a8d4"/><rect x="174" y="160" width="32" height="40" rx="8" fill="#7dd3fc" stroke="#1d4e89" stroke-width="4"/><path d="M230 150c40 30 70 90 50 170" fill="none" stroke="#f6d56a" stroke-width="16" stroke-linecap="round"/><path d="M248 200c30 20 40 70 24 120" fill="none" stroke="#fde68a" stroke-width="8" stroke-linecap="round"/><circle cx="90" cy="370" r="16" fill="#fb7185"/><circle cx="120" cy="384" r="12" fill="#f472b6"/><circle cx="300" cy="376" r="14" fill="#fb7185"/><rect x="176" y="300" width="28" height="60" rx="6" fill="#9d174d"/></svg>',
    "cau-vong": '<svg viewBox="0 0 360 440" aria-hidden="true"><rect width="360" height="440" fill="#e0f2fe"/><circle cx="70" cy="70" r="24" fill="#fff"/><circle cx="300" cy="90" r="30" fill="#fff"/><path d="M40 320c0-120 60-200 140-200s140 80 140 200" fill="none" stroke="#ef4444" stroke-width="18" stroke-linecap="round"/><path d="M58 320c0-100 50-168 122-168s122 68 122 168" fill="none" stroke="#f59e0b" stroke-width="18" stroke-linecap="round"/><path d="M76 320c0-80 42-136 104-136s104 56 104 136" fill="none" stroke="#f6d56a" stroke-width="18" stroke-linecap="round"/><path d="M94 320c0-62 34-104 86-104s86 42 86 104" fill="none" stroke="#22c55e" stroke-width="18" stroke-linecap="round"/><path d="M112 320c0-44 26-72 68-72s68 28 68 72" fill="none" stroke="#3b82f6" stroke-width="18" stroke-linecap="round"/><ellipse cx="70" cy="330" rx="50" ry="26" fill="#fff"/><ellipse cx="290" cy="334" rx="54" ry="28" fill="#fff"/></svg>',
    "vuong-mien": '<svg viewBox="0 0 360 440" aria-hidden="true"><rect width="360" height="440" fill="#fff7ed"/><ellipse cx="180" cy="300" rx="120" ry="36" fill="#7f1d1d"/><path d="M50 280l36-140 40 90 54-150 54 150 40-90 36 140z" fill="#f6d56a" stroke="#e0a04a" stroke-width="6" stroke-linejoin="round"/><rect x="50" y="268" width="260" height="28" rx="8" fill="#f2c14e" stroke="#e0a04a" stroke-width="4"/><circle cx="86" cy="160" r="12" fill="#7ec8e3"/><circle cx="180" cy="100" r="14" fill="#fb7185"/><circle cx="274" cy="160" r="12" fill="#a78bfa"/><circle cx="130" cy="210" r="8" fill="#fff"/><circle cx="230" cy="210" r="8" fill="#fff"/></svg>',
    "lau-bang": '<svg viewBox="0 0 360 440" aria-hidden="true"><rect width="360" height="440" fill="#e0f2fe"/><path d="M0 300c60-40 100-20 140 0s90 30 140-10 80-20 80 10v140H0z" fill="#fff"/><path d="M30 320V180l50-80 46 80v140" fill="#bae6fd" stroke="#1d4e89" stroke-width="5" stroke-linejoin="round"/><path d="M110 320V150l70-110 70 110v170" fill="#7dd3fc" stroke="#1d4e89" stroke-width="5" stroke-linejoin="round"/><path d="M230 320V170l50-70 50 70v150" fill="#bae6fd" stroke="#1d4e89" stroke-width="5" stroke-linejoin="round"/><rect x="158" y="230" width="44" height="90" rx="10" fill="#1d4e89"/><circle cx="90" cy="220" r="12" fill="#fde68a"/><circle cx="180" cy="140" r="12" fill="#fff"/><circle cx="270" cy="210" r="12" fill="#fde68a"/><g fill="none" stroke="#3d93d8" stroke-width="4" stroke-linecap="round"><path d="M40 70v28M40 84h28M26 84h0"/><path d="M320 60v24M308 72h24"/></g><path d="M180 40v-22" stroke="#1d4e89" stroke-width="4"/><path d="M166 24h28" stroke="#fb7185" stroke-width="6"/></svg>'
  };

  function roundStars(first, total) {
    var base = 0;
    if (total && first > 0) {
      var ratio = first / total;
      base = ratio >= 0.999 ? 3 : ratio >= 0.6 ? 2 : 1;
    }
    return {
      stars: base * 2,
      note: base ? STAR_NOTE : ""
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

  function buildRound() {
    return PICS.map(function (pic) {
      return {
        id: pic.id,
        name: pic.name,
        speak: pic.speak,
        prompt: pic.prompt,
        label: pic.label,
        fill: pic.fill,
        nums: pic.nums.slice(),
        pts: pic.pts.map(function (p) { return p.slice(); })
      };
    });
  }

  var bag = {
    name: "noi-hinh",
    epoch: 0,
    talk: 0,
    session: null,
    on: function () { return (location.hash || "").indexOf("#/noi-hinh/") === 0; },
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

  function begin() {
    var items = buildRound();
    bag.epoch += 1;
    bag.talk += 1;
    bag.session = {
      child: "mon",
      items: items,
      index: 0,
      firsts: 0,
      total: items.length,
      phase: "play",
      connected: 0,
      attempts: 0,
      intro: false,
      hint: 0,
      wiggle: 0,
      banner: "",
      gen: 0,
      praiseLine: "",
      praiseSaid: false
    };
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    speakRound();
  }

  function speakRound() {
    var s = bag.session;
    var pic = current();
    var lines = [];
    if (!s.intro) {
      lines.push({ text: INTRO, lang: "vi" });
      s.intro = true;
    }
    lines.push({ text: pic.prompt, lang: "vi" });
    sayLines(lines);
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    s.gen += 1;
    s.index += 1;
    s.connected = 0;
    s.attempts = 0;
    s.hint = 0;
    s.wiggle = 0;
    s.banner = "";
    s.phase = "play";
    if (s.index >= s.items.length) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = s.award.stars && HV.engine && HV.engine.praise ? HV.engine.praise("mon", "vi") : "";
      if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("mon", "noi-hinh");
      renderIf();
      return;
    }
    renderIf();
    speakRound();
  }

  function reveal() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var pic = current();
    if (s.attempts === 0) s.firsts += 1;
    var praise = s.index < s.total - 1 ? voicePraise() : "";
    s.phase = "show";
    s.hint = 0;
    s.wiggle = 0;
    s.banner = praise || "";
    renderIf();
    var lines = [];
    if (praise) lines.push({ text: praise, lang: "vi" });
    lines.push({ text: pic.speak, lang: "vi" });
    afterSound(HV.audio && HV.audio.correct, function () { sayLines(lines); });
  }

  function tap(num) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var pic = current();
    var expect = pic.nums[s.connected];
    if (pic.nums.indexOf(num) < 0) return;
    if (pic.nums.indexOf(num) < s.connected) return;
    if (num !== expect) {
      s.attempts += 1;
      s.wiggle = num;
      s.hint = expect;
      renderIf();
      sayLines([{ text: "Số tiếp theo là " + expect + ".", lang: "vi" }]);
      return;
    }
    s.connected += 1;
    s.wiggle = 0;
    s.hint = 0;
    if (s.connected >= pic.nums.length) {
      reveal();
      return;
    }
    if (HV.audio && HV.audio.tap) HV.audio.tap();
    renderIf();
  }

  function hear() {
    var s = bag.session;
    if (!s) return;
    if (s.phase === "show") sayLines([{ text: current().speak, lang: "vi" }]);
    else sayLines([{ text: current().prompt, lang: "vi" }]);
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

  function lineSvg(pic, connected) {
    var parts = ['<svg class="fig-lines" viewBox="0 0 360 440" aria-hidden="true">'];
    if (connected >= 2) {
      var points = pic.pts.slice(0, connected).map(function (p) { return p[0] + "," + p[1]; }).join(" ");
      parts.push('<polyline points="' + points + '" fill="none" stroke="#1d4e89" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>');
    }
    parts.push("</svg>");
    var wrap = el("div", { class: "fig-lines-wrap" });
    wrap.innerHTML = parts.join("");
    return wrap;
  }

  function playView() {
    var s = bag.session;
    var pic = current();
    var showing = s.phase === "show";
    var root = el("section", {
      class: "play stage fig-play",
      "data-activity": "noi-hinh",
      "data-phase": s.phase,
      "data-q": String(s.index + 1),
      "data-pic": pic.id,
      "data-next": showing ? "" : String(pic.nums[s.connected] || "")
    });
    root.appendChild(topbar("Nối số hiện hình", "Câu " + (s.index + 1) + "/" + s.total, hear));
    root.appendChild(el("p", {
      class: "prompt fig-prompt",
      text: showing ? pic.name : pic.label
    }));
    if (s.banner) root.appendChild(el("p", { class: "tan-banner", role: "status", text: s.banner }));
    var board = el("div", { class: "fig-board" + (showing ? " is-show" : "") });
    if (showing) {
      var art = el("div", { class: "fig-art", "aria-label": pic.name });
      art.innerHTML = ART[pic.id] || "";
      board.appendChild(art);
    } else {
      board.appendChild(lineSvg(pic, s.connected));
      pic.pts.forEach(function (p, index) {
        var num = pic.nums[index];
        var on = index < s.connected;
        var cls = "fig-dot";
        if (on) cls += " is-on";
        if (s.hint === num) cls += " is-hint";
        if (s.wiggle === num) cls += " is-wiggle";
        if (num >= 10) cls += " is-wide";
        board.appendChild(el("button", {
          class: cls,
          style: {
            left: (p[0] / 360 * 100) + "%",
            top: (p[1] / 440 * 100) + "%",
            background: on ? pic.fill : "#fff"
          },
          "data-dot": String(num),
          "aria-label": "Số " + num,
          disabled: on ? true : null,
          text: String(num),
          onClick: function () { tap(num); }
        }));
      });
    }
    root.appendChild(board);
    if (showing) {
      root.appendChild(el("button", {
        class: "btn btn-primary fig-next",
        text: s.index >= s.total - 1 ? "Xem sao" : "Tiếp tục",
        onClick: function () { advance(); }
      }));
    }
    return root;
  }

  function doneView() {
    var s = bag.session;
    var award = s.award || roundStars(s.firsts, s.total);
    var root = el("section", { class: "play fig-done", "data-activity": "noi-hinh", "data-phase": "done" });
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
      el("button", { class: "btn", text: "Về nhà", onClick: function () { bag.leave("#/c/mon"); } })
    ]));
    if (!s.praiseSaid) {
      s.praiseSaid = true;
      var explain = (award && award.note)
        || ("Đúng lần đầu " + U.readNumber(s.firsts) + " trên " + U.readNumber(s.total) + " câu.");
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

  function card(child) {
    if (child !== "mon") return null;
    var done = played(child, "noi-hinh");
    return el("button", {
      class: "week-card fig-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/noi-hinh/mon",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "🔢" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Nối số hiện hình" }),
      el("p", { text: "10 câu · chấm thành tranh" })
    ]);
  }

  function lesson(child) {
    if (child !== "mon") return null;
    var done = played(child, "noi-hinh");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/noi-hinh/mon",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "🔢" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Nối số hiện hình" }),
        el("small", { text: "Nối chấm, hiện lâu đài và Pom" })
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
        el("div", { class: "top-title" }, [el("strong", { text: "Nối số hiện hình" })])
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

  function gap(pts) {
    var best = 1e9;
    var i;
    var j;
    for (i = 0; i < pts.length; i++) {
      for (j = 0; j < i; j++) {
        var d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < best) best = d;
      }
    }
    return best;
  }

  function audit() {
    var problems = [];
    var round = buildRound();
    if (round.length !== 10) problems.push("len");
    var seen = {};
    var heard = {};
    round.forEach(function (pic) {
      if (seen[pic.id]) problems.push("dup " + pic.id);
      seen[pic.id] = true;
      if (!ART[pic.id]) problems.push("art " + pic.id);
      if (!pic.speak || !pic.prompt || !pic.name) problems.push("text " + pic.id);
      if (pic.nums.length !== pic.pts.length) problems.push("count " + pic.id);
      if (pic.nums.length < 5 || pic.nums.length > 12) problems.push("dots " + pic.id);
      var nums = {};
      pic.nums.forEach(function (n) {
        if (nums[n]) problems.push("num " + pic.id + " " + n);
        nums[n] = true;
        if (!(n >= 1 && n <= 20)) problems.push("range " + n);
      });
      var space = gap(pic.pts);
      if (space < 72) problems.push("gap " + pic.id + " " + space.toFixed(1));
      pic.pts.forEach(function (p) {
        if (p[0] < 40 || p[0] > 320 || p[1] < 40 || p[1] > 400) problems.push("edge " + pic.id);
      });
      heard[pic.speak] = true;
    });
    ["tuyet", "pom", "hoa", "sao", "lau-dai", "ky-lan", "thap", "cau-vong", "vuong-mien", "lau-bang"].forEach(function (id) {
      if (!seen[id]) problems.push("miss " + id);
    });
    var skip = round.filter(function (pic) { return pic.prompt === SKIP; });
    if (skip.length < 2) problems.push("skip");
    var hi = round.filter(function (pic) { return pic.nums.some(function (n) { return n >= 11; }); });
    if (!hi.length) problems.push("to20");
    if (round[0].nums[0] !== 1 || round[0].nums.length > 8) problems.push("easy");
    if (!heard["Chú Pom."]) problems.push("pom name");
    return problems;
  }

  function lines() {
    var out = [INTRO, FROM_ONE, SKIP, FROM_ELEVEN, STAR_NOTE];
    PICS.forEach(function (pic) {
      out.push(pic.speak);
      out.push(pic.prompt);
    });
    var n;
    for (n = 1; n <= 20; n++) out.push("Số tiếp theo là " + n + ".");
    var seen = {};
    return out.filter(function (line) {
      if (!line || seen[line]) return false;
      seen[line] = true;
      return true;
    });
  }

  HV.noiHinh = {
    card: card,
    lesson: lesson,
    view: view,
    audit: audit,
    lines: lines,
    build: buildRound
  };
})(globalThis.HV = globalThis.HV || {});
