(function (HV) {
  "use strict";

  /* Mắt thần siêu anh hùng — I Spy!
     Gin listens to an English I-Spy prompt and taps the matching object
     in a bright illustrated scene. No addition or subtraction.
     Stars stay on the finish screen. This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var CHEERS = [
    "Bingo, superhero!",
    "Hurrah, little hero!",
    "Yay, cape power!",
    "Awesome!",
    "Great job!"
  ];
  var EASY_NOTE = "Bài dễ chỉ được 1 sao khi đúng hết cả bài.";
  var EASY_MISS = "Bài dễ cần đúng hết mới có 1 sao.";
  var HELP = "Listen and tap the matching object!";

  /* 4 bright scenes, each with 6 large, unmistakable tappable objects */
  var SCENES = {
    room: {
      title: "Superhero Room",
      bg: function () {
        return '<rect width="480" height="320" fill="#dbeafe"/>' +
          '<rect y="206" width="480" height="114" fill="#fef3c7"/>' +
          '<ellipse cx="240" cy="264" rx="185" ry="38" fill="#bfdbfe" stroke="#60a5fa" stroke-width="3"/>' +
          '<rect x="28" y="24" width="110" height="78" rx="12" fill="#e0f2fe" stroke="#38bdf8" stroke-width="4"/>' +
          '<line x1="83" y1="24" x2="83" y2="102" stroke="#38bdf8" stroke-width="3"/>' +
          '<line x1="28" y1="63" x2="138" y2="63" stroke="#38bdf8" stroke-width="3"/>' +
          '<rect x="290" y="92" width="156" height="14" rx="7" fill="#d97706"/>';
      },
      items: [
        { id: "red-star", label: "Red star", x: 35, y: 12, w: 22, h: 28 },
        { id: "blue-cape", label: "Blue cape", x: 7, y: 36, w: 24, h: 32 },
        { id: "purple-hat", label: "Purple hat", x: 64, y: 10, w: 24, h: 24 },
        { id: "orange-cat", label: "Orange cat", x: 70, y: 46, w: 24, h: 30 },
        { id: "yellow-car", label: "Yellow car", x: 14, y: 68, w: 28, h: 26 },
        { id: "green-ball", label: "Green ball", x: 46, y: 66, w: 22, h: 28 }
      ]
    },
    park: {
      title: "Pom's Park",
      bg: function () {
        return '<rect width="480" height="320" fill="#bae6fd"/>' +
          '<ellipse cx="96" cy="58" rx="44" ry="20" fill="#ffffff" opacity="0.92"/>' +
          '<ellipse cx="320" cy="52" rx="48" ry="20" fill="#ffffff" opacity="0.9"/>' +
          '<path d="M0 198 Q240 164 480 198 L480 320 L0 320 Z" fill="#86efac"/>' +
          '<rect x="52" y="110" width="26" height="112" rx="8" fill="#b45309"/>' +
          '<circle cx="66" cy="96" r="56" fill="#22c55e"/>' +
          '<circle cx="102" cy="112" r="38" fill="#4ade80"/>';
      },
      items: [
        { id: "yellow-sun", label: "Yellow sun", x: 74, y: 6, w: 22, h: 28 },
        { id: "red-apple", label: "Red apple", x: 8, y: 20, w: 20, h: 26 },
        { id: "blue-bird", label: "Blue bird", x: 34, y: 22, w: 22, h: 26 },
        { id: "orange-butterfly", label: "Butterfly", x: 64, y: 38, w: 24, h: 26 },
        { id: "puppy", label: "Puppy", x: 36, y: 58, w: 26, h: 32 },
        { id: "pink-flower", label: "Pink flower", x: 10, y: 66, w: 22, h: 28 }
      ]
    },
    beach: {
      title: "Sunny Beach",
      bg: function () {
        return '<rect width="480" height="320" fill="#7dd3fc"/>' +
          '<circle cx="420" cy="48" r="28" fill="#fde047"/>' +
          '<rect y="118" width="480" height="92" fill="#0ea5e9"/>' +
          '<path d="M0 148 Q60 138 120 148 T240 148 T360 148 T480 148" fill="none" stroke="#bae6fd" stroke-width="4"/>' +
          '<path d="M0 202 Q240 182 480 202 L480 320 L0 320 Z" fill="#fde68a"/>';
      },
      items: [
        { id: "blue-boat", label: "Blue boat", x: 10, y: 22, w: 26, h: 30 },
        { id: "yellow-duck", label: "Yellow duck", x: 46, y: 30, w: 22, h: 26 },
        { id: "green-turtle", label: "Green turtle", x: 72, y: 40, w: 24, h: 26 },
        { id: "red-crab", label: "Red crab", x: 10, y: 66, w: 24, h: 26 },
        { id: "pink-shell", label: "Pink shell", x: 42, y: 68, w: 22, h: 26 },
        { id: "orange-starfish", label: "Starfish", x: 70, y: 68, w: 24, h: 26 }
      ]
    },
    toys: {
      title: "Toy Kingdom",
      bg: function () {
        return '<rect width="480" height="320" fill="#fef9c3"/>' +
          '<rect y="206" width="480" height="114" fill="#fde68a"/>' +
          '<rect x="34" y="106" width="412" height="14" rx="7" fill="#f59e0b"/>' +
          '<rect x="34" y="198" width="412" height="12" rx="6" fill="#f59e0b"/>';
      },
      items: [
        { id: "purple-rocket", label: "Purple rocket", x: 10, y: 8, w: 22, h: 30 },
        { id: "blue-robot", label: "Blue robot", x: 40, y: 8, w: 22, h: 30 },
        { id: "brown-bear", label: "Teddy bear", x: 70, y: 8, w: 22, h: 30 },
        { id: "red-bus", label: "Red bus", x: 8, y: 62, w: 28, h: 28 },
        { id: "green-dino", label: "Green dinosaur", x: 40, y: 60, w: 26, h: 32 },
        { id: "yellow-drum", label: "Yellow drum", x: 72, y: 64, w: 22, h: 28 }
      ]
    }
  };

  var ROUNDS = [
    { scene: "room", target: "red-star", prompt: "I spy a red star!", word: "Red star!" },
    { scene: "park", target: "puppy", prompt: "Find the puppy!", word: "Puppy!" },
    { scene: "beach", target: "red-crab", prompt: "I spy a red crab!", word: "Red crab!" },
    { scene: "room", target: "yellow-car", prompt: "Find the yellow car!", word: "Yellow car!" },
    { scene: "toys", target: "blue-robot", prompt: "I spy a blue robot!", word: "Blue robot!" },
    { scene: "park", target: "yellow-sun", prompt: "Find the yellow sun!", word: "Yellow sun!" },
    { scene: "beach", target: "blue-boat", prompt: "I spy a blue boat!", word: "Blue boat!" },
    { scene: "toys", target: "green-dino", prompt: "Find the green dinosaur!", word: "Green dinosaur!" },
    { scene: "park", target: "pink-flower", prompt: "I spy a pink flower!", word: "Pink flower!" },
    { scene: "room", target: "blue-cape", prompt: "Find the blue cape!", word: "Blue cape!" }
  ];

  function itemSvg(id) {
    if (id === "red-star") {
      return '<polygon points="40,6 50,28 74,30 56,46 61,70 40,58 19,70 24,46 6,30 30,28" fill="#ef4444" stroke="#991b1b" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="33" cy="36" r="3" fill="#1e293b"/><circle cx="47" cy="36" r="3" fill="#1e293b"/>' +
        '<path d="M35 45 Q40 50 45 45" fill="none" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>';
    }
    if (id === "blue-cape") {
      return '<path d="M24 14 L56 14 L70 68 Q40 76 10 68 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="3" stroke-linejoin="round"/>' +
        '<polygon points="40,26 44,36 55,37 46,44 49,54 40,48 31,54 34,44 25,37 36,36" fill="#facc15"/>' +
        '<rect x="24" y="10" width="32" height="9" rx="4" fill="#facc15" stroke="#ca8a04" stroke-width="2"/>';
    }
    if (id === "purple-hat") {
      return '<path d="M16 46 Q40 8 64 46 Z" fill="#9333ea" stroke="#581c87" stroke-width="3"/>' +
        '<ellipse cx="44" cy="48" rx="30" ry="9" fill="#a855f7" stroke="#581c87" stroke-width="3"/>' +
        '<circle cx="40" cy="20" r="6" fill="#facc15"/>';
    }
    if (id === "orange-cat") {
      return '<ellipse cx="40" cy="54" rx="22" ry="16" fill="#fb923c" stroke="#9a3412" stroke-width="2.5"/>' +
        '<circle cx="40" cy="30" r="18" fill="#fb923c" stroke="#9a3412" stroke-width="2.5"/>' +
        '<polygon points="24,18 28,4 36,14" fill="#fb923c" stroke="#9a3412" stroke-width="2.5"/>' +
        '<polygon points="56,18 52,4 44,14" fill="#fb923c" stroke="#9a3412" stroke-width="2.5"/>' +
        '<circle cx="33" cy="28" r="2.8" fill="#1e293b"/><circle cx="47" cy="28" r="2.8" fill="#1e293b"/>' +
        '<polygon points="37,33 43,33 40,37" fill="#ec4899"/>';
    }
    if (id === "yellow-car") {
      return '<rect x="10" y="34" width="60" height="24" rx="10" fill="#facc15" stroke="#a16207" stroke-width="3"/>' +
        '<path d="M22 34 L30 16 L52 16 L60 34 Z" fill="#fef08a" stroke="#a16207" stroke-width="3"/>' +
        '<circle cx="24" cy="60" r="10" fill="#1e293b"/><circle cx="24" cy="60" r="4" fill="#e2e8f0"/>' +
        '<circle cx="56" cy="60" r="10" fill="#1e293b"/><circle cx="56" cy="60" r="4" fill="#e2e8f0"/>';
    }
    if (id === "green-ball") {
      return '<circle cx="40" cy="40" r="28" fill="#22c55e" stroke="#166534" stroke-width="3"/>' +
        '<path d="M16 32 Q40 48 64 32" fill="none" stroke="#fef08a" stroke-width="6"/>' +
        '<circle cx="40" cy="40" r="8" fill="#ffffff"/>';
    }
    if (id === "yellow-sun") {
      return '<circle cx="40" cy="40" r="20" fill="#facc15" stroke="#ca8a04" stroke-width="3"/>' +
        '<g stroke="#f59e0b" stroke-width="4" stroke-linecap="round">' +
        '<line x1="40" y1="6" x2="40" y2="15"/><line x1="40" y1="65" x2="40" y2="74"/>' +
        '<line x1="6" y1="40" x2="15" y2="40"/><line x1="65" y1="40" x2="74" y2="40"/>' +
        '<line x1="16" y1="16" x2="22" y2="22"/><line x1="58" y1="58" x2="64" y2="64"/>' +
        '<line x1="64" y1="16" x2="58" y2="22"/><line x1="22" y1="58" x2="16" y2="64"/></g>' +
        '<circle cx="34" cy="38" r="2.6" fill="#1e293b"/><circle cx="46" cy="38" r="2.6" fill="#1e293b"/>' +
        '<path d="M34 46 Q40 52 46 46" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round"/>';
    }
    if (id === "red-apple") {
      return '<circle cx="40" cy="46" r="24" fill="#ef4444" stroke="#991b1b" stroke-width="3"/>' +
        '<path d="M40 22 Q44 10 52 10" fill="none" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>' +
        '<ellipse cx="52" cy="18" rx="10" ry="5" transform="rotate(-24 52 18)" fill="#22c55e"/>' +
        '<circle cx="30" cy="38" r="5" fill="#fca5a5" opacity="0.65"/>';
    }
    if (id === "blue-bird") {
      return '<ellipse cx="42" cy="44" rx="22" ry="16" fill="#3b82f6" stroke="#1d4ed8" stroke-width="2.8"/>' +
        '<circle cx="28" cy="34" r="14" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2.8"/>' +
        '<polygon points="14,34 4,38 14,42" fill="#f97316"/>' +
        '<circle cx="24" cy="32" r="2.8" fill="#1e293b"/>' +
        '<path d="M38 40 Q52 24 62 42 Q50 50 38 40 Z" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/>';
    }
    if (id === "orange-butterfly") {
      return '<ellipse cx="24" cy="32" rx="18" ry="15" fill="#fb923c" stroke="#c2410c" stroke-width="2.5"/>' +
        '<ellipse cx="56" cy="32" rx="18" ry="15" fill="#fb923c" stroke="#c2410c" stroke-width="2.5"/>' +
        '<ellipse cx="26" cy="52" rx="13" ry="11" fill="#facc15" stroke="#c2410c" stroke-width="2.5"/>' +
        '<ellipse cx="54" cy="52" rx="13" ry="11" fill="#facc15" stroke="#c2410c" stroke-width="2.5"/>' +
        '<rect x="36" y="20" width="8" height="44" rx="4" fill="#451a03"/>';
    }
    if (id === "puppy") {
      return '<ellipse cx="44" cy="54" rx="22" ry="15" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/>' +
        '<circle cx="30" cy="32" r="17" fill="#fbbf24" stroke="#92400e" stroke-width="2.5"/>' +
        '<ellipse cx="16" cy="36" rx="7" ry="13" fill="#d97706" stroke="#92400e" stroke-width="2"/>' +
        '<ellipse cx="44" cy="36" rx="7" ry="13" fill="#d97706" stroke="#92400e" stroke-width="2"/>' +
        '<circle cx="24" cy="30" r="2.8" fill="#1e293b"/><circle cx="36" cy="30" r="2.8" fill="#1e293b"/>' +
        '<ellipse cx="30" cy="37" rx="4.5" ry="3.2" fill="#1e293b"/>' +
        '<path d="M24 44 Q30 50 36 44" fill="none" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>';
    }
    if (id === "pink-flower") {
      return '<rect x="37" y="42" width="6" height="30" rx="3" fill="#16a34a"/>' +
        '<circle cx="40" cy="20" r="11" fill="#f472b6"/><circle cx="56" cy="32" r="11" fill="#f472b6"/>' +
        '<circle cx="50" cy="50" r="11" fill="#f472b6"/><circle cx="30" cy="50" r="11" fill="#f472b6"/>' +
        '<circle cx="24" cy="32" r="11" fill="#f472b6"/>' +
        '<circle cx="40" cy="36" r="11" fill="#fde047" stroke="#ca8a04" stroke-width="2"/>';
    }
    if (id === "blue-boat") {
      return '<polygon points="40,10 40,46 64,46" fill="#ffffff" stroke="#1e40af" stroke-width="2.5"/>' +
        '<polygon points="36,18 36,46 18,46" fill="#bae6fd" stroke="#1e40af" stroke-width="2.5"/>' +
        '<path d="M10 48 L70 48 L60 68 L20 68 Z" fill="#2563eb" stroke="#1e3a8a" stroke-width="3"/>';
    }
    if (id === "yellow-duck") {
      return '<ellipse cx="44" cy="52" rx="22" ry="15" fill="#facc15" stroke="#ca8a04" stroke-width="2.5"/>' +
        '<circle cx="28" cy="32" r="14" fill="#fde047" stroke="#ca8a04" stroke-width="2.5"/>' +
        '<polygon points="14,32 4,36 14,40" fill="#f97316"/>' +
        '<circle cx="24" cy="29" r="2.8" fill="#1e293b"/>';
    }
    if (id === "green-turtle") {
      return '<ellipse cx="42" cy="44" rx="24" ry="18" fill="#16a34a" stroke="#14532d" stroke-width="3"/>' +
        '<circle cx="16" cy="42" r="10" fill="#4ade80" stroke="#14532d" stroke-width="2.5"/>' +
        '<circle cx="13" cy="40" r="2.3" fill="#1e293b"/>' +
        '<ellipse cx="30" cy="62" rx="8" ry="5" fill="#4ade80" stroke="#14532d" stroke-width="2"/>' +
        '<ellipse cx="54" cy="62" rx="8" ry="5" fill="#4ade80" stroke="#14532d" stroke-width="2"/>';
    }
    if (id === "red-crab") {
      return '<ellipse cx="40" cy="48" rx="24" ry="16" fill="#ef4444" stroke="#991b1b" stroke-width="3"/>' +
        '<circle cx="16" cy="28" r="9" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>' +
        '<circle cx="64" cy="28" r="9" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/>' +
        '<circle cx="32" cy="44" r="3" fill="#1e293b"/><circle cx="48" cy="44" r="3" fill="#1e293b"/>' +
        '<path d="M34 54 Q40 59 46 54" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>';
    }
    if (id === "pink-shell") {
      return '<path d="M40 16 Q68 22 64 56 L40 68 L16 56 Q12 22 40 16 Z" fill="#f472b6" stroke="#be185d" stroke-width="3"/>' +
        '<line x1="40" y1="16" x2="40" y2="66" stroke="#fbcfe8" stroke-width="3"/>' +
        '<line x1="28" y1="22" x2="34" y2="64" stroke="#fbcfe8" stroke-width="2.5"/>' +
        '<line x1="52" y1="22" x2="46" y2="64" stroke="#fbcfe8" stroke-width="2.5"/>';
    }
    if (id === "orange-starfish") {
      return '<polygon points="40,8 49,30 72,32 54,47 60,70 40,57 20,70 26,47 8,32 31,30" fill="#f97316" stroke="#9a3412" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="40" cy="42" r="5" fill="#fed7aa"/>';
    }
    if (id === "purple-rocket") {
      return '<path d="M40 8 Q58 26 56 54 L24 54 Q22 26 40 8 Z" fill="#9333ea" stroke="#581c87" stroke-width="3"/>' +
        '<circle cx="40" cy="34" r="9" fill="#bae6fd" stroke="#581c87" stroke-width="2.5"/>' +
        '<polygon points="24,46 12,62 24,58" fill="#f43f5e"/>' +
        '<polygon points="56,46 68,62 56,58" fill="#f43f5e"/>' +
        '<polygon points="32,54 40,72 48,54" fill="#facc15"/>';
    }
    if (id === "blue-robot") {
      return '<line x1="40" y1="6" x2="40" y2="18" stroke="#1e3a8a" stroke-width="3"/>' +
        '<circle cx="40" cy="6" r="4" fill="#ef4444"/>' +
        '<rect x="20" y="18" width="40" height="24" rx="8" fill="#3b82f6" stroke="#1e3a8a" stroke-width="3"/>' +
        '<circle cx="31" cy="30" r="4" fill="#fde047"/><circle cx="49" cy="30" r="4" fill="#fde047"/>' +
        '<rect x="22" y="44" width="36" height="26" rx="6" fill="#60a5fa" stroke="#1e3a8a" stroke-width="3"/>' +
        '<rect x="32" y="52" width="16" height="10" rx="3" fill="#fde047"/>';
    }
    if (id === "brown-bear") {
      return '<circle cx="24" cy="20" r="9" fill="#b45309" stroke="#78350f" stroke-width="2.5"/>' +
        '<circle cx="56" cy="20" r="9" fill="#b45309" stroke="#78350f" stroke-width="2.5"/>' +
        '<circle cx="40" cy="32" r="18" fill="#d97706" stroke="#78350f" stroke-width="2.5"/>' +
        '<ellipse cx="40" cy="56" rx="20" ry="15" fill="#d97706" stroke="#78350f" stroke-width="2.5"/>' +
        '<circle cx="33" cy="30" r="2.8" fill="#1e293b"/><circle cx="47" cy="30" r="2.8" fill="#1e293b"/>' +
        '<ellipse cx="40" cy="37" rx="6" ry="4.5" fill="#fde68a"/>';
    }
    if (id === "red-bus") {
      return '<rect x="8" y="20" width="64" height="38" rx="8" fill="#ef4444" stroke="#991b1b" stroke-width="3"/>' +
        '<rect x="14" y="27" width="14" height="14" rx="3" fill="#bae6fd"/>' +
        '<rect x="33" y="27" width="14" height="14" rx="3" fill="#bae6fd"/>' +
        '<rect x="52" y="27" width="14" height="14" rx="3" fill="#bae6fd"/>' +
        '<circle cx="22" cy="60" r="9" fill="#1e293b"/><circle cx="58" cy="60" r="9" fill="#1e293b"/>';
    }
    if (id === "green-dino") {
      return '<ellipse cx="44" cy="50" rx="22" ry="16" fill="#22c55e" stroke="#166534" stroke-width="2.8"/>' +
        '<circle cx="26" cy="28" r="14" fill="#4ade80" stroke="#166534" stroke-width="2.8"/>' +
        '<circle cx="22" cy="25" r="2.8" fill="#1e293b"/>' +
        '<polygon points="36,16 42,24 34,26" fill="#facc15"/>' +
        '<polygon points="46,24 54,32 44,36" fill="#facc15"/>' +
        '<rect x="32" y="60" width="9" height="12" rx="4" fill="#22c55e" stroke="#166534" stroke-width="2"/>' +
        '<rect x="48" y="60" width="9" height="12" rx="4" fill="#22c55e" stroke="#166534" stroke-width="2"/>';
    }
    /* yellow-drum */
    return '<rect x="14" y="26" width="52" height="36" rx="8" fill="#facc15" stroke="#a16207" stroke-width="3"/>' +
      '<ellipse cx="40" cy="26" rx="26" ry="8" fill="#fef9c3" stroke="#a16207" stroke-width="3"/>' +
      '<path d="M16 44 L28 60 L40 44 L52 60 L64 44" fill="none" stroke="#ef4444" stroke-width="4" stroke-linejoin="round"/>';
  }

  function roundStars(first, total) {
    if (total && first === total) return { stars: 1, note: EASY_NOTE };
    return { stars: 0, note: EASY_MISS };
  }

  function say(text, lang, chain) {
    if (!text || !HV.speech) return Promise.resolve(0);
    var job = HV.speech.speak(text, { lang: lang || "en", chain: !!chain });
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

  function voicePraise() {
    var voice = HV.engine && HV.engine.shouldVoicePraise && HV.engine.shouldVoicePraise();
    if (!voice) return "";
    var line = CHEERS[bag.cheer % CHEERS.length];
    bag.cheer += 1;
    return line;
  }

  var bag = {
    name: "mat-than",
    epoch: 0,
    talk: 0,
    cheer: 0,
    session: null,
    on: function () { return (location.hash || "").indexOf("#/mat-than/") === 0; },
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
    renderIf();
  }

  function begin() {
    bag.epoch += 1;
    bag.talk += 1;
    bag.session = {
      child: "gin",
      items: ROUNDS.slice(),
      index: 0,
      firsts: 0,
      total: ROUNDS.length,
      phase: "play",
      misses: 0,
      wiggle: "",
      banner: "",
      gen: 0,
      speaking: false,
      praiseLine: "",
      praiseSaid: false
    };
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    sayLines([{ text: current().prompt, lang: "en" }]);
  }

  function advance() {
    var s = bag.session;
    if (!s || s.speaking) return;
    s.gen += 1;
    s.index += 1;
    s.misses = 0;
    s.wiggle = "";
    s.banner = "";
    s.phase = "play";
    s.speaking = false;
    if (s.index >= s.items.length) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = s.award.stars ? CHEERS[bag.cheer % CHEERS.length] : "";
      if (s.praiseLine) bag.cheer += 1;
      if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("gin", "mat-than");
      renderIf();
      return;
    }
    renderIf();
    sayLines([{ text: current().prompt, lang: "en" }]);
  }

  function tapObject(itemId) {
    var s = bag.session;
    if (!s || s.phase !== "play" || s.speaking) return;
    var round = current();
    if (itemId !== round.target) {
      s.misses += 1;
      s.wiggle = itemId;
      renderIf();
      var e = bag.epoch;
      var gen = s.gen;
      setTimeout(function () {
        if (e !== bag.epoch || !bag.session || bag.session.gen !== gen || !bag.on()) return;
        if (bag.session.wiggle === itemId) {
          bag.session.wiggle = "";
          renderIf();
        }
      }, 420);
      return;
    }
    if (s.misses === 0) s.firsts += 1;
    var praise = s.index < s.total - 1 ? voicePraise() : "";
    s.phase = "cheer";
    s.speaking = true;
    s.wiggle = "";
    s.banner = praise || round.word;
    renderIf();
    var lines = [];
    if (praise) lines.push({ text: praise, lang: "en" });
    lines.push({ text: round.word, lang: "en" });
    var e2 = bag.epoch;
    var gen2 = s.gen;
    afterSound(HV.audio && HV.audio.correct, function () {
      if (e2 !== bag.epoch || !bag.session || bag.session.gen !== gen2) return;
      sayLines(lines).then(unlockIf);
    });
  }

  function hear() {
    var s = bag.session;
    if (!s || s.phase === "done") return;
    var r = current();
    var text = s.phase === "cheer" ? r.word : r.prompt;
    sayLines([{ text: text, lang: "en" }]).then(unlockIf);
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
    var scene = SCENES[round.scene];
    var cheer = s.phase === "cheer";
    var root = el("section", {
      class: "play stage spy-play",
      "data-activity": "mat-than",
      "data-phase": s.phase,
      "data-scene": round.scene,
      "data-q": String(s.index + 1),
      "data-speaking": s.speaking ? "1" : "0"
    });
    root.appendChild(topbar("Mắt thần siêu anh hùng", "Câu " + (s.index + 1) + " / " + s.total));

    var promptRow = el("div", { class: "spy-prompt-row" }, [
      el("button", {
        class: "spy-hear-btn",
        "aria-label": "Nghe lại",
        onClick: hear
      }, [
        el("span", { class: "spy-hear-icon", text: "🔊" })
      ]),
      el("p", { class: "prompt spy-prompt", text: cheer ? round.word : round.prompt })
    ]);
    root.appendChild(promptRow);

    var board = el("div", { class: "spy-board" + (cheer ? " is-cheer" : "") });
    var bgWrap = el("div", { class: "spy-bg", "aria-hidden": "true" });
    bgWrap.innerHTML = '<svg viewBox="0 0 480 320" preserveAspectRatio="none">' + scene.bg() + '</svg>';
    board.appendChild(bgWrap);

    scene.items.forEach(function (item) {
      var isTarget = item.id === round.target;
      var cls = "spy-obj" +
        (s.wiggle === item.id ? " is-wiggle" : "") +
        (cheer && isTarget ? " is-found" : "") +
        (cheer && !isTarget ? " is-dim" : "");
      var btn = el("button", {
        class: cls,
        "data-item": item.id,
        "aria-label": item.label,
        disabled: cheer,
        onClick: function () { tapObject(item.id); }
      });
      btn.style.left = item.x + "%";
      btn.style.top = item.y + "%";
      btn.style.width = item.w + "%";
      btn.style.height = item.h + "%";
      btn.innerHTML = '<svg viewBox="0 0 80 80" aria-hidden="true">' + itemSvg(item.id) + '</svg>';
      board.appendChild(btn);
    });

    if (cheer) {
      var beam = el("div", { class: "spy-celebrate", "aria-hidden": "true" }, [
        el("span", { class: "spy-hero", text: "🦸‍♂️" }),
        el("span", { class: "spy-spark", text: "✨" })
      ]);
      board.appendChild(beam);
    }

    root.appendChild(board);

    if (!cheer) {
      root.appendChild(el("p", { class: "fine spy-help", text: HELP }));
    } else {
      if (s.banner && s.banner !== round.word) {
        root.appendChild(el("p", { class: "tan-banner", role: "status", text: s.banner }));
      }
      root.appendChild(el("button", {
        class: "btn btn-primary spy-next",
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
      class: "play spy-done",
      "data-activity": "mat-than",
      "data-phase": "done",
      "data-stars": String(award.stars)
    });
    root.appendChild(topbar("Xong bài rồi", ""));
    var frame = el("div", { class: "result-photo is-gin" });
    frame.appendChild(el("span", { class: "spark spark-a", text: "⚡" }));
    frame.appendChild(el("img", { class: "avatar", src: "assets/kids/gin.webp", alt: "" }));
    frame.appendChild(el("span", { class: "deco-hero", text: "🦸‍♂️" }));
    var cast = el("div", { class: "result-art" });
    cast.appendChild(frame);
    if (HV.art && HV.art.hero) cast.appendChild(HV.art.hero());
    root.appendChild(cast);
    var copy = el("div", { class: "result-copy" });
    copy.appendChild(el("h2", { text: s.praiseLine || "Great job, superhero!" }));
    copy.appendChild(el("p", { class: "lede", text: "Đúng ngay lần đầu " + s.firsts + " / " + s.total + " câu." }));
    var starsEl = el("p", { class: "result-stars" });
    for (var i = 0; i < award.stars; i++) starsEl.appendChild(el("span", { text: "⭐" }));
    if (!award.stars) starsEl.textContent = "Thử lại lần nữa nhé!";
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
      var line = s.praiseLine || "Great job!";
      afterSound(HV.audio && HV.audio.fanfare, function () {
        sayLines([{ text: line, lang: "en" }]);
      });
    }
    return root;
  }

  function played(child, id) {
    return HV.fresh && HV.fresh.done(child, id);
  }

  function card(child) {
    if (child !== "gin") return null;
    var done = played(child, "mat-than");
    return el("button", {
      class: "week-card spy-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/mat-than/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "🔎" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Mắt thần siêu anh hùng" }),
      el("p", { text: "10 câu · I Spy!" })
    ]);
  }

  function lesson(child) {
    if (child !== "gin") return null;
    var done = played(child, "mat-than");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/mat-than/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "🔎" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Mắt thần siêu anh hùng — I Spy!" }),
        el("small", { text: "Nghe tiếng Anh và tìm đồ vật trong tranh" })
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
        el("div", { class: "top-title" }, [el("strong", { text: "Mắt thần siêu anh hùng" })])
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
    var en = CHEERS.slice();
    ROUNDS.forEach(function (r) {
      en.push(r.prompt);
      en.push(r.word);
    });
    return { rounds: ROUNDS.length, viLines: [], enLines: en };
  }

  HV.matThan = {
    card: card,
    lesson: lesson,
    view: view,
    leave: function () { bag.leave(); },
    audit: audit
  };
})(window.HV = window.HV || {});
