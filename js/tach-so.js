(function (HV) {
  "use strict";

  /* Ngôi nhà tách số. Mon splits snowflakes in Elsa's ice castle.
     Rounds 1–4 are any valid split. Rounds 5–10 ask for the missing part.
     Stars stay on the finish screen. This file does not write the sổ sao. */

  var U = HV.util;
  var el = U.el;

  var STAR_NOTE = "Nhiều sao ×2 vì bài này khó hơn.";
  var MOVE_HINT = "Chạm bông tuyết rồi chạm phòng.";
  var EMPTY_HINT = "Mỗi phòng cần ít nhất 1 bông tuyết.";
  var LEFT_HINT = "Còn bông tuyết chưa vào phòng.";
  var LOCKED_HINT = "Phòng này đã có sẵn. Hãy cho tuyết vào phòng bên kia.";

  var FREE_TOTALS = [5, 6, 7, 10];
  var BOND_TEN = [
    { total: 10, known: 1 },
    { total: 10, known: 4 },
    { total: 10, known: 7 },
    { total: 10, known: 9 }
  ];
  var FINALS = [
    { total: 12, known: 5 },
    { total: 15, known: 6 }
  ];

  function rotate(list, n) {
    var i = ((n % list.length) + list.length) % list.length;
    return list.slice(i).concat(list.slice(0, i));
  }

  function sideWord(side) {
    return side === "left" ? "trái" : "phải";
  }

  function otherSide(side) {
    return side === "left" ? "right" : "left";
  }

  function flake(id, locked, home) {
    return { id: id, locked: !!locked, home: home || "tray" };
  }

  function freeRound(total) {
    var flakes = [];
    var i;
    for (i = 0; i < total; i++) flakes.push(flake("f" + i, false, "tray"));
    return {
      mode: "free",
      total: total,
      known: 0,
      side: "",
      need: 0,
      open: "",
      prompt: "Tách " + total + " bông tuyết vào hai phòng.",
      flakes: flakes
    };
  }

  function missPrompt(total, known, side) {
    var other = otherSide(side);
    return "Nhà là " + total + ". Phòng " + sideWord(side) + " có " + known + ". Phòng " + sideWord(other) + " cần mấy bông tuyết?";
  }

  function missRound(total, known, side) {
    var open = otherSide(side);
    var need = total - known;
    var flakes = [];
    var i;
    for (i = 0; i < known; i++) flakes.push(flake("k" + i, true, side));
    for (i = 0; i < need + 2; i++) flakes.push(flake("f" + i, false, "tray"));
    return {
      mode: "miss",
      total: total,
      known: known,
      side: side,
      need: need,
      open: open,
      prompt: missPrompt(total, known, side),
      flakes: flakes
    };
  }

  function buildRound(seed) {
    var n = Math.abs(Number(seed) || 0);
    var side = n % 2 === 0 ? "left" : "right";
    var items = rotate(FREE_TOTALS, n).map(freeRound);
    rotate(BOND_TEN, n + 1).forEach(function (row) {
      items.push(missRound(row.total, row.known, side));
    });
    FINALS.forEach(function (row, index) {
      var flip = index === 0 ? side : otherSide(side);
      items.push(missRound(row.total, row.known, flip));
    });
    return items;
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

  var bag = {
    name: "tach-so",
    epoch: 0,
    talk: 0,
    session: null,
    cursor: null,
    drag: null,
    on: function () { return (location.hash || "").indexOf("#/tach-so/") === 0; },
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

  function placesOf(round) {
    var places = {};
    round.flakes.forEach(function (item) {
      places[item.id] = item.locked ? item.home : "tray";
    });
    return places;
  }

  function count(side) {
    var s = bag.session;
    var n = 0;
    current().flakes.forEach(function (item) {
      if (s.places[item.id] === side) n += 1;
    });
    return n;
  }

  function solved() {
    var s = bag.session;
    if (!s) return false;
    var round = current();
    var left = count("left");
    var right = count("right");
    if (left + right !== round.total) return false;
    if (left < 1 || right < 1) return false;
    if (round.mode === "miss") {
      var openCount = count(round.open);
      if (openCount !== round.need) return false;
      if (count(round.side) !== round.known) return false;
    }
    return true;
  }

  function eqSpeak(total, left, right) {
    return total + " bằng " + left + " cộng " + right + ".";
  }

  function hintText() {
    var s = bag.session;
    var round = current();
    if (round.mode === "free") {
      var placed = count("left") + count("right");
      if (placed < round.flakes.length) return LEFT_HINT;
      return EMPTY_HINT;
    }
    if (s.misses <= 1) {
      return "Nhà là " + round.total + ". Phòng " + sideWord(round.side) + " có " + round.known + ". Phòng kia cần bao nhiêu nữa?";
    }
    if (s.misses === 2) return round.known + " cộng mấy bằng " + round.total + "?";
    return round.total + " bằng " + round.known + " cộng " + round.need + ". Cho " + round.need + " bông tuyết vào phòng " + sideWord(round.open) + ".";
  }

  function clearHold() {
    var s = bag.session;
    if (s && s.hold) {
      clearTimeout(s.hold);
      s.hold = 0;
    }
  }

  function maybeAuto() {
    var s = bag.session;
    if (!s || s.phase !== "play" || !solved()) return;
    clearHold();
    var e = bag.epoch;
    var gen = s.gen;
    s.hold = setTimeout(function () {
      if (e !== bag.epoch || !bag.session || bag.session.gen !== gen) return;
      if (bag.session.phase !== "play" || !solved()) return;
      succeed();
    }, 420);
  }

  function begin(advance) {
    if (bag.cursor == null) bag.cursor = dayNumber() % 4;
    else if (advance) bag.cursor = (bag.cursor + 1) % 4;
    var items = buildRound(bag.cursor);
    bag.epoch += 1;
    bag.talk += 1;
    clearGhost();
    bag.session = {
      child: "mon",
      items: items,
      index: 0,
      firsts: 0,
      total: items.length,
      phase: "play",
      misses: 0,
      places: placesOf(items[0]),
      picked: "",
      wiggle: "",
      banner: "",
      equation: "",
      explain: "",
      gen: 0,
      hold: 0,
      speaking: false,
      praiseLine: "",
      praiseSaid: false
    };
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    sayLines([{ text: items[0].prompt, lang: "vi" }]);
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    clearHold();
    s.gen += 1;
    s.index += 1;
    s.misses = 0;
    s.picked = "";
    s.wiggle = "";
    s.banner = "";
    s.equation = "";
    s.explain = "";
    s.phase = "play";
    if (s.index >= s.items.length) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = s.award.stars && HV.engine && HV.engine.praise ? HV.engine.praise("mon", "vi") : "";
      if (HV.storage && HV.storage.markPlayed) HV.storage.markPlayed("mon", "tach-so");
      renderIf();
      return;
    }
    s.places = placesOf(current());
    renderIf();
    sayLines([{ text: current().prompt, lang: "vi" }]);
  }

  function succeed() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    clearHold();
    if (s.misses === 0) s.firsts += 1;
    var round = current();
    var left = count("left");
    var right = count("right");
    var praise = s.index < s.total - 1 ? voicePraise() : "";
    s.phase = "cheer";
    s.speaking = true;
    s.wiggle = "";
    s.picked = "";
    s.equation = round.total + " = " + left + " + " + right;
    s.explain = eqSpeak(round.total, left, right);
    s.banner = praise || s.equation;
    renderIf();
    var lines = [];
    if (praise) lines.push({ text: praise, lang: "vi" });
    lines.push({ text: s.explain, lang: "vi" });
    var e = bag.epoch;
    var gen = s.gen;
    afterSound(HV.audio && HV.audio.correct, function () {
      sayLines(lines).then(function () {
        if (e !== bag.epoch || !bag.session || bag.session.gen !== gen) return;
        if (bag.session.phase !== "cheer") return;
        bag.session.speaking = false;
        renderIf();
      });
    });
  }

  function miss() {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    clearHold();
    s.misses += 1;
    s.wiggle = current().mode === "miss" ? current().open : "both";
    s.banner = hintText();
    renderIf();
    sayLines([{ text: s.banner, lang: "vi" }]);
  }

  function send(id, dest) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = current();
    var item = null;
    round.flakes.forEach(function (flakeItem) {
      if (flakeItem.id === id) item = flakeItem;
    });
    if (!item || item.locked) return;
    if (dest !== "tray" && dest !== "left" && dest !== "right") return;
    clearHold();
    if (round.mode === "miss" && dest === round.side) {
      s.wiggle = dest;
      s.banner = LOCKED_HINT;
      s.picked = "";
      renderIf();
      return;
    }
    s.places[id] = dest;
    s.picked = "";
    s.wiggle = "";
    if (solved()) s.banner = "";
    renderIf();
    maybeAuto();
  }

  function addNext(side) {
    var s = bag.session;
    var round = current();
    if (bag.suppressClick) return;
    if (!s || s.phase !== "play") return;
    if (round.mode === "miss" && side === round.side) {
      s.wiggle = side;
      s.banner = LOCKED_HINT;
      renderIf();
      return;
    }
    if (s.picked) {
      send(s.picked, side);
      return;
    }
    var next = "";
    round.flakes.forEach(function (item) {
      if (!next && !item.locked && s.places[item.id] === "tray") next = item.id;
    });
    if (!next) {
      s.wiggle = side;
      renderIf();
      return;
    }
    send(next, side);
  }

  function clearGhost() {
    var old = document.querySelector(".bond-ghost");
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  function showGhost(x, y) {
    var ghost = document.querySelector(".bond-ghost");
    if (!ghost) {
      ghost = document.createElement("div");
      ghost.className = "bond-ghost";
      ghost.setAttribute("aria-hidden", "true");
      ghost.innerHTML = snowSvg();
      document.body.appendChild(ghost);
    }
    ghost.style.left = x + "px";
    ghost.style.top = y + "px";
  }

  function startDrag(ev, id) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    if (ev.button != null && ev.button !== 0) return;
    var item = null;
    current().flakes.forEach(function (flakeItem) {
      if (flakeItem.id === id) item = flakeItem;
    });
    if (!item || item.locked) return;
    ev.preventDefault();
    ev.stopPropagation();
    bag.drag = { id: id, x: ev.clientX, y: ev.clientY, pid: ev.pointerId, moved: false };
    function move(e) {
      if (!bag.drag || e.pointerId !== bag.drag.pid) return;
      if (Math.abs(e.clientX - bag.drag.x) + Math.abs(e.clientY - bag.drag.y) > 12) {
        bag.drag.moved = true;
        showGhost(e.clientX, e.clientY);
      }
    }
    function up(e) {
      if (!bag.drag || e.pointerId !== bag.drag.pid) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      var moved = bag.drag.moved;
      var flakeId = bag.drag.id;
      bag.drag = null;
      clearGhost();
      bag.suppressClick = true;
      setTimeout(function () { bag.suppressClick = false; }, 0);
      if (!bag.session || bag.session.phase !== "play") return;
      if (!moved) {
        if (bag.session.places[flakeId] !== "tray") send(flakeId, "tray");
        else {
          bag.session.picked = bag.session.picked === flakeId ? "" : flakeId;
          bag.session.wiggle = "";
          renderIf();
        }
        return;
      }
      var hit = document.elementFromPoint(e.clientX, e.clientY);
      var room = hit && hit.closest ? hit.closest("[data-room]") : null;
      var tray = hit && hit.closest ? hit.closest("[data-tray]") : null;
      if (room) send(flakeId, room.getAttribute("data-room"));
      else if (tray) send(flakeId, "tray");
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  function hear() {
    var s = bag.session;
    if (!s) return;
    if (s.phase === "cheer") sayLines([{ text: s.explain || current().prompt, lang: "vi" }]);
    else sayLines([{ text: current().prompt, lang: "vi" }]);
  }

  function snowSvg() {
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="#3d93d8" stroke-width="4" stroke-linecap="round"><path d="M32 6v52M12 18l40 28M52 18L12 46"/><path d="M32 16 24 8M32 16l8-8M32 48l-8 8M32 48l8 8M18 24l-8-2M46 40l8 2M46 24l8-2M18 40l-8 2"/></g><circle cx="32" cy="32" r="5" fill="#7ec8e3"/></svg>';
  }

  function flakeNode(item) {
    var s = bag.session;
    var cls = "bond-flake" + (item.locked ? " is-locked" : "") + (s.picked === item.id ? " is-picked" : "");
    var node = el(item.locked ? "span" : "button", {
      class: cls,
      "data-flake": item.id,
      "data-home": s.places[item.id],
      "aria-label": item.locked ? "Bông tuyết đã có sẵn" : "Bông tuyết",
      onPointerdown: item.locked ? null : function (ev) { startDrag(ev, item.id); }
    });
    node.innerHTML = snowSvg();
    return node;
  }

  function roomNode(side) {
    var s = bag.session;
    var round = current();
    var n = count(side);
    var locked = round.mode === "miss" && side === round.side;
    var cls = "bond-room";
    if (locked) cls += " is-locked";
    if (s.picked && !locked) cls += " is-aim";
    if (s.wiggle === side || s.wiggle === "both") cls += " is-wiggle";
    if (s.phase === "cheer") cls += " is-yes";
    var name = side === "left" ? "Phòng trái" : "Phòng phải";
    var node = el("div", {
      class: cls,
      "data-room": side,
      "data-count": String(n),
      role: "button",
      tabindex: "0",
      "aria-label": name + ", " + n + " bông tuyết",
      onClick: function () { addNext(side); },
      onKeydown: function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          addNext(side);
        }
      }
    });
    node.appendChild(el("span", { class: "bond-room-name", text: name }));
    node.appendChild(el("b", { class: "bond-count", text: String(n) }));
    var pile = el("span", { class: "bond-flakes" });
    current().flakes.forEach(function (item) {
      if (s.places[item.id] === side) pile.appendChild(flakeNode(item));
    });
    node.appendChild(pile);
    if (locked) node.appendChild(el("span", { class: "bond-lock", text: "Có sẵn" }));
    return node;
  }

  function topbar(title, sub) {
    return el("header", { class: "topbar" }, [
      el("button", {
        class: "icon-btn",
        text: "←",
        "aria-label": "Quay lại",
        onClick: function () { bag.leave("#/c/mon/math/logic"); }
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
    var left = count("left");
    var right = count("right");
    var root = el("section", {
      class: "play stage bond-play",
      "data-activity": "tach-so",
      "data-phase": s.phase,
      "data-q": String(s.index + 1),
      "data-mode": round.mode,
      "data-total": String(round.total),
      "data-left": String(left),
      "data-right": String(right),
      "data-need": String(round.need || 0),
      "data-open": round.open || ""
    });
    root.appendChild(topbar("Ngôi nhà tách số", "Câu " + (s.index + 1) + " / " + s.total));
    root.appendChild(el("p", { class: "prompt bond-prompt", text: round.prompt }));
    var castle = el("div", { class: "bond-castle", "aria-hidden": "false" });
    castle.appendChild(el("div", { class: "bond-sky", "aria-hidden": "true" }, [
      el("i"), el("i"), el("i"), el("i"), el("i"), el("i")
    ]));
    castle.appendChild(el("div", { class: "bond-roof" }, [
      el("span", { class: "bond-flag", text: "Elsa" }),
      el("b", { class: "bond-total", text: String(round.total) })
    ]));
    var rooms = el("div", { class: "bond-rooms" });
    rooms.appendChild(roomNode("left"));
    rooms.appendChild(roomNode("right"));
    castle.appendChild(rooms);
    root.appendChild(castle);
    if (s.phase === "play") {
      var tray = el("div", { class: "bond-tray", "data-tray": "1" });
      var waiting = 0;
      round.flakes.forEach(function (item) {
        if (item.locked || s.places[item.id] !== "tray") return;
        waiting += 1;
        tray.appendChild(flakeNode(item));
      });
      if (!waiting) tray.appendChild(el("span", { class: "bond-tray-empty", text: "Hết tuyết chờ" }));
      root.appendChild(tray);
      root.appendChild(el("p", { class: "fine bond-help", text: s.banner || MOVE_HINT }));
      root.appendChild(el("button", {
        class: "btn btn-primary bond-check",
        "data-check": "1",
        text: "Kiểm tra",
        onClick: function () {
          if (solved()) succeed();
          else miss();
        }
      }));
    } else {
      root.appendChild(el("p", { class: "bond-eq", role: "status", text: s.equation }));
      if (s.banner && s.banner !== s.equation) root.appendChild(el("p", { class: "tan-banner", text: s.banner }));
      root.appendChild(el("button", {
        class: "btn btn-primary bond-next",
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
    var root = el("section", { class: "play bond-done", "data-activity": "tach-so", "data-phase": "done" });
    root.appendChild(topbar("Xong bài rồi", ""));
    var frame = el("div", { class: "result-photo is-mon" });
    frame.appendChild(el("span", { class: "spark spark-a", text: "✦" }));
    frame.appendChild(el("img", { class: "avatar", src: "assets/kids/mon.webp", alt: "" }));
    frame.appendChild(el("span", { class: "deco-elsa", text: "❄️" }));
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
    var done = played(child, "tach-so");
    return el("button", {
      class: "week-card bond-entry" + (done ? " is-played" : " is-new"),
      "data-go": "#/tach-so/mon",
      "data-state": done ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "🏰" }),
      done ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Ngôi nhà tách số" }),
      el("p", { text: "10 câu · lâu đài băng · Cấp 3" })
    ]);
  }

  function lesson(child) {
    if (child !== "mon") return null;
    var done = played(child, "tach-so");
    return el("button", {
      class: "ex-card is-high is-rich" + (done ? " is-played" : " is-new"),
      "data-go": "#/tach-so/mon",
      "data-state": done ? "played" : "new",
      "data-band": "high"
    }, [
      el("span", { class: "ex-icon", text: "🏰" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: "Ngôi nhà tách số" }),
        el("small", { text: "Tách bông tuyết · cặp số đến 10, rồi đến 15" }),
        el("span", { class: "lvl-chip lvl-high", text: "Cấp 3 · ×2" })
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
        el("div", { class: "top-title" }, [el("strong", { text: "Ngôi nhà tách số" })])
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
    var seenPrompt = {};
    for (var seed = 0; seed < 4; seed++) {
      var round = buildRound(seed);
      if (round.length !== 10) problems.push("len " + seed);
      var bonds = 0;
      round.forEach(function (item, index) {
        if (!item.prompt) problems.push("prompt " + seed + " " + index);
        seenPrompt[item.prompt] = true;
        if (index < 4) {
          if (item.mode !== "free") problems.push("free " + seed + " " + index);
          if (FREE_TOTALS.indexOf(item.total) < 0) problems.push("ftotal " + item.total);
          if (item.flakes.length !== item.total) problems.push("fflakes " + item.total);
        } else {
          if (item.mode !== "miss") problems.push("miss " + seed + " " + index);
          if (item.need !== item.total - item.known) problems.push("need " + item.total);
          if (item.known < 1 || item.need < 1) problems.push("parts " + item.total);
          if (item.side !== "left" && item.side !== "right") problems.push("side");
          if (item.open === item.side) problems.push("open");
          var locked = item.flakes.filter(function (f) { return f.locked; }).length;
          var loose = item.flakes.filter(function (f) { return !f.locked; }).length;
          if (locked !== item.known) problems.push("locked " + item.total);
          if (loose !== item.need + 2) problems.push("loose " + item.total);
          if (item.total === 10) bonds += 1;
        }
        var ids = {};
        item.flakes.forEach(function (f) {
          if (ids[f.id]) problems.push("dupflake " + f.id);
          ids[f.id] = true;
        });
      });
      if (bonds < 4) problems.push("bonds " + seed + " " + bonds);
      if (round[8].total !== 12 || round[9].total !== 15) problems.push("final " + seed);
      if (round[8].mode !== "miss" || round[9].mode !== "miss") problems.push("finalmode");
    }
    if (!seenPrompt["Tách 5 bông tuyết vào hai phòng."]) problems.push("say5");
    if (!seenPrompt["Tách 10 bông tuyết vào hai phòng."]) problems.push("say10");
    return problems;
  }

  function lines() {
    var out = [MOVE_HINT, EMPTY_HINT, LEFT_HINT, LOCKED_HINT, STAR_NOTE];
    var n;
    for (n = 0; n <= 10; n++) out.push("Đúng lần đầu " + n + " trên 10 câu.");
    FREE_TOTALS.forEach(function (total) {
      out.push("Tách " + total + " bông tuyết vào hai phòng.");
      var left;
      for (left = 1; left < total; left++) out.push(eqSpeak(total, left, total - left));
    });
    BOND_TEN.concat(FINALS).forEach(function (row) {
      ["left", "right"].forEach(function (side) {
        var open = otherSide(side);
        var need = row.total - row.known;
        out.push(missPrompt(row.total, row.known, side));
        out.push("Nhà là " + row.total + ". Phòng " + sideWord(side) + " có " + row.known + ". Phòng kia cần bao nhiêu nữa?");
        out.push(row.known + " cộng mấy bằng " + row.total + "?");
        out.push(row.total + " bằng " + row.known + " cộng " + need + ". Cho " + need + " bông tuyết vào phòng " + sideWord(open) + ".");
        var left = side === "left" ? row.known : need;
        var right = side === "left" ? need : row.known;
        out.push(eqSpeak(row.total, left, right));
      });
    });
    var seen = {};
    return out.filter(function (line) {
      if (!line || seen[line]) return false;
      seen[line] = true;
      return true;
    });
  }

  HV.tachSo = {
    id: "tach-so",
    band: "high",
    subject: "math",
    category: "logic",
    card: card,
    lesson: lesson,
    view: view,
    audit: audit,
    lines: lines,
    build: buildRound
  };
})(globalThis.HV = globalThis.HV || {});
