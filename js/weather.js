(function (HV) {
  "use strict";

  /* Hôm nay trời thế nào? Gin hears the weather and taps the picture.
     Some questions ask for Pom's umbrella, coat, or sunglasses.
     The puppy is Pom. Stars stay on the finish screen.
     This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var WEATHER = [
    { id: "sunny", say: "It's sunny!", label: "Sunny" },
    { id: "rainy", say: "It's rainy!", label: "Rainy" },
    { id: "snowy", say: "It's snowy!", label: "Snowy" },
    { id: "windy", say: "It's windy!", label: "Windy" },
    { id: "cloudy", say: "It's cloudy!", label: "Cloudy" }
  ];

  var GEAR = [
    { id: "umbrella", say: "Umbrella!", label: "Umbrella" },
    { id: "coat", say: "Coat!", label: "Coat" },
    { id: "sunglasses", say: "Sunglasses!", label: "Sunglasses" }
  ];

  var GEAR_PLAN = [
    { gear: "umbrella", weather: "rainy", who: "pom" },
    { gear: "coat", weather: "snowy", who: "hero" },
    { gear: "sunglasses", weather: "sunny", who: "pom" },
    { gear: "coat", weather: "windy", who: "hero" }
  ];

  var INTRO = "Nghe trời rồi chạm tranh.";
  var POM_LINE = "Pick for Pom!";
  var HERO_LINE = "Pick for the superhero!";

  var ART = {
    sunny: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="12" fill="#f6d56a" stroke="#e0a04a" stroke-width="3"/><g stroke="#f2c14e" stroke-width="4" stroke-linecap="round"><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13 13l6 6M45 45l6 6M51 13l-6 6M19 45l-6 6"/></g></svg>',
    rainy: '<svg viewBox="0 0 64 64"><ellipse cx="34" cy="28" rx="16" ry="10" fill="#dbeafe" stroke="#7ec8e3" stroke-width="3"/><circle cx="24" cy="30" r="10" fill="#e0f2fe" stroke="#7ec8e3" stroke-width="3"/><circle cx="42" cy="28" r="11" fill="#f4fbff" stroke="#7ec8e3" stroke-width="3"/><g stroke="#3d93d8" stroke-width="3" stroke-linecap="round"><path d="M22 46l-4 8M32 46l-4 8M42 46l-4 8"/></g></svg>',
    snowy: '<svg viewBox="0 0 64 64"><ellipse cx="34" cy="26" rx="16" ry="10" fill="#f4fbff" stroke="#9ec5e8" stroke-width="3"/><circle cx="24" cy="28" r="10" fill="#e0f2fe" stroke="#9ec5e8" stroke-width="3"/><circle cx="42" cy="26" r="11" fill="#fff" stroke="#9ec5e8" stroke-width="3"/><g fill="#7ec8e3"><path d="M20 48l2 4-2 4M32 46l2 4-2 4M44 48l2 4-2 4"/></g><g stroke="#3d93d8" stroke-width="2" stroke-linecap="round"><path d="M18 46v8M32 44v8M46 46v8M16 50h6M30 48h6M44 50h6"/></g></svg>',
    windy: '<svg viewBox="0 0 64 64"><g fill="none" stroke-width="4" stroke-linecap="round"><path d="M8 22h32a8 8 0 1 0-2-6" stroke="#7ec8e3"/><path d="M8 34h40a8 8 0 1 1-2 6" stroke="#3d93d8"/><path d="M8 46h24a6 6 0 1 0-2-4" stroke="#f2c14e"/></g></svg>',
    cloudy: '<svg viewBox="0 0 64 64"><ellipse cx="34" cy="36" rx="18" ry="12" fill="#e8eef6" stroke="#9aa8bc" stroke-width="3"/><circle cx="24" cy="36" r="12" fill="#f4f7fb" stroke="#9aa8bc" stroke-width="3"/><circle cx="42" cy="34" r="13" fill="#fff" stroke="#9aa8bc" stroke-width="3"/></svg>',
    umbrella: '<svg viewBox="0 0 64 64"><path d="M8 32c0-14 10-22 24-22s24 8 24 22z" fill="#3d93d8"/><path d="M8 32h48" stroke="#1d4e89" stroke-width="3"/><path d="M32 32v16" stroke="#1d4e89" stroke-width="4" stroke-linecap="round"/><path d="M32 48c8 0 10 8 4 8" fill="none" stroke="#1d4e89" stroke-width="4" stroke-linecap="round"/><path d="M32 10v8" stroke="#f6d56a" stroke-width="3"/></svg>',
    coat: '<svg viewBox="0 0 64 64"><path d="M24 12l8 8 8-8 12 12-8 6v24H20V30l-8-6z" fill="#fb7185" stroke="#9f1239" stroke-width="3" stroke-linejoin="round"/><path d="M28 22v28M36 22v28" stroke="#9f1239" stroke-width="2"/><circle cx="32" cy="18" r="3" fill="#f6d56a"/></svg>',
    sunglasses: '<svg viewBox="0 0 64 64"><rect x="6" y="24" width="22" height="16" rx="6" fill="#1d4e89"/><rect x="36" y="24" width="22" height="16" rx="6" fill="#1d4e89"/><path d="M28 32h8M6 28H2M58 28h4" stroke="#1d4e89" stroke-width="4" stroke-linecap="round"/><path d="M10 28h14M40 28h14" stroke="#7ec8e3" stroke-width="2"/></svg>',
    hero: '<svg viewBox="0 0 64 64"><path d="M16 30l-8 22 14-6 10 14 10-14 14 6-8-22" fill="#ef4444"/><circle cx="32" cy="26" r="12" fill="#3d93d8"/><rect x="20" y="24" width="24" height="7" rx="3" fill="#f6d56a"/><circle cx="26" cy="27" r="2" fill="#1d4e89"/><circle cx="38" cy="27" r="2" fill="#1d4e89"/><path d="M32 34l3 8h-6z" fill="#f6d56a"/></svg>'
  };

  function picture(id) {
    var node = document.createElement("span");
    node.className = "sky-art";
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = ART[id] || ART.sunny;
    return node;
  }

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
    var mine = ++bag.talk;
    if (HV.speech && HV.speech.cancel && mine > 1) HV.speech.cancel();
    var list = (items || []).filter(function (item) { return item && item.text; });
    var job = Promise.resolve();
    list.forEach(function (item, index) {
      job = job.then(function () {
        if (mine !== bag.talk || !bag.session) return 0;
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

  function rotate(list, n) {
    var i = ((n % list.length) + list.length) % list.length;
    return list.slice(i).concat(list.slice(0, i));
  }

  function weatherById(id) {
    for (var i = 0; i < WEATHER.length; i++) if (WEATHER[i].id === id) return WEATHER[i];
    return WEATHER[0];
  }

  function gearById(id) {
    for (var i = 0; i < GEAR.length; i++) if (GEAR[i].id === id) return GEAR[i];
    return GEAR[0];
  }

  function buildRound(seed) {
    var n = Math.abs(Number(seed) || 0);
    var weatherQs = [];
    for (var i = 0; i < 6; i++) {
      var weather = WEATHER[(n + i) % WEATHER.length];
      var others = rotate(WEATHER.filter(function (item) { return item.id !== weather.id; }), n + i);
      var choices = rotate([weather, others[0], others[1]], n + i * 2);
      weatherQs.push({
        type: "weather",
        weather: weather,
        who: "",
        answer: weather.id,
        answerSay: weather.say,
        choices: choices,
        say: [weather.say]
      });
    }
    var gearQs = rotate(GEAR_PLAN, n).map(function (plan, index) {
      var weather = weatherById(plan.weather);
      var gear = gearById(plan.gear);
      var whoLine = plan.who === "pom" ? POM_LINE : HERO_LINE;
      return {
        type: "gear",
        weather: weather,
        who: plan.who,
        answer: gear.id,
        answerSay: gear.say,
        choices: rotate(GEAR, n + index + 1),
        say: [weather.say, whoLine]
      };
    });
    var all = weatherQs.concat(gearQs);
    var order = [0, 1, 6, 2, 3, 7, 4, 5, 8, 9];
    return order.map(function (index) { return all[index]; }).filter(Boolean);
  }

  var bag = {
    name: "bau-troi",
    epoch: 0,
    talk: 0,
    session: null,
    cursor: null,
    on: function () { return (location.hash || "").indexOf("#/bau-troi/") === 0; },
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

  function promptLines(extraIntro) {
    var lines = [];
    if (extraIntro) lines.push({ text: INTRO, lang: "vi" });
    current().say.forEach(function (text) { lines.push({ text: text, lang: "en" }); });
    return lines;
  }

  function speakAsk() {
    var s = bag.session;
    var intro = !s.intro;
    s.intro = true;
    sayLines(promptLines(intro));
  }

  function begin(advance) {
    if (bag.cursor == null) bag.cursor = dayNumber() % WEATHER.length;
    else if (advance) bag.cursor = (bag.cursor + 1) % WEATHER.length;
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
      intro: false,
      banner: "",
      wiggle: "",
      busy: false,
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
      if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("gin", "bau-troi");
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
      if (bag.session.phase !== "reveal") return;
      advance();
    }, wait);
  }

  function pick(id) {
    var s = bag.session;
    if (!s || s.phase !== "play" || s.busy) return;
    var q = current();
    if (id === q.answer) {
      s.busy = true;
      if (s.attempts === 0) s.firsts += 1;
      s.phase = "reveal";
      s.wiggle = "";
      var praise = s.index < s.total - 1 ? voicePraise() : "";
      s.banner = praise || q.answerSay;
      renderIf();
      var lines = [];
      if (praise) lines.push({ text: praise, lang: "en" });
      lines.push({ text: q.answerSay, lang: "en" });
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
      sayLines([{ text: "Thử lại nhé", lang: "vi" }].concat(q.say.map(function (text) {
        return { text: text, lang: "en" };
      })));
      return;
    }
    s.busy = true;
    s.phase = "reveal";
    s.banner = q.answerSay;
    renderIf();
    var genMiss = s.gen;
    sayLines([{ text: q.answerSay, lang: "en" }]).then(function () { later(genMiss, 1100); });
  }

  function whoArt(who) {
    if (who === "pom" && HV.art && HV.art.puppy) {
      var pup = HV.art.puppy();
      pup.classList.add("sky-pom");
      return pup;
    }
    return picture("hero");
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
      class: "play stage sky-play",
      "data-activity": "bau-troi",
      "data-phase": s.phase,
      "data-q": String(s.index + 1),
      "data-type": q.type,
      "data-weather": q.weather.id,
      "data-who": q.who || ""
    });
    root.appendChild(topbar("Hôm nay trời thế nào?", "Câu " + (s.index + 1) + "/" + s.total, function () {
      if (reveal) say(q.answerSay, "en");
      else sayLines(q.say.map(function (text) { return { text: text, lang: "en" }; }));
    }));
    root.appendChild(el("p", {
      class: "prompt sky-ask",
      text: q.say.join(" ")
    }));
    root.appendChild(el("button", {
      class: "sky-sound",
      text: q.weather.say,
      "aria-label": reveal ? q.answerSay : "Nghe lại",
      onClick: function () {
        if (!bag.session) return;
        if (bag.session.phase === "reveal") say(current().answerSay, "en");
        else sayLines(current().say.map(function (text) { return { text: text, lang: "en" }; }));
      }
    }));
    if (q.type === "gear") {
      root.appendChild(el("div", { class: "sky-who", "aria-label": q.who === "pom" ? "Pom" : "Superhero" }, [
        whoArt(q.who)
      ]));
    }
    if (s.banner) root.appendChild(el("p", { class: "tan-banner", role: "status", text: s.banner }));
    var row = el("div", { class: "sky-choices" });
    q.choices.forEach(function (choice) {
      var cls = "choice sky-choice";
      if (reveal && choice.id === q.answer) cls += " is-correct";
      if (s.wiggle === choice.id && choice.id !== q.answer) cls += " is-wiggle";
      row.appendChild(el("button", {
        class: cls,
        "data-choice": choice.id,
        "data-correct": choice.id === q.answer ? "1" : "0",
        "aria-label": choice.label,
        disabled: s.phase === "play" && !s.busy ? null : true,
        onClick: function () { pick(choice.id); }
      }, [picture(choice.id)]));
    });
    root.appendChild(row);
    return root;
  }

  function doneView() {
    var s = bag.session;
    var award = s.award || roundStars(s.firsts, s.total);
    var root = el("section", { class: "play sky-done", "data-activity": "bau-troi", "data-phase": "done" });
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
    var done = played(child, "bau-troi");
    return el("button", {
      class: "week-card sky-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/bau-troi/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "⛅" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Hôm nay trời thế nào?" }),
      el("p", { text: "10 câu · nắng mưa gió" })
    ]);
  }

  function lesson(child) {
    if (child !== "gin") return null;
    var done = played(child, "bau-troi");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/bau-troi/gin",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "⛅" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Hôm nay trời thế nào?" }),
        el("small", { text: "It's sunny · ô, áo, kính" })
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
        el("div", { class: "top-title" }, [el("strong", { text: "Hôm nay trời thế nào?" })])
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
    for (var seed = 0; seed < WEATHER.length; seed++) {
      var round = buildRound(seed);
      if (round.length !== 10) problems.push("len " + seed);
      var saw = { sunny: 0, rainy: 0, snowy: 0, windy: 0, cloudy: 0 };
      var gear = { umbrella: 0, coatSnow: 0, coatWind: 0, sunglasses: 0, pom: 0, hero: 0 };
      var weatherCount = 0;
      round.forEach(function (q) {
        if (!q.say || !q.say.length || !q.answerSay) problems.push("say " + seed);
        if (!q.choices || q.choices.length !== 3) problems.push("ch " + seed);
        var correct = q.choices.filter(function (c) { return c.id === q.answer; });
        if (correct.length !== 1) problems.push("ans " + seed + " " + q.answer);
        var seen = {};
        q.choices.forEach(function (c) {
          if (seen[c.id]) problems.push("dup " + c.id);
          seen[c.id] = true;
        });
        if (q.type === "weather") {
          weatherCount += 1;
          saw[q.weather.id] += 1;
          if (q.say.length !== 1 || q.say[0] !== q.weather.say) problems.push("wsay");
        } else if (q.type === "gear") {
          if (q.who === "pom") gear.pom += 1;
          if (q.who === "hero") gear.hero += 1;
          if (q.answer === "umbrella" && q.weather.id === "rainy") gear.umbrella += 1;
          if (q.answer === "sunglasses" && q.weather.id === "sunny") gear.sunglasses += 1;
          if (q.answer === "coat" && q.weather.id === "snowy") gear.coatSnow += 1;
          if (q.answer === "coat" && q.weather.id === "windy") gear.coatWind += 1;
          if (q.say[0] !== q.weather.say) problems.push("gsay");
        } else problems.push("type");
      });
      if (weatherCount !== 6) problems.push("wcount " + seed);
      WEATHER.forEach(function (item) {
        if (!saw[item.id]) problems.push("miss " + item.id + " " + seed);
      });
      if (!gear.umbrella || !gear.sunglasses || !gear.coatSnow || !gear.coatWind) problems.push("gear " + seed);
      if (!gear.pom || !gear.hero) problems.push("who " + seed);
    }
    return problems;
  }

  function lines() {
    var out = [
      INTRO,
      "Thử lại nhé",
      POM_LINE,
      HERO_LINE,
      "Bài dễ chỉ được 1 sao khi đúng hết cả bài.",
      "Bài dễ cần đúng hết mới có 1 sao."
    ];
    WEATHER.forEach(function (item) { out.push(item.say); });
    GEAR.forEach(function (item) { out.push(item.say); });
    var seen = {};
    return out.filter(function (line) {
      if (!line || seen[line]) return false;
      seen[line] = true;
      return true;
    });
  }

  HV.weather = {
    card: card,
    lesson: lesson,
    view: view,
    audit: audit,
    lines: lines,
    build: buildRound
  };
})(globalThis.HV = globalThis.HV || {});
