(function (HV) {
  "use strict";

  /* Biểu đồ tranh của Elsa. Mon sorts pictures into columns, then answers
     ten questions. Stars stay on the finish screen.
     This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var KINDS = [
    { id: "tuyet", name: "Bông tuyết" },
    { id: "xuong", name: "Xương" },
    { id: "hoa", name: "Bông hoa" },
    { id: "sao", name: "Ngôi sao" },
    { id: "vuong", name: "Vương miện" },
    { id: "ky", name: "Kỳ lân" }
  ];

  /* Counts stay inside 10. Three different counts so most and fewest are clear. */
  var CHARTS = [
    { kinds: [0, 1, 2], counts: [2, 5, 3] },
    { kinds: [3, 4, 5], counts: [6, 2, 4] },
    { kinds: [0, 2, 4], counts: [4, 5, 3] },
    { kinds: [1, 3, 5], counts: [3, 6, 2] },
    { kinds: [0, 1, 5], counts: [5, 2, 4] },
    { kinds: [2, 3, 4], counts: [3, 5, 2] },
    { kinds: [0, 4, 5], counts: [5, 3, 2] },
    { kinds: [1, 2, 3], counts: [2, 6, 4] },
    { kinds: [0, 3, 5], counts: [9, 2, 3] },
    { kinds: [1, 4, 2], counts: [8, 3, 2] },
    { kinds: [5, 0, 3], counts: [3, 5, 4] },
    { kinds: [4, 1, 2], counts: [2, 4, 5] }
  ];

  var SORT = "Chạm hoặc kéo mỗi cái vào cột của nó.";
  var SORTED = "Xếp xong rồi.";
  var STAR_NOTE = "Nhiều sao ×2 vì bài này khó hơn.";

  var ART = {
    tuyet: '<svg viewBox="0 0 64 64"><g fill="none" stroke="#3d93d8" stroke-width="4" stroke-linecap="round"><path d="M32 8v48M12 20l40 24M52 20L12 44"/><path d="M32 16l-5-6M32 16l5-6M32 48l-5 6M32 48l5 6M18 26l-6-2M46 38l6 2M46 26l6-2M18 38l-6 2"/></g><circle cx="32" cy="32" r="4" fill="#7ec8e3"/></svg>',
    xuong: '<svg viewBox="0 0 64 64"><g fill="#f6e7c1" stroke="#d9a441" stroke-width="3"><circle cx="16" cy="22" r="8"/><circle cx="16" cy="42" r="8"/><circle cx="48" cy="22" r="8"/><circle cx="48" cy="42" r="8"/><rect x="18" y="26" width="28" height="12" rx="6"/></g></svg>',
    hoa: '<svg viewBox="0 0 64 64"><circle cx="32" cy="16" r="8" fill="#fb7185"/><circle cx="48" cy="28" r="8" fill="#f472b6"/><circle cx="42" cy="46" r="8" fill="#fb7185"/><circle cx="22" cy="46" r="8" fill="#f9a8d4"/><circle cx="16" cy="28" r="8" fill="#fb7185"/><circle cx="32" cy="32" r="7" fill="#f6d56a"/></svg>',
    sao: '<svg viewBox="0 0 64 64"><path d="M32 6l7 16 17 2-13 11 4 17-15-9-15 9 4-17L8 24l17-2z" fill="#f6d56a" stroke="#e0a04a" stroke-width="3" stroke-linejoin="round"/></svg>',
    vuong: '<svg viewBox="0 0 64 64"><path d="M8 46L16 20l16 12 16-12 8 26z" fill="#f6d56a" stroke="#e0a04a" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="46" width="48" height="8" rx="3" fill="#f2c14e"/><circle cx="16" cy="24" r="3" fill="#7ec8e3"/><circle cx="32" cy="30" r="3" fill="#fb7185"/><circle cx="48" cy="24" r="3" fill="#7ec8e3"/></svg>',
    ky: '<svg viewBox="0 0 64 64"><path d="M34 28l8-18 3 16" fill="#f6d56a" stroke="#e0a04a" stroke-width="2" stroke-linejoin="round"/><ellipse cx="30" cy="36" rx="16" ry="13" fill="#f4fbff" stroke="#7ec8e3" stroke-width="3"/><circle cx="38" cy="34" r="2.2" fill="#1d4e89"/><path d="M44 38h12" stroke="#f9a8d4" stroke-width="3" stroke-linecap="round"/><path d="M16 28c-8 2-10 12-2 14 2-6 4-10 2-14z" fill="#c4b5fd"/><path d="M18 46c6 8 22 10 32-2" fill="none" stroke="#c4b5fd" stroke-width="4" stroke-linecap="round"/></svg>'
  };

  function kindById(id) {
    for (var i = 0; i < KINDS.length; i++) if (KINDS[i].id === id) return KINDS[i];
    return KINDS[0];
  }

  function icon(id, className) {
    var node = document.createElement("span");
    node.className = "pic-icon " + (className || "");
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = ART[id] || ART.sao;
    return node;
  }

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
    return HV.engine.praise("mon", "vi") || "";
  }

  function seededShuffle(list, seed) {
    var a = list.slice();
    var s = Math.abs(Number(seed) || 1) % 233280;
    if (!s) s = 1;
    for (var i = a.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      var j = s % (i + 1);
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function numberChoices(answer, seed) {
    var near = [];
    for (var n = 1; n <= 18; n++) if (n !== answer) near.push(n);
    near.sort(function (a, b) {
      var da = Math.abs(a - answer);
      var db = Math.abs(b - answer);
      if (da !== db) return da - db;
      return a - b;
    });
    return seededShuffle([answer, near[0], near[1]], seed).map(function (n) {
      return { id: String(n), label: String(n) };
    });
  }

  function kindChoices(cols, seed) {
    return seededShuffle(cols.map(function (col) { return col.kind; }), seed).map(function (kind) {
      return { id: kind.id, label: kind.name };
    });
  }

  function moreQ(hi, lo, seed) {
    var diff = hi.count - lo.count;
    return {
      type: "more",
      prompt: hi.kind.name + " nhiều hơn " + lo.kind.name + " mấy cái?",
      explain: hi.kind.name + " có " + hi.count + ". " + lo.kind.name + " có " + lo.count + ". " + hi.count + " trừ " + lo.count + " bằng " + diff + ".",
      answer: String(diff),
      choices: numberChoices(diff, seed)
    };
  }

  function totalQ(a, b, seed) {
    var sum = a.count + b.count;
    return {
      type: "total",
      prompt: a.kind.name + " và " + b.kind.name + " có tất cả bao nhiêu?",
      explain: a.kind.name + " có " + a.count + ". " + b.kind.name + " có " + b.count + ". " + a.count + " cộng " + b.count + " bằng " + sum + ".",
      answer: String(sum),
      choices: numberChoices(sum, seed)
    };
  }

  function makeQuestions(cols, seed) {
    var ranked = cols.slice().sort(function (a, b) {
      return b.count - a.count || (a.kind.id < b.kind.id ? -1 : 1);
    });
    var hi = ranked[0];
    var mid = ranked[1];
    var lo = ranked[2];
    var list = [
      {
        type: "most",
        prompt: "Cột nào nhiều nhất?",
        explain: hi.kind.name + " có " + hi.count + ". " + hi.kind.name + " nhiều nhất.",
        answer: hi.kind.id,
        choices: kindChoices(cols, seed)
      },
      {
        type: "fewest",
        prompt: "Cột nào ít nhất?",
        explain: lo.kind.name + " có " + lo.count + ". " + lo.kind.name + " ít nhất.",
        answer: lo.kind.id,
        choices: kindChoices(cols, seed + 3)
      },
      moreQ(hi, lo, seed + 5),
      totalQ(hi, mid, seed + 7)
    ];
    if (seed % 2 === 0) list.push(moreQ(mid, lo, seed + 9));
    else list.push(totalQ(hi, lo, seed + 11));
    return list;
  }

  function makeChart(spec, seed) {
    var cols = spec.kinds.map(function (ki, i) {
      return { kind: KINDS[ki], count: spec.counts[i] };
    });
    var items = [];
    cols.forEach(function (col) {
      for (var n = 0; n < col.count; n++) items.push({ id: col.kind.id + "-" + n, kind: col.kind.id });
    });
    return {
      cols: cols,
      items: seededShuffle(items, seed + 17),
      questions: makeQuestions(cols, seed)
    };
  }

  function buildRound(seed) {
    var n = Math.abs(Number(seed) || 0) % 6;
    var charts = [makeChart(CHARTS[n * 2], n * 2 + 1), makeChart(CHARTS[n * 2 + 1], n * 2 + 2)];
    var questions = charts[0].questions.concat(charts[1].questions);
    return { charts: charts, questions: questions };
  }

  var bag = {
    name: "bieu-do",
    epoch: 0,
    talk: 0,
    session: null,
    cursor: null,
    drag: null,
    on: function () { return (location.hash || "").indexOf("#/bieu-do/") === 0; },
    leave: function (hash) {
      this.epoch += 1;
      this.talk += 1;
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

  function currentChart() {
    var s = bag.session;
    return s.round.charts[s.qIndex < 5 ? 0 : 1];
  }

  function currentQ() {
    return bag.session.round.questions[bag.session.qIndex];
  }

  function clearGhost() {
    var old = document.querySelector(".pic-ghost");
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function showGhost(kind, x, y) {
    var ghost = document.querySelector(".pic-ghost");
    if (!ghost) {
      ghost = document.createElement("div");
      ghost.className = "pic-ghost";
      ghost.setAttribute("aria-hidden", "true");
      document.body.appendChild(ghost);
    }
    ghost.innerHTML = "";
    ghost.appendChild(icon(kind));
    ghost.style.left = x + "px";
    ghost.style.top = y + "px";
  }

  function begin(advance) {
    if (bag.cursor == null) bag.cursor = dayNumber() % 6;
    else if (advance) bag.cursor = (bag.cursor + 1) % 6;
    var round = buildRound(bag.cursor);
    bag.epoch += 1;
    bag.talk += 1;
    clearGhost();
    bag.session = {
      child: "mon",
      round: round,
      qIndex: 0,
      firsts: 0,
      total: round.questions.length,
      phase: "sort",
      attempts: 0,
      order: [],
      picked: "",
      wiggle: "",
      banner: "",
      explain: "",
      gen: 0,
      praiseLine: "",
      praiseSaid: false
    };
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    sayLines([{ text: SORT, lang: "vi" }]);
  }

  function finish() {
    var s = bag.session;
    s.phase = "done";
    s.award = roundStars(s.firsts, s.total);
    s.praiseLine = s.award.stars && HV.engine && HV.engine.praise ? HV.engine.praise("mon", "vi") : "";
    if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("mon", "bieu-do");
    renderIf();
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    s.gen += 1;
    s.qIndex += 1;
    s.attempts = 0;
    s.wiggle = "";
    s.picked = "";
    s.banner = "";
    s.explain = "";
    if (s.qIndex >= s.total) {
      finish();
      return;
    }
    if (s.qIndex % 5 === 0) {
      s.phase = "sort";
      s.order = [];
      renderIf();
      sayLines([{ text: SORT, lang: "vi" }]);
      return;
    }
    s.phase = "ask";
    renderIf();
    sayLines([{ text: currentQ().prompt, lang: "vi" }]);
  }

  function placedKind(kind) {
    var chart = currentChart();
    return bag.session.order.filter(function (id) {
      var item = chart.items.filter(function (it) { return it.id === id; })[0];
      return item && item.kind === kind;
    });
  }

  function place(itemId, colKind) {
    var s = bag.session;
    if (!s || s.phase !== "sort") return;
    var chart = currentChart();
    var item = chart.items.filter(function (it) { return it.id === itemId; })[0];
    if (!item || s.order.indexOf(itemId) >= 0) return;
    if (item.kind !== colKind) {
      s.wiggle = colKind;
      renderIf();
      return;
    }
    s.order.push(itemId);
    s.picked = "";
    s.wiggle = "";
    if (s.order.length >= chart.items.length) {
      s.gen += 1;
      s.phase = "ask";
      s.attempts = 0;
      renderIf();
      var q = currentQ();
      var gen = s.gen;
      afterSound(HV.audio && HV.audio.correct, function () {
        if (!bag.session || bag.session.gen !== gen || bag.session.phase !== "ask") return;
        sayLines([
          { text: SORTED, lang: "vi" },
          { text: q.prompt, lang: "vi" }
        ]);
      });
      return;
    }
    if (HV.audio && HV.audio.correct) HV.audio.correct();
    renderIf();
  }

  function startDrag(ev, itemId) {
    var s = bag.session;
    if (!s || s.phase !== "sort") return;
    if (ev.button != null && ev.button !== 0) return;
    if (s.order.indexOf(itemId) >= 0) return;
    ev.preventDefault();
    var item = currentChart().items.filter(function (it) { return it.id === itemId; })[0];
    if (!item) return;
    bag.drag = { id: itemId, kind: item.kind, x: ev.clientX, y: ev.clientY, pid: ev.pointerId, moved: false };
    function move(e) {
      if (!bag.drag || e.pointerId !== bag.drag.pid) return;
      if (Math.abs(e.clientX - bag.drag.x) + Math.abs(e.clientY - bag.drag.y) > 10) {
        bag.drag.moved = true;
        showGhost(bag.drag.kind, e.clientX, e.clientY);
      }
    }
    function up(e) {
      if (!bag.drag || e.pointerId !== bag.drag.pid) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      var moved = bag.drag.moved;
      var id = bag.drag.id;
      bag.drag = null;
      clearGhost();
      if (!bag.session || bag.session.phase !== "sort") return;
      if (moved) {
        var hit = document.elementFromPoint(e.clientX, e.clientY);
        var col = hit && hit.closest ? hit.closest("[data-col]") : null;
        if (col) place(id, col.getAttribute("data-col"));
        return;
      }
      bag.session.picked = bag.session.picked === id ? "" : id;
      bag.session.wiggle = "";
      renderIf();
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  function answer(id) {
    var s = bag.session;
    if (!s || s.phase !== "ask") return;
    var q = currentQ();
    if (id !== q.answer) {
      s.attempts += 1;
      s.wiggle = id;
      renderIf();
      return;
    }
    if (s.attempts === 0) s.firsts += 1;
    s.phase = "explain";
    s.wiggle = "";
    var praise = s.qIndex < s.total - 1 ? voicePraise() : "";
    s.banner = praise;
    s.explain = q.explain;
    renderIf();
    var lines = [];
    if (praise) lines.push({ text: praise, lang: "vi" });
    lines.push({ text: q.explain, lang: "vi" });
    afterSound(HV.audio && HV.audio.correct, function () { sayLines(lines); });
  }

  function hear() {
    var s = bag.session;
    if (!s) return;
    if (s.phase === "sort") sayLines([{ text: SORT, lang: "vi" }]);
    else if (s.phase === "explain") sayLines([{ text: s.explain || currentQ().explain, lang: "vi" }]);
    else sayLines([{ text: currentQ().prompt, lang: "vi" }]);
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

  function columnNode(col) {
    var s = bag.session;
    var stack = placedKind(col.kind.id);
    var cls = "pic-col";
    if (stack.length) cls += " is-on";
    if (s.wiggle === col.kind.id && s.phase === "sort") cls += " is-wiggle";
    if (s.phase === "explain" && currentQ().answer === col.kind.id) cls += " is-answer";
    var node = el("button", {
      class: cls,
      "data-col": col.kind.id,
      "data-count": String(stack.length),
      "aria-label": col.kind.name,
      onClick: function () {
        if (!bag.session || bag.session.phase !== "sort" || !bag.session.picked) return;
        place(bag.session.picked, col.kind.id);
      }
    });
    var pile = el("span", { class: "pic-stack" });
    stack.forEach(function (id) { pile.appendChild(icon(col.kind.id, "pic-bit")); });
    node.appendChild(pile);
    node.appendChild(el("span", { class: "pic-axis" }, [
      icon(col.kind.id, "pic-axis-icon"),
      el("small", { text: col.kind.name })
    ]));
    return node;
  }

  function playView() {
    var s = bag.session;
    var chart = currentChart();
    var sorting = s.phase === "sort";
    var q = sorting ? null : currentQ();
    var sub = sorting
      ? ("Xếp biểu đồ " + (s.qIndex < 5 ? 1 : 2) + "/2")
      : ("Câu " + (s.qIndex + 1) + "/" + s.total);
    var root = el("section", {
      class: "play stage pic-play",
      "data-activity": "bieu-do",
      "data-phase": s.phase,
      "data-q": String(sorting ? 0 : s.qIndex + 1),
      "data-type": q ? q.type : "sort"
    });
    root.appendChild(topbar("Biểu đồ tranh", sub, hear));
    root.appendChild(el("p", {
      class: "prompt pic-prompt",
      text: sorting ? SORT : q.prompt
    }));
    if (s.banner) root.appendChild(el("p", { class: "tan-banner", role: "status", text: s.banner }));
    if (sorting) {
      var tray = el("div", { class: "pic-tray" });
      chart.items.forEach(function (item) {
        if (s.order.indexOf(item.id) >= 0) return;
        var cls = "pic-piece";
        if (s.picked === item.id) cls += " is-picked";
        tray.appendChild(el("button", {
          class: cls,
          "data-item": item.id,
          "data-kind": item.kind,
          "aria-label": kindById(item.kind).name,
          onPointerdown: function (ev) { startDrag(ev, item.id); }
        }, [icon(item.kind)]));
      });
      root.appendChild(tray);
    }
    var board = el("div", { class: "pic-board" });
    chart.cols.forEach(function (col) { board.appendChild(columnNode(col)); });
    root.appendChild(board);
    if (s.phase === "explain") {
      root.appendChild(el("p", { class: "pic-explain", text: s.explain || q.explain }));
      root.appendChild(el("button", {
        class: "btn btn-primary pic-next",
        text: s.qIndex >= s.total - 1 ? "Xem sao" : "Tiếp tục",
        onClick: function () { advance(); }
      }));
    } else if (s.phase === "ask") {
      var row = el("div", { class: "pic-choices" });
      q.choices.forEach(function (choice) {
        var cls = "choice pic-choice";
        if (s.wiggle === choice.id) cls += " is-wiggle";
        var kids = [];
        if (ART[choice.id]) kids.push(icon(choice.id, "pic-choice-icon"));
        kids.push(el("span", { class: "pic-choice-label", text: choice.label }));
        row.appendChild(el("button", {
          class: cls,
          "data-choice": choice.id,
          "data-correct": choice.id === q.answer ? "1" : "0",
          "aria-label": choice.label,
          onClick: function () { answer(choice.id); }
        }, kids));
      });
      root.appendChild(row);
    }
    return root;
  }

  function doneView() {
    var s = bag.session;
    var award = s.award || roundStars(s.firsts, s.total);
    var root = el("section", { class: "play pic-done", "data-activity": "bieu-do", "data-phase": "done" });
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
          begin(true);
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
    if (child !== "mon") return null;
    var done = played(child, "bieu-do");
    return el("button", {
      class: "week-card pic-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/bieu-do/mon",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "📊" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Biểu đồ tranh của Elsa" }),
      el("p", { text: "10 câu · xếp rồi so" })
    ]);
  }

  function lesson(child) {
    if (child !== "mon") return null;
    var done = played(child, "bieu-do");
    return el("button", {
      class: "ex-card" + (done ? " is-played" : " is-new"),
      "data-go": "#/bieu-do/mon",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: "📊" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Biểu đồ tranh của Elsa" }),
        el("small", { text: "Xếp tuyết, xương, hoa rồi so" })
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
        el("div", { class: "top-title" }, [el("strong", { text: "Biểu đồ tranh" })])
      ]));
      bounce.appendChild(el("p", { class: "lede", text: "Bài này dành cho Mon." }));
      return bounce;
    }
    if (bag.session && bag.session.child !== "mon") {
      bag.epoch += 1;
      bag.session = null;
    }
    if (!bag.session) begin(false);
    if (bag.session.phase === "done") return doneView();
    return playView();
  }

  function audit() {
    var problems = [];
    for (var seed = 0; seed < 6; seed++) {
      var round = buildRound(seed);
      if (round.questions.length !== 10) problems.push("len " + seed);
      if (round.charts.length !== 2) problems.push("charts " + seed);
      var types = {};
      round.questions.forEach(function (q, index) {
        if (!q.prompt || !q.explain) problems.push("text " + seed + " " + index);
        if (!q.choices || q.choices.length !== 3) problems.push("ch " + seed + " " + index);
        var correct = q.choices.filter(function (c) { return c.id === q.answer; });
        if (correct.length !== 1) problems.push("ans " + seed + " " + index);
        var seen = {};
        q.choices.forEach(function (c) {
          if (seen[c.id]) problems.push("dup choice " + c.id);
          seen[c.id] = true;
          if (q.type === "more" || q.type === "total") {
            var n = Number(c.id);
            if (!(n >= 1 && n <= 18)) problems.push("num " + c.id);
          }
        });
        types[q.type] = true;
        if (q.type === "most" || q.type === "fewest") {
          if (q.explain.indexOf(kindById(q.answer).name) < 0) problems.push("name " + seed);
        } else if (q.explain.indexOf("bằng " + q.answer + ".") < 0) {
          problems.push("math " + seed + " " + q.explain);
        }
      });
      ["most", "fewest", "more", "total"].forEach(function (type) {
        if (!types[type]) problems.push("type " + type + " " + seed);
      });
      round.charts.forEach(function (chart, ci) {
        if (chart.items.length > 14) problems.push("tray " + seed + " " + ci);
        var counts = {};
        chart.cols.forEach(function (col) {
          if (col.count < 1 || col.count > 10) problems.push("count " + col.count);
          if (counts[col.count]) problems.push("tie " + seed + " " + ci);
          counts[col.count] = true;
        });
        var expect = chart.cols.reduce(function (sum, col) { return sum + col.count; }, 0);
        if (chart.items.length !== expect) problems.push("items " + seed);
        var ids = {};
        chart.items.forEach(function (item) {
          if (ids[item.id]) problems.push("item " + item.id);
          ids[item.id] = true;
        });
      });
    }
    var joined = CHARTS.map(function (spec) { return spec.kinds.join(","); }).join("|");
    if (joined.indexOf("0") < 0 || joined.indexOf("1") < 0 || joined.indexOf("2") < 0) problems.push("theme");
    return problems;
  }

  function lines() {
    var out = [SORT, SORTED, STAR_NOTE, "Đúng lần đầu không trên mười câu."];
    for (var seed = 0; seed < 6; seed++) {
      buildRound(seed).questions.forEach(function (q) {
        out.push(q.prompt);
        out.push(q.explain);
      });
    }
    var seen = {};
    return out.filter(function (line) {
      if (!line || seen[line]) return false;
      seen[line] = true;
      return true;
    });
  }

  HV.graph = {
    card: card,
    lesson: lesson,
    view: view,
    audit: audit,
    lines: lines,
    build: buildRound
  };
})(globalThis.HV = globalThis.HV || {});
