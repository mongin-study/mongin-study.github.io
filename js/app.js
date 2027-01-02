(function (HV) {
  "use strict";

  var U = HV.util;
  var S = HV.storage;
  var el = U.el;
  var clear = U.clear;

  var state = {
    route: { name: "home" },
    daily: { date: U.todayStr(), exercises: [], pending: true, error: false },
    session: null,
    destroy: null,
    timers: [],
    modal: null,
    toast: "",
    toastTimer: 0,
    draft: null,
    pendingImport: null,
    sync: { state: "local", detail: "Máy này" }
  };
  var freshCache = null;

  function syncLabel() {
    if (state.sync.state === "online") return "Đã đồng bộ";
    if (state.sync.state === "connecting") return "Đang nối sổ sao";
    if (state.sync.state === "offline") return "Ngoại tuyến";
    if (state.sync.state === "error") return "Chưa nối mạng";
    return "Máy này";
  }

  function knownChild(id) {
    return id === "mon" || id === "gin";
  }

  function knownSubject(id) {
    return id === "math" || id === "english" || id === "vietnamese" || id === "khampha";
  }

  function knownBand(id) {
    return id === "basic" || id === "mid" || id === "high" || id === "timo";
  }

  function categoriesFor(subject) {
    var map = HV.subjectCategories || {};
    if (map[subject]) return map[subject];
    if (subject === "math") return HV.categories;
    return [];
  }

  function findCategory(subject, id) {
    return categoriesFor(subject).filter(function (c) { return c.id === id; })[0] || null;
  }

  function subjectOf(ex) {
    return ex && knownSubject(ex.subject) ? ex.subject : "math";
  }

  function parseRoute() {
    var raw = (location.hash || "").replace(/^#/, "");
    var parts = raw.split("/").filter(Boolean);
    if (!parts.length) return { name: "home" };
    if (parts[0] === "c" && knownChild(parts[1])) {
      var child = parts[1];
      if (parts[2] === "cap" && knownBand(parts[3])) {
        return { name: "band", child: child, subject: "all", band: parts[3] };
      }
      if (parts[2] && knownSubject(parts[2])) {
        if (parts[3] === "cap" && knownBand(parts[4])) {
          return { name: "band", child: child, subject: parts[2], band: parts[4] };
        }
        if (parts[3] === "lv" && /^[1-4]$/.test(parts[4] || "")) {
          return { name: "level", child: child, subject: parts[2], level: Number(parts[4]) };
        }
        if (parts[3] && findCategory(parts[2], parts[3])) {
          return { name: "category", child: child, subject: parts[2], category: parts[3] };
        }
        return { name: "subject", child: child, subject: parts[2] };
      }
      if (parts[2] && findCategory("math", parts[2])) {
        return { name: "category", child: child, subject: "math", category: parts[2] };
      }
      return { name: "menu", child: child };
    }
    if (parts[0] === "weekly" && knownChild(parts[1])) return { name: "weekly", child: parts[1] };
    if (parts[0] === "memory" && knownChild(parts[1])) return { name: "memory", child: parts[1] };
    if (parts[0] === "stickers" && knownChild(parts[1])) return { name: "stickers", child: parts[1] };
    if (parts[0] === "tangram" && knownChild(parts[1])) return { name: "tangram", child: parts[1] };
    if (parts[0] === "shop" && knownChild(parts[1])) return { name: "shop", child: parts[1] };
    if (parts[0] === "nha-so" && knownChild(parts[1])) return { name: "nha-so", child: parts[1] };
    if (parts[0] === "ma-hinh" && knownChild(parts[1])) return { name: "ma-hinh", child: parts[1] };
    if (parts[0] === "noi-so" && knownChild(parts[1])) return { name: "noi-so", child: parts[1] };
    if (parts[0] === "dem-tranh" && knownChild(parts[1])) return { name: "dem-tranh", child: parts[1] };
    if (parts[0] === "ke-chuyen" && knownChild(parts[1])) return { name: "ke-chuyen", child: parts[1] };
    if (parts[0] === "to-mau" && knownChild(parts[1])) return { name: "to-mau", child: parts[1] };
    if (parts[0] === "guong-bang" && knownChild(parts[1])) return { name: "guong-bang", child: parts[1] };
    if (parts[0] === "con-keu" && knownChild(parts[1])) return { name: "con-keu", child: parts[1] };
    if (parts[0] === "bieu-do" && knownChild(parts[1])) return { name: "bieu-do", child: parts[1] };
    if (parts[0] === "bau-troi" && knownChild(parts[1])) return { name: "bau-troi", child: parts[1] };
    if (parts[0] === "noi-hinh" && knownChild(parts[1])) return { name: "noi-hinh", child: parts[1] };
    if (parts[0] === "ban-bong" && knownChild(parts[1])) return { name: "ban-bong", child: parts[1] };
    if (parts[0] === "tach-so" && knownChild(parts[1])) return { name: "tach-so", child: parts[1] };
    if (parts[0] === "cho-pom" && knownChild(parts[1])) return { name: "cho-pom", child: parts[1] };
    if (parts[0] === "san-sao" && knownChild(parts[1])) return { name: "san-sao", child: parts[1] };
    if (parts[0] === "tau-mau" && knownChild(parts[1])) return { name: "tau-mau", child: parts[1] };
    if (parts[0] === "ghep-cau" && knownChild(parts[1])) return { name: "ghep-cau", child: parts[1] };
    if (parts[0] === "mat-than" && knownChild(parts[1])) return { name: "mat-than", child: parts[1] };
    if (parts[0] === "sudoku" && knownChild(parts[1])) return { name: "sudoku", child: parts[1] };
    if (parts[0] === "ghep-tranh" && knownChild(parts[1])) return { name: "ghep-tranh", child: parts[1] };
    if (parts[0] === "vong-doi" && knownChild(parts[1])) return { name: "vong-doi", child: parts[1] };
    if (parts[0] === "du-hanh" && knownChild(parts[1])) return { name: "du-hanh", child: parts[1] };
    if (parts[0] === "danh-van" && knownChild(parts[1])) return { name: "danh-van", child: parts[1] };
    if (parts[0] === "khoi-bang" && knownChild(parts[1])) return { name: "khoi-bang", child: parts[1] };
    if (parts[0] === "pha-mau" && knownChild(parts[1])) return { name: "pha-mau", child: parts[1] };
    if (parts[0] === "play" && parts[1]) return { name: "play", id: decodeURIComponent(parts[1]) };
    if (parts[0] === "board" && knownChild(parts[1])) return { name: "board", child: parts[1] };
    if (parts[0] === "parents") return { name: "parents" };
    return { name: "home" };
  }

  function applyChrome(child) {
    if (child) document.body.setAttribute("data-child", child);
    else document.body.removeAttribute("data-child");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", child === "gin" ? "#ffb703" : child === "mon" ? "#8ec9f5" : "#eef3f8");
  }

  function weekStars(child) {
    return S.summarizeWeek(child, U.weekStart(U.todayStr())).stars;
  }

  function voiceFor(child) {
    return child === "gin" ? { rate: 0.86, pitch: 1.12 } : { rate: 0.95, pitch: 1.02 };
  }

  function kidPhoto(child, size) {
    return el("img", {
      class: "avatar avatar-" + size,
      src: "assets/kids/" + child + ".webp",
      alt: "",
      width: "512",
      height: "512"
    });
  }

  function cleanup() {
    state.timers.forEach(function (t) { clearTimeout(t); });
    state.timers = [];
    if (state.destroy) {
      state.destroy();
      state.destroy = null;
    }
    if (HV.weekly && HV.weekly.drop) HV.weekly.drop();
  }

  function routeKey(route) {
    route = route || {};
    return [route.name, route.child || "", route.subject || "", route.category || "", route.level || "", route.band || "", route.id || ""].join("/");
  }

  function toast(msg) {
    state.toast = msg;
    var old = document.querySelector(".toast");
    if (old) old.remove();
    var node = el("div", { class: "toast", role: "status", text: msg });
    document.getElementById("app").appendChild(node);
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () {
      state.toast = "";
      if (node.parentNode) node.parentNode.removeChild(node);
    }, 3200);
  }

  function openModal(modal) {
    state.modal = modal;
    var old = document.querySelector(".modal-back");
    if (old) old.remove();
    document.getElementById("app").appendChild(viewModal());
  }

  function closeModal() {
    state.modal = null;
    state.pendingImport = null;
    var old = document.querySelector(".modal-back");
    if (old) old.remove();
  }

  function topbar(opts) {
    var settings = S.data().settings;
    var soundOn = settings.sound !== false;
    var speechOn = settings.speech !== false;
    return el("header", { class: "topbar" }, [
      opts.back
        ? el("button", { class: "icon-btn", "data-go": opts.back, "aria-label": "Quay lại", text: "←" })
        : el("span", { class: "icon-spacer" }),
      opts.child === "mon" || opts.child === "gin" ? kidPhoto(opts.child, "sm") : null,
      el("div", { class: "top-title" }, [
        el("strong", { text: opts.title }),
        opts.sub ? el("span", { text: opts.sub }) : null
      ]),
      opts.child
        ? el("button", { class: "star-pill", "data-go": "#/board/" + opts.child, "aria-label": "Bảng xếp hạng", text: "★ " + weekStars(opts.child) })
        : el("span", { class: "sync-chip", "data-sync": "1", text: syncLabel() }),
      el("button", {
        class: "icon-btn" + (speechOn ? "" : " is-off"),
        "data-act": "toggle-speech",
        "data-setting": "speech",
        "aria-pressed": String(speechOn),
        "aria-label": speechOn ? "Tắt đọc to" : "Bật đọc to",
        text: "🗣️"
      }),
      el("button", {
        class: "icon-btn" + (soundOn ? "" : " is-off"),
        "data-act": "toggle-sound",
        "data-setting": "sound",
        "aria-pressed": String(soundOn),
        "aria-label": soundOn ? "Tắt tiếng" : "Bật tiếng",
        text: soundOn ? "🔔" : "🔕"
      })
    ]);
  }

  function syncText() {
    var label = syncLabel();
    if (state.sync.detail && state.sync.detail !== label) return label + " · " + state.sync.detail;
    return label;
  }

  function syncLine() {
    return el("p", { class: "sync-line", "data-sync": "1", text: syncText() });
  }

  function xmasMarkup(className, html) {
    var node = document.createElement("div");
    node.className = className;
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = html;
    return node;
  }

  function xmasSnow() {
    var layer = xmasMarkup("xmas-snow", "");
    for (var i = 0; i < 16; i++) {
      var dot = document.createElement("i");
      dot.style.left = ((i * 6.4) + (i % 4) * 2.5) % 100 + "%";
      dot.style.animationDuration = (9 + (i % 6)) + "s";
      dot.style.animationDelay = (-i * 0.85) + "s";
      dot.style.opacity = String(0.55 + (i % 4) * 0.1);
      dot.style.width = dot.style.height = (4 + (i % 3) * 2) + "px";
      layer.appendChild(dot);
    }
    return layer;
  }

  function xmasLights() {
    var colors = ["#e11d48", "#facc15", "#16a34a", "#0ea5e9", "#f472b6", "#fb923c"];
    var spots = [6, 16, 26, 36, 46, 56, 66, 76, 86, 94];
    var bulbs = spots.map(function (left, i) {
      var top = i % 2 === 0 ? 18 : 62;
      return '<i class="bulb" style="left:' + left + '%;top:' + top + '%;background:' + colors[i % colors.length] + ';animation-delay:' + (i * 0.18) + 's"></i>';
    }).join("");
    return xmasMarkup(
      "xmas-lights",
      '<svg viewBox="0 0 360 48" preserveAspectRatio="none">' +
        '<path d="M0 16 C 36 40, 72 4, 108 20 S 168 42, 204 16 S 276 2, 312 22 360 34 360 14" fill="none" stroke="#166534" stroke-width="2.5" stroke-linecap="round"/>' +
      "</svg>" + bulbs
    );
  }

  function xmasHolly() {
    return xmasMarkup(
      "xmas-holly",
      '<svg viewBox="0 0 36 28">' +
        '<path d="M8 20c-6-2-8-10-2-14 4 2 6 6 6 10-2 2-3 3-4 4z" fill="#15803d"/>' +
        '<path d="M28 20c6-2 8-10 2-14-4 2-6 6-6 10 2 2 3 3 4 4z" fill="#16a34a"/>' +
        '<path d="M18 24c-2-6-1-12 0-16 1 4 2 10 0 16z" fill="#166534"/>' +
        '<circle cx="14" cy="18" r="3.1" fill="#e11d48"/>' +
        '<circle cx="22" cy="17" r="3.1" fill="#dc2626"/>' +
        '<circle cx="18" cy="22" r="2.6" fill="#be123c"/>' +
      "</svg>"
    );
  }

  function xmasHill() {
    return xmasMarkup(
      "xmas-hill",
      '<svg viewBox="0 0 80 56">' +
        '<path d="M40 6 L58 40 H22 Z" fill="#166534"/>' +
        '<path d="M40 16 L52 40 H28 Z" fill="#15803d"/>' +
        '<rect x="36" y="40" width="8" height="8" rx="1" fill="#7c2d12"/>' +
        '<circle cx="34" cy="28" r="2.2" fill="#fde68a"/>' +
        '<circle cx="46" cy="24" r="2" fill="#ef4444"/>' +
        '<circle cx="40" cy="10" r="2.4" fill="#fde68a"/>' +
      "</svg>" +
      '<svg viewBox="0 0 80 56">' +
        '<path d="M40 12 L54 42 H26 Z" fill="#14532d"/>' +
        '<path d="M40 22 L50 42 H30 Z" fill="#166534"/>' +
        '<rect x="36.5" y="42" width="7" height="7" fill="#7c2d12"/>' +
        '<circle cx="40" cy="16" r="2.2" fill="#fff"/>' +
      "</svg>" +
      '<svg viewBox="0 0 80 56">' +
        '<path d="M40 4 L60 40 H20 Z" fill="#166534"/>' +
        '<path d="M40 16 L54 40 H26 Z" fill="#16a34a"/>' +
        '<rect x="36" y="40" width="8" height="9" rx="1" fill="#7c2d12"/>' +
        '<circle cx="32" cy="30" r="2.2" fill="#facc15"/>' +
        '<circle cx="48" cy="26" r="2.2" fill="#e11d48"/>' +
        '<circle cx="40" cy="8" r="2.6" fill="#fff"/>' +
      "</svg>" +
      '<svg viewBox="0 0 80 56">' +
        '<path d="M40 12 L54 42 H26 Z" fill="#14532d"/>' +
        '<path d="M40 22 L50 42 H30 Z" fill="#166534"/>' +
        '<rect x="36.5" y="42" width="7" height="7" fill="#7c2d12"/>' +
        '<circle cx="44" cy="28" r="2" fill="#fde68a"/>' +
      "</svg>" +
      '<svg viewBox="0 0 80 56">' +
        '<path d="M40 6 L58 40 H22 Z" fill="#166534"/>' +
        '<path d="M40 16 L52 40 H28 Z" fill="#15803d"/>' +
        '<rect x="36" y="40" width="8" height="8" rx="1" fill="#7c2d12"/>' +
        '<circle cx="36" cy="26" r="2.1" fill="#fff"/>' +
        '<circle cx="40" cy="10" r="2.3" fill="#fde68a"/>' +
      "</svg>"
    );
  }

  function viewHome() {
    var mon = S.allTime("mon");
    var gin = S.allTime("gin");
    var root = el("section", { class: "home" });
    var pill = el("div", { class: "xmas-pill" });
    pill.appendChild(xmasHolly());
    pill.appendChild(document.createTextNode("Mùa Giáng sinh vui vẻ"));
    root.appendChild(xmasSnow());
    root.appendChild(xmasLights());
    var music = el("button", { class: "carol-btn", type: "button" });
    function paintCarol(st) {
      music.classList.toggle("is-on", st === "playing");
      music.classList.toggle("is-muted", st === "muted");
      if (st === "muted") {
        music.textContent = "🔇 Tắt nhạc";
        music.setAttribute("aria-label", "Bật nhạc Noel");
        music.setAttribute("aria-pressed", "false");
      } else if (st === "playing") {
        music.textContent = "🔊 Đang phát";
        music.setAttribute("aria-label", "Tắt nhạc Noel");
        music.setAttribute("aria-pressed", "true");
      } else {
        music.textContent = "🎵 Nhạc Noel";
        music.setAttribute("aria-label", "Phát nhạc Noel");
        music.setAttribute("aria-pressed", "false");
      }
    }
    if (HV.audio && HV.audio.watchCarol) HV.audio.watchCarol(paintCarol);
    else paintCarol("idle");
    music.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!HV.audio) return;
      HV.audio.unlock();
      HV.audio.toggleCarol();
    });
    root.appendChild(el("div", { class: "home-hero" }, [
      pill,
      music,
      el("p", { class: "kicker", text: "Học cùng Mon và Gin" }),
      el("h1", { text: "Học vui" }),
      el("p", { class: "lede", text: "Chạm vào bạn nào học hôm nay." })
    ]));
    var grid = el("div", { class: "kid-grid" });
    grid.appendChild(kidCard("mon", mon.stars));
    grid.appendChild(kidCard("gin", gin.stars));
    root.appendChild(grid);
    root.appendChild(el("div", { class: "home-foot" }, [
      syncLine(),
      el("button", { class: "text-link", "data-go": "#/parents", text: "Phụ huynh xem sao" }),
      el("p", { class: "fine", text: "Không cần mật khẩu. Sao được lưu trên máy và đồng bộ khi có mạng." })
    ]));
    root.appendChild(xmasHill());
    return root;
  }

  function kidCard(id, stars) {
    var meta = HV.kids[id];
    var btn = el("button", {
      class: "kid-card kid-" + id,
      "data-go": "#/c/" + id,
      "aria-label": "Vào học cùng " + meta.name + ", " + meta.age
    });
    if (id === "mon") HV.art.flakes(btn, 10);
    var art = el("div", { class: "card-art" });
    if (id === "mon") {
      art.appendChild(kidPhoto("mon", "lg"));
      art.appendChild(HV.art.puppy());
    } else {
      art.appendChild(kidPhoto("gin", "lg"));
      art.appendChild(HV.art.car());
    }
    btn.appendChild(art);
    btn.appendChild(el("p", { class: "kid-kicker", text: meta.tagline }));
    btn.appendChild(el("h2", { text: meta.name }));
    btn.appendChild(el("p", { class: "kid-age", text: meta.age }));
    btn.appendChild(el("span", { class: "enter-pill", text: "★ " + stars + " sao  ·  Vào học" }));
    return btn;
  }

  function subjectMeta(id) {
    return (HV.subjects || []).filter(function (s) { return s.id === id; })[0] || { id: id, title: id, short: id, icon: "📘", blurb: { mon: "", gin: "" } };
  }

  function subjectPills(by, child) {
    var row = el("div", { class: "sub-pills" });
    (HV.subjects || []).forEach(function (sub) {
      if (sub.kids && child && sub.kids.indexOf(child) < 0) return;
      var stars = by && by[sub.id] ? by[sub.id].stars : 0;
      row.appendChild(el("span", { class: "sub-pill", text: sub.icon + " " + sub.short + " " + stars }));
    });
    return row;
  }

  function categoryTier(child, subject, category) {
    var best = 1;
    HV.catalog.forEach(function (ex) {
      if (ex.child === child && subjectOf(ex) === subject && ex.category === category) {
        best = Math.max(best, S.monTier(ex));
      }
    });
    return best;
  }

  function orderedExercises(child, list) {
    if (child !== "mon") return list.slice();
    return list.slice().sort(function (a, b) {
      var oa = S.cardOffer(child, a);
      var ob = S.cardOffer(child, b);
      if (oa.mastered !== ob.mastered) return oa.mastered ? 1 : -1;
      return ob.tier - oa.tier;
    });
  }

  function freshIndex(child) {
    if (!freshCache || freshCache.child !== child) {
      freshCache = { child: child, idx: S.completionIndex(child) };
    }
    return freshCache.idx;
  }

  function freshDone(child, id, opts) {
    var key = String(id || "");
    if (!key) return false;
    var idx = freshIndex(child);
    var daily = (opts && opts.daily) || key.indexOf("daily-") === 0;
    if (daily) return !!idx.today[key];
    return !!idx.ever[key] || !!idx.flags[key];
  }

  function freshAll(child, ids) {
    if (!ids || !ids.length) return false;
    for (var i = 0; i < ids.length; i++) {
      var item = ids[i];
      if (item && typeof item === "object") {
        if (!freshDone(child, item.id, { daily: !!item.daily })) return false;
      } else if (!freshDone(child, item)) return false;
    }
    return true;
  }

  function freshClass(done, neutral) {
    if (neutral) return "";
    return done ? " is-played" : " is-new";
  }

  function subjectActivityIds(child, subject) {
    var ids = [];
    HV.catalog.forEach(function (ex) {
      if (ex.child === child && subjectOf(ex) === subject) ids.push(ex.id);
    });
    (state.daily.exercises || []).forEach(function (ex) {
      if (ex.child === child && subjectOf(ex) === subject) ids.push(ex.id);
    });
    if (subject === "math") {
      if (HV.tangram) ids.push("tangram");
      if (HV.shop) ids.push("shop");
      if (HV.nhaSo) ids.push("nha-so");
      if (HV.maHinh) ids.push("ma-hinh");
      if (HV.noiSo) ids.push("noi-so");
      if (HV.demTranh) ids.push("dem-tranh");
    }
    if (subject === "vietnamese" && child === "mon" && HV.story) ids.push("ke-chuyen");
    if (subject === "english" && HV.coloring) ids.push("to-mau");
    if (subject === "math" && child === "mon" && HV.mirror) ids.push("guong-bang");
    if (subject === "english" && child === "gin" && HV.calls) ids.push("con-keu");
    if (subject === "math" && child === "mon" && HV.graph) ids.push("bieu-do");
    if (subject === "english" && child === "gin" && HV.weather) ids.push("bau-troi");
    if (subject === "math" && child === "mon" && HV.noiHinh) ids.push("noi-hinh");
    if (subject === "english" && child === "gin" && HV.balloons) ids.push("ban-bong");
    if (subject === "math" && child === "mon" && HV.tachSo) ids.push("tach-so");
    if (subject === "english" && child === "gin" && HV.choPom) ids.push("cho-pom");
    if (subject === "khampha" && child === "mon" && HV.sanSao) ids.push("san-sao");
    if (subject === "english" && child === "gin" && HV.tauMau) ids.push("tau-mau");
    if (subject === "english" && child === "gin" && HV.matThan) ids.push("mat-than");
    if (subject === "english" && child === "gin" && HV.ghepTranh) ids.push("ghep-tranh");
    if (subject === "english" && child === "gin" && HV.duHanh) ids.push("du-hanh");
    if (subject === "english" && child === "gin" && HV.phaMau) ids.push("pha-mau");
    if (subject === "khampha" && child === "mon" && HV.vongDoi) ids.push("vong-doi");
    if (subject === "vietnamese" && child === "mon" && HV.danhVan) ids.push("danh-van");
    return ids;
  }

  function categoryActivityIds(child, subject, category) {
    var ids = [];
    HV.catalog.forEach(function (ex) {
      if (ex.child === child && subjectOf(ex) === subject && ex.category === category) ids.push(ex.id);
    });
    if (subject === "math" && category === "geometry" && HV.tangram) ids.push("tangram");
    if (subject === "math" && category === "geometry" && HV.maHinh) ids.push("ma-hinh");
    if (subject === "math" && category === "arithmetic" && HV.shop) ids.push("shop");
    if (subject === "math" && category === "arithmetic" && HV.nhaSo) ids.push("nha-so");
    if (subject === "math" && category === "arithmetic" && HV.noiSo) ids.push("noi-so");
    if (subject === "math" && category === "arithmetic" && HV.demTranh) ids.push("dem-tranh");
    if (subject === "vietnamese" && category === "words" && child === "mon" && HV.story) ids.push("ke-chuyen");
    if (subject === "english" && category === "colors" && HV.coloring) ids.push("to-mau");
    if (subject === "math" && category === "geometry" && child === "mon" && HV.mirror) ids.push("guong-bang");
    if (subject === "english" && category === "animals" && child === "gin" && HV.calls) ids.push("con-keu");
    if (subject === "math" && category === "arithmetic" && child === "mon" && HV.graph) ids.push("bieu-do");
    if (subject === "english" && category === "listen" && child === "gin" && HV.weather) ids.push("bau-troi");
    if (subject === "math" && category === "arithmetic" && child === "mon" && HV.noiHinh) ids.push("noi-hinh");
    if (subject === "english" && category === "listen" && child === "gin" && HV.balloons) ids.push("ban-bong");
    if (subject === "math" && category === "logic" && child === "mon" && HV.tachSo) ids.push("tach-so");
    if (subject === "english" && category === "listen" && child === "gin" && HV.choPom) ids.push("cho-pom");
    if (subject === "khampha" && category === "chess" && child === "mon" && HV.sanSao) ids.push("san-sao");
    if (subject === "english" && category === "listen" && child === "gin" && HV.tauMau) ids.push("tau-mau");
    if (subject === "english" && category === "listen" && child === "gin" && HV.matThan) ids.push("mat-than");
    if (subject === "english" && category === "listen" && child === "gin" && HV.ghepTranh) ids.push("ghep-tranh");
    if (subject === "english" && category === "listen" && child === "gin" && HV.duHanh) ids.push("du-hanh");
    if (subject === "english" && category === "listen" && child === "gin" && HV.phaMau) ids.push("pha-mau");
    if (subject === "khampha" && category === "world" && child === "mon" && HV.vongDoi) ids.push("vong-doi");
    if (subject === "vietnamese" && category === "spell" && child === "mon" && HV.danhVan) ids.push("danh-van");
    return ids;
  }

  function exerciseCard(child, ex, best) {
    var offer = child === "mon" ? S.cardOffer(child, ex) : null;
    var played = freshDone(child, ex.id);
    var band = child === "mon" && HV.bandOf ? HV.bandOf(ex) : "";
    var chip = child === "mon" && HV.levelChip ? HV.levelChip(ex) : "";
    return el("button", {
      class: "ex-card" + (offer && offer.tier >= 2 ? " is-rich" : "") + (offer && offer.mastered ? " is-mastered" : "") + (band ? " is-" + band : "") + freshClass(played),
      "data-go": "#/play/" + encodeURIComponent(ex.id),
      "data-state": played ? "played" : "new"
    }, [
      el("span", { class: "ex-icon", text: ex.icon || "✏️" }),
      el("span", { class: "ex-copy" }, [
        el("strong", { text: ex.title }),
        el("small", { text: ex.subtitle || "" }),
        chip ? el("span", { class: "lvl-chip lvl-" + band, text: chip }) : null,
        offer && offer.badge && !chip ? el("span", { class: "pay-badge", text: offer.badge }) : null,
        offer ? el("small", { text: offer.value }) : null
      ]),
      el("span", { class: "stars", text: best == null ? "Chưa có sao" : U.starText(best) })
    ]);
  }

  function bandMeta(id) {
    return (HV.levelBands || []).filter(function (b) { return b.id === id; })[0] || null;
  }

  function bandList(child, bandId, subject) {
    return HV.catalog.filter(function (ex) {
      if (ex.child !== child) return false;
      if (subject && subject !== "all" && subjectOf(ex) !== subject) return false;
      return HV.bandOf && HV.bandOf(ex) === bandId;
    });
  }

  function levelPills(child, subject, active) {
    if (child !== "mon" || !HV.levelBands) return null;
    var row = el("div", { class: "lvl-pills" });
    function pill(label, go, on, tone) {
      return el("button", {
        class: "lvl-pill" + (on ? " is-on" : "") + (tone ? " lvl-" + tone : ""),
        "data-go": go,
        "aria-pressed": on ? "true" : "false",
        text: label
      });
    }
    var base = "#/c/" + child + "/" + subject;
    row.appendChild(pill("Tất cả", base, active === "all", ""));
    HV.levelBands.forEach(function (b) {
      if (b.id === "timo" && subject !== "math") return;
      var go = b.id === "timo" ? "#/c/mon/math/timo" : base + "/cap/" + b.id;
      row.appendChild(pill(b.mark + " " + b.short, go, active === b.id, b.id));
    });
    return row;
  }

  function highStandaloneIds(subject) {
    var ids = [];
    var math = !subject || subject === "all" || subject === "math";
    var chess = !subject || subject === "all" || subject === "khampha";
    if (math && HV.tachSo) ids.push("tach-so");
    if (chess && HV.sanSao) ids.push("san-sao");
    return ids;
  }

  function countFresh(child, ids) {
    var n = 0;
    (ids || []).forEach(function (id) { if (freshDone(child, id)) n += 1; });
    return n;
  }

  function levelRail(child) {
    if (child !== "mon" || !HV.levelBands) return null;
    var rail = el("section", { class: "lvl-rail-wrap" });
    rail.appendChild(el("h2", { text: "Cấp độ khó" }));
    rail.appendChild(el("p", { class: "fine", text: "Chọn cấp cao hơn hoặc ôn thi TIMO để được nhiều sao." }));
    var grid = el("div", { class: "lvl-rail" });
    HV.levelBands.forEach(function (b) {
      var list = bandList(child, b.id, "all");
      var extraIds = b.id === "high" ? highStandaloneIds("all") : [];
      var played = list.filter(function (ex) { return freshDone(child, ex.id); }).length + countFresh(child, extraIds);
      var total = list.length + extraIds.length;
      var go = b.id === "timo" ? "#/c/mon/math/timo" : "#/c/mon/cap/" + b.id;
      grid.appendChild(el("button", {
        class: "lvl-card lvl-" + b.id + (b.id === "timo" ? " is-hero" : "") + freshClass(total > 0 && played === total),
        "data-go": go
      }, [
        el("span", { class: "lvl-mark", text: b.mark }),
        el("span", { class: "lvl-name", text: b.title }),
        el("span", { class: "lvl-blurb", text: b.blurb }),
        el("span", { class: "lvl-progress", text: played + "/" + total + " bài" })
      ]));
    });
    rail.appendChild(grid);
    return rail;
  }

  var FRESH_PLAY = { "tach-so": true, "noi-hinh": true, "cho-pom": true, "tau-mau": true, "ghep-cau": true, "mat-than": true, "sudoku": true, "ghep-tranh": true, "vong-doi": true, "du-hanh": true, "danh-van": true, "khoi-bang": true, "pha-mau": true };

  function tidyPlayCard(card) {
    if (!card) return null;
    var go = card.getAttribute("data-go") || "";
    var id = go.replace(/^#\//, "").split("/")[0];
    var badges = card.querySelectorAll(".pay-badge");
    for (var i = 0; i < badges.length; i++) {
      if (badges[i].textContent !== "Mới") continue;
      if (FRESH_PLAY[id]) card.classList.add("is-fresh");
      else badges[i].remove();
    }
    return card;
  }

  function playCard(mod, child) {
    if (!mod || !mod.card) return null;
    return tidyPlayCard(mod.card(child));
  }

  function appendPlayGroups(root, child) {
    var groups = child === "gin"
      ? [
        { title: "Đếm & chơi", big: true, mods: [HV.nhaSo, HV.noiSo, HV.demTranh, HV.maHinh, HV.tangram, HV.shop, HV.choPom] },
        { title: "Nghe & hình", big: true, mods: [HV.coloring, HV.calls, HV.weather, HV.balloons, HV.tauMau, HV.matThan, HV.ghepTranh, HV.duHanh, HV.phaMau, HV.memory, HV.stickers] }
      ]
      : [
        { title: "Toán & Tư duy", mods: [HV.nhaSo, HV.tachSo, HV.sudoku, HV.khoiBang, HV.noiSo, HV.demTranh, HV.maHinh, HV.tangram, HV.shop, HV.mirror] },
        { title: "Kể chuyện & Sáng tạo", mods: [HV.story, HV.ghepCau, HV.vongDoi, HV.danhVan, HV.stickers, HV.memory] },
        { title: "Luyện nghe & Hình ảnh", mods: [HV.coloring, HV.graph, HV.noiHinh] }
      ];
    var wrap = el("div", { class: "play-groups" });
    var any = false;
    groups.forEach(function (group) {
      var tiles = el("div", { class: "play-tiles" + (group.big ? " is-big" : "") });
      var count = 0;
      group.mods.forEach(function (mod) {
        var card = playCard(mod, child);
        if (!card) return;
        tiles.appendChild(card);
        count += 1;
      });
      if (!count) return;
      any = true;
      wrap.appendChild(el("section", { class: "play-group" }, [
        el("div", { class: "play-head" }, [
          el("h2", { text: group.title }),
          el("span", { class: "play-count", text: String(count) })
        ]),
        tiles
      ]));
    });
    if (any) root.appendChild(wrap);
  }

  function viewMenu(child) {
    var meta = HV.kids[child];
    var root = el("section", { class: "menu" });
    var stats = S.allTime(child);
    root.appendChild(topbar({ title: "Chào " + meta.name, sub: "Hôm nay mình học gì?", back: "#/", child: child }));
    root.appendChild(syncLine());
    if (HV.weekly) root.appendChild(HV.weekly.card(child));
    root.appendChild(todayBlock(child));
    var rail = levelRail(child);
    if (rail) root.appendChild(rail);
    appendDiscover(root, child);
    appendPlayGroups(root, child);
    var grid = el("div", { class: "subject-grid" });
    (HV.subjects || []).forEach(function (sub) {
      if (sub.compact) return;
      if (sub.kids && sub.kids.indexOf(child) < 0) return;
      var mine = HV.catalog.filter(function (ex) { return ex.child === child && subjectOf(ex) === sub.id; });
      var stars = stats.bySubject && stats.bySubject[sub.id] ? stats.bySubject[sub.id].stars : 0;
      var rich = child === "mon" && mine.some(function (ex) { return S.monTier(ex) >= 2; });
      var played = freshAll(child, subjectActivityIds(child, sub.id));
      grid.appendChild(el("button", { class: "subject-card subject-" + sub.id + (rich ? " is-rich" : "") + freshClass(played), "data-go": "#/c/" + child + "/" + sub.id, "data-state": played ? "played" : "new" }, [
        el("span", { class: "cat-icon", text: sub.icon }),
        el("span", { class: "cat-name", text: sub.title }),
        el("span", { class: "cat-blurb", text: sub.blurb[child] || "" }),
        rich ? el("span", { class: "pay-badge", text: "Nhiều sao" }) : null,
        el("span", { class: "cat-meta", text: mine.length + " bài · " + stars + " sao" })
      ]));
    });
    root.appendChild(grid);
    root.appendChild(el("button", { class: "btn btn-primary board-link", "data-go": "#/board/" + child, text: "Bảng xếp hạng tuần này" }));
    return root;
  }

  function appendDiscover(root, child) {
    var sub = (HV.subjects || []).filter(function (s) {
      return s.compact && (!s.kids || s.kids.indexOf(child) >= 0);
    })[0];
    if (!sub) return;
    var mine = HV.catalog.filter(function (ex) { return ex.child === child && subjectOf(ex) === sub.id; });
    if (!mine.length) return;
    var discoverIds = mine.map(function (ex) { return ex.id; });
    if (child === "mon" && sub.id === "khampha" && HV.sanSao) discoverIds.push("san-sao");
    var played = freshAll(child, discoverIds);
    root.appendChild(el("button", {
      class: "discover-card" + freshClass(played),
      "data-go": "#/c/" + child + "/" + sub.id,
      "data-state": played ? "played" : "new"
    }, [
      el("span", { class: "cat-icon", text: sub.icon }),
      el("span", { class: "discover-copy" }, [
        el("strong", { text: sub.title }),
        el("small", { text: (sub.blurb[child] || "") + " · " + discoverIds.length + " bài" })
      ])
    ]));
  }

  function practiceHome(entry) {
    if (!entry) return "#/";
    if (entry.track === "khampha") return "#/c/" + entry.child + "/khampha";
    if (entry.track === "timo" || entry.category === "timo") return "#/c/mon/math/timo";
    if (entry.child === "mon" && subjectOf(entry) === "english" && entry.level) {
      return "#/c/mon/english/lv/" + entry.level;
    }
    return "#/c/" + entry.child + "/" + subjectOf(entry);
  }

  function viewMonEnglish(child) {
    var prog = S.englishLevels(child);
    var root = el("section", { class: "menu" });
    root.appendChild(topbar({ title: "Tiếng Anh", sub: "Cấp gợi ý: " + prog.suggested, back: "#/c/" + child, child: child }));
    root.appendChild(syncLine());
    var enPills = levelPills(child, "english", "all");
    if (enPills) root.appendChild(enPills);
    root.appendChild(todayBlock(child, "english"));
    root.appendChild(el("p", { class: "lede", text: "Cấp mở khi đủ sao tiếng Anh, hoặc khi cấp trước đúng hơn 85% (ít nhất 8 câu)." }));
    var grid = el("div", { class: "level-grid" });
    (HV.englishLevelsInfo || []).slice().sort(function (a, b) { return b.level - a.level; }).forEach(function (info) {
      var open = prog.unlocked[info.level];
      var stats = prog.levels[info.level];
      var acc = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0;
      var gate = prog.gates[info.level];
      var note = open
        ? (prog.reason[info.level] === "accuracy" ? "Mở vì đúng " + acc + "%" : stats.stars + " sao · đúng " + acc + "%")
        : "Cần " + gate + " sao Anh, hoặc đúng hơn 85% ở cấp " + (info.level - 1);
      var levelTier = info.level >= 4 ? 3 : info.level === 3 ? 2 : info.level === 1 ? 0 : 1;
      var levelIds = HV.catalog.filter(function (ex) {
        return ex.child === child && subjectOf(ex) === "english" && (ex.level || 1) === info.level;
      }).map(function (ex) { return ex.id; });
      var played = freshAll(child, levelIds);
      var levelIcons = { 1: "🌱", 2: "🔤", 3: "📚", 4: "📗" };
      var card = el("button", {
        class: "level-card" + (open ? "" : " is-locked") + (prog.suggested === info.level ? " is-now" : "") + (levelTier >= 2 ? " is-rich" : "") + freshClass(played, !open),
        "data-go": open ? "#/c/mon/english/lv/" + info.level : "",
        "data-state": open ? (played ? "played" : "new") : "locked",
        disabled: open ? null : true
      }, [
        el("span", { class: "cat-icon", text: levelIcons[info.level] || "🔤" }),
        el("span", { class: "cat-name", text: (open ? "" : "🔒 ") + info.title }),
        el("span", { class: "cat-blurb", text: info.blurb }),
        levelTier >= 2 ? el("span", { class: "pay-badge", text: "Nhiều sao ×" + levelTier }) : null,
        el("span", { class: "cat-meta", text: note })
      ]);
      grid.appendChild(card);
    });
    root.appendChild(grid);
    return root;
  }

  function viewEnglishLevel(child, level) {
    var prog = S.englishLevels(child);
    var info = (HV.englishLevelsInfo || []).filter(function (x) { return x.level === level; })[0];
    var root = el("section", { class: "menu" });
    root.appendChild(topbar({
      title: info ? info.title : "Cấp " + level,
      sub: "Tiếng Anh",
      back: "#/c/" + child + "/english",
      child: child
    }));
    if (!prog.unlocked[level]) {
      root.appendChild(el("p", { class: "lede", text: "Cấp này chưa mở. Học cấp trước thật đúng, hoặc gom thêm sao tiếng Anh." }));
      return root;
    }
    var list = el("div", { class: "ex-list" });
    var englishHere = HV.catalog.filter(function (ex) {
      return ex.child === "mon" && subjectOf(ex) === "english" && (ex.level || 1) === level;
    });
    orderedExercises("mon", englishHere).forEach(function (ex) {
      var best = S.allTime(child).byExercise[ex.id] ? S.allTime(child).byExercise[ex.id].bestStars : 0;
      list.appendChild(exerciseCard("mon", ex, best));
    });
    root.appendChild(list);
    return root;
  }

  function viewKhamPha(child) {
    var root = el("section", { class: "category timo-hub" });
    if (child === "gin") {
      var ginLessons = HV.catalog.filter(function (ex) { return ex.child === "gin" && ex.track === "khampha"; });
      var ginPlayed = ginLessons.filter(function (ex) { return freshDone(child, ex.id); }).length;
      root.appendChild(topbar({
        title: "Khám phá quanh bé",
        sub: ginPlayed + "/" + ginLessons.length + " bài",
        back: "#/c/gin",
        child: child
      }));
      root.appendChild(el("p", { class: "lede", text: "Con vật, thời tiết, cơ thể, xe cộ, nghề nghiệp và an toàn quanh bé Gin. Mỗi lượt 10 câu tranh vui!" }));
      var ginList = el("div", { class: "ex-list" });
      var ginStats = S.allTime(child);
      ginLessons.forEach(function (ex) {
        var best = ginStats.byExercise[ex.id] ? ginStats.byExercise[ex.id].bestStars : 0;
        ginList.appendChild(exerciseCard(child, ex, best));
      });
      root.appendChild(ginList);
      return root;
    }
    var lessons = HV.catalog.filter(function (ex) { return ex.child === "mon" && ex.track === "khampha"; });
    var huntExtra = HV.sanSao ? 1 : 0;
    var played = lessons.filter(function (ex) { return freshDone(child, ex.id); }).length;
    if (huntExtra && freshDone(child, "san-sao")) played += 1;
    root.appendChild(topbar({
      title: "Cờ vua & Khám phá",
      sub: played + "/" + (lessons.length + huntExtra) + " bài",
      back: "#/c/mon",
      child: child
    }));
    var pills = levelPills(child, "khampha", "all");
    if (pills) root.appendChild(pills);
    root.appendChild(el("p", { class: "lede", text: "Cờ vua, thiên nhiên, cơ thể, vũ trụ, Việt Nam, thế giới và ứng xử đẹp. Bài nâng cao được nhân 2 sao." }));
    [
      { title: "Cờ vua", ids: ["mon-chess-board", "mon-chess-moves"] },
      { title: "Khám phá tự nhiên & xã hội", ids: ["mon-nature-bio", "mon-nature-earth", "mon-society-vn", "mon-society-world", "mon-life-safe", "mon-world-look"] }
    ].forEach(function (group) {
      var mine = group.ids.map(function (id) {
        return lessons.filter(function (ex) { return ex.id === id; })[0];
      }).filter(Boolean);
      var groupExtra = group.title === "Cờ vua" && HV.sanSao ? 1 : 0;
      if (!mine.length && !groupExtra) return;
      root.appendChild(el("div", { class: "band-head band-mid" }, [
        el("p", { class: "band-title", text: group.title }),
        el("p", { class: "band-note", text: (mine.length + groupExtra) + " bài" })
      ]));
      var list = el("div", { class: "ex-list" });
      if (group.title === "Cờ vua" && HV.sanSao) {
        var huntLesson = HV.sanSao.lesson(child);
        if (huntLesson) list.appendChild(huntLesson);
      }
      var stats = S.allTime(child);
      mine.forEach(function (ex) {
        var best = stats.byExercise[ex.id] ? stats.byExercise[ex.id].bestStars : 0;
        list.appendChild(exerciseCard(child, ex, best));
      });
      root.appendChild(list);
    });
    return root;
  }

  function viewSubject(child, subject) {
    if (subject === "khampha") return viewKhamPha(child);
    if (subject === "english" && child === "mon") return viewMonEnglish(child);
    var meta = subjectMeta(subject);
    var root = el("section", { class: "menu" });
    var stats = S.allTime(child);
    root.appendChild(topbar({ title: meta.title, sub: meta.blurb[child] || HV.kids[child].name, back: "#/c/" + child, child: child }));
    root.appendChild(syncLine());
    var pills = levelPills(child, subject, "all");
    if (pills) root.appendChild(pills);
    root.appendChild(todayBlock(child, subject));
    var grid = el("div", { class: "cat-grid" });
    var cats = categoriesFor(subject).filter(function (cat) {
      if (cat.kids && cat.kids.indexOf(child) < 0) return false;
      return HV.catalog.some(function (ex) {
        return ex.child === child && subjectOf(ex) === subject && ex.category === cat.id;
      });
    });
    if (child === "mon") {
      cats.sort(function (a, b) {
        return categoryTier(child, subject, b.id) - categoryTier(child, subject, a.id);
      });
    }
    cats.forEach(function (cat) {
      var count = HV.catalog.filter(function (ex) {
        return ex.child === child && subjectOf(ex) === subject && ex.category === cat.id;
      }).length;
      var catStats = stats.byCategory[subject + ":" + cat.id] || { stars: 0 };
      var tier = child === "mon" ? categoryTier(child, subject, cat.id) : 1;
      var played = freshAll(child, categoryActivityIds(child, subject, cat.id));
      grid.appendChild(el("button", { class: "cat-card" + (tier >= 2 ? " is-rich" : "") + (cat.id === "timo" ? " is-timo" : "") + freshClass(played), "data-go": "#/c/" + child + "/" + subject + "/" + cat.id, "data-state": played ? "played" : "new" }, [
        el("span", { class: "cat-icon", text: cat.icon }),
        el("span", { class: "cat-name", text: cat.title }),
        el("span", { class: "cat-blurb", text: (cat.blurb && cat.blurb[child]) || "" }),
        tier >= 2 ? el("span", { class: "pay-badge", text: "Nhiều sao ×" + tier }) : null,
        el("span", { class: "cat-meta", text: count + " bài · " + catStats.stars + " sao" })
      ]));
    });
    root.appendChild(grid);
    return root;
  }

  var todayExpanded = false;

  function todayBlock(child, subject) {
    var title = subject ? "Bài mới · " + subjectMeta(subject).title : "Bài mới hôm nay";
    var wrap = el("section", { class: "today" + (todayExpanded ? " is-open" : "") });
    if (state.daily.pending) {
      wrap.appendChild(el("h2", { text: title }));
      wrap.appendChild(el("p", { class: "muted", text: "Đang mở bài mới..." }));
      return wrap;
    }
    if (state.daily.error) {
      wrap.appendChild(el("h2", { text: title }));
      wrap.appendChild(el("p", { class: "muted", text: "Chưa tải được bài mới. Các bài sẵn có vẫn chơi được." }));
      return wrap;
    }
    var list = state.daily.exercises.filter(function (ex) {
      return ex.child === child && (!subject || subjectOf(ex) === subject);
    });
    var head = el("div", { class: "today-head" });
    head.appendChild(el("h2", { text: list.length ? title + " · " + list.length + " bài" : title }));
    if (list.length > 1) {
      var toggle = el("button", {
        class: "today-toggle",
        "aria-expanded": todayExpanded ? "true" : "false",
        text: todayExpanded ? "Thu gọn" : "Xem tất cả"
      });
      toggle.addEventListener("click", function (e) {
        e.stopPropagation();
        todayExpanded = !wrap.classList.contains("is-open");
        wrap.classList.toggle("is-open", todayExpanded);
        toggle.textContent = todayExpanded ? "Thu gọn" : "Xem tất cả";
        toggle.setAttribute("aria-expanded", todayExpanded ? "true" : "false");
      });
      head.appendChild(toggle);
    }
    wrap.appendChild(head);
    if (!list.length) {
      wrap.appendChild(el("p", { class: "muted", text: "Hôm nay chưa có bài mới." }));
      return wrap;
    }
    var row = el("div", { class: "today-row" });
    orderedExercises(child, list).forEach(function (ex) {
      var best = S.todayBest(child, ex.id);
      var offer = child === "mon" ? S.cardOffer(child, ex) : null;
      var played = freshDone(child, ex.id, { daily: true });
      row.appendChild(el("button", {
        class: "today-card" + (offer && offer.tier >= 2 ? " is-rich" : "") + freshClass(played),
        "data-go": "#/play/" + encodeURIComponent(ex.id),
        "data-state": played ? "played" : "new"
      }, [
        el("span", { class: "today-top" }, [
          el("span", { class: "today-icon", text: ex.icon || "✨" }),
          el("span", { class: "today-subject", text: subjectMeta(subjectOf(ex)).short }),
          offer && offer.tier >= 2 ? el("span", { class: "pay-badge today-mult", text: "×" + offer.tier }) : null,
          el("span", { class: "ribbon", text: best == null ? "Mới" : "Đã chơi" })
        ]),
        el("span", { class: "today-title", text: ex.title }),
        el("span", { class: "today-foot" }, [
          offer ? el("span", { class: "fine", text: offer.value }) : null,
          el("span", { class: "stars", text: best == null ? "Chưa có sao" : U.starText(best) })
        ])
      ]));
    });
    wrap.appendChild(row);
    return wrap;
  }

  function appendExerciseCards(list, child, exercises) {
    var stats = S.allTime(child);
    orderedExercises(child, exercises).forEach(function (ex) {
      var best = stats.byExercise[ex.id] ? stats.byExercise[ex.id].bestStars : 0;
      list.appendChild(exerciseCard(child, ex, best));
    });
  }

  function bandHead(bandId, exercises, child, extra) {
    var meta = bandMeta(bandId);
    if (!meta) return el("div");
    var extraIds = Array.isArray(extra) ? extra : (extra ? ["tach-so"] : []);
    var played = exercises.filter(function (ex) { return freshDone(child, ex.id); }).length + countFresh(child, extraIds);
    return el("div", { class: "band-head band-" + bandId }, [
      el("p", { class: "band-title", text: meta.mark + " " + meta.title }),
      el("p", { class: "band-note", text: played + "/" + (exercises.length + extraIds.length) + " bài · " + meta.blurb }),
      el("button", { class: "text-link band-more", "data-go": "#/c/" + child + "/cap/" + bandId, text: "Xem cả cấp" })
    ]);
  }

  function viewTimo(child) {
    var root = el("section", { class: "category timo-hub" });
    if (child !== "mon") {
      root.appendChild(topbar({ title: "Ôn thi TIMO", back: "#/c/" + child + "/math", child: child }));
      root.appendChild(el("p", { class: "lede", text: "Phần ôn thi TIMO là của Mon." }));
      return root;
    }
    var lessons = HV.catalog.filter(function (ex) { return ex.child === "mon" && ex.track === "timo"; });
    var played = lessons.filter(function (ex) { return freshDone(child, ex.id); }).length;
    root.appendChild(topbar({
      title: "Ôn thi TIMO Khối 1",
      sub: played + "/" + lessons.length + " bài",
      back: "#/c/mon/math",
      child: child
    }));
    root.appendChild(el("p", { class: "lede", text: "Năm chuyên đề Olympic Toán, mỗi bài 10 câu. Làm vòng loại trước, rồi thử vòng Quốc gia." }));
    var domainOrder = ["logic", "arith", "number", "geo", "combo", "exam"];
    [
      { id: "prelim", title: "Vòng loại", note: "Cấp nâng cao · luyện ×2, đề thi thử ×3" },
      { id: "national", title: "Vòng Quốc gia", note: "Thử thách · mỗi bài ×3 sao" }
    ].forEach(function (round) {
      root.appendChild(el("div", { class: "band-head band-" + (round.id === "national" ? "timo" : "high") }, [
        el("p", { class: "band-title", text: round.title }),
        el("p", { class: "band-note", text: round.note })
      ]));
      var list = el("div", { class: "ex-list" });
      var mine = lessons.filter(function (ex) { return ex.round === round.id; });
      mine.sort(function (a, b) { return domainOrder.indexOf(a.domain) - domainOrder.indexOf(b.domain); });
      appendExerciseCards(list, child, mine);
      root.appendChild(list);
    });
    return root;
  }

  function viewBand(child, subject, bandId) {
    if (bandId === "timo") return viewTimo(child);
    var meta = bandMeta(bandId);
    var root = el("section", { class: "category" });
    var back = subject && subject !== "all" ? "#/c/" + child + "/" + subject : "#/c/" + child;
    if (child !== "mon" || !meta) {
      root.appendChild(topbar({ title: "Cấp độ", back: "#/c/" + child, child: child }));
      return root;
    }
    var all = bandList(child, bandId, subject);
    var extraIds = child === "mon" && bandId === "high" ? highStandaloneIds(subject || "all") : [];
    var played = all.filter(function (ex) { return freshDone(child, ex.id); }).length + countFresh(child, extraIds);
    root.appendChild(topbar({
      title: meta.title,
      sub: played + "/" + (all.length + extraIds.length) + " bài",
      back: back,
      child: child
    }));
    var pills = subject && subject !== "all" ? levelPills(child, subject, bandId) : levelPills(child, "math", bandId);
    if (subject === "all") {
      pills = el("div", { class: "lvl-pills" });
      HV.levelBands.forEach(function (b) {
        var go = b.id === "timo" ? "#/c/mon/math/timo" : "#/c/mon/cap/" + b.id;
        pills.appendChild(el("button", {
          class: "lvl-pill lvl-" + b.id + (b.id === bandId ? " is-on" : ""),
          "data-go": go,
          text: b.mark + " " + b.short
        }));
      });
    }
    if (pills) root.appendChild(pills);
    root.appendChild(el("p", { class: "lede", text: meta.blurb }));
    var subjects = subject && subject !== "all" ? [subject] : ["math", "vietnamese", "english", "khampha"];
    var any = false;
    subjects.forEach(function (sid) {
      var mine = all.filter(function (ex) { return subjectOf(ex) === sid; });
      var castle = sid === "math" && extraIds.indexOf("tach-so") >= 0 ? HV.tachSo.lesson(child) : null;
      var hunt = sid === "khampha" && extraIds.indexOf("san-sao") >= 0 ? HV.sanSao.lesson(child) : null;
      if (!mine.length && !castle && !hunt) return;
      any = true;
      var sub = subjectMeta(sid);
      root.appendChild(el("div", { class: "band-head band-" + bandId }, [
        el("p", { class: "band-title", text: (sub.icon || "") + " " + sub.title }),
        el("p", { class: "band-note", text: (mine.length + (castle ? 1 : 0) + (hunt ? 1 : 0)) + " bài" })
      ]));
      var list = el("div", { class: "ex-list" });
      if (castle) list.appendChild(castle);
      if (hunt) list.appendChild(hunt);
      appendExerciseCards(list, child, mine);
      root.appendChild(list);
    });
    if (!any) root.appendChild(el("p", { class: "muted", text: "Cấp này chưa có bài." }));
    return root;
  }

  function viewCategory(child, subject, category) {
    if (category === "timo") return viewTimo(child);
    var cat = findCategory(subject, category);
    var root = el("section", { class: "category" });
    if (!cat) {
      root.appendChild(topbar({ title: "Không thấy mục", back: "#/c/" + child, child: child }));
      return root;
    }
    root.appendChild(topbar({ title: cat.title, sub: (cat.blurb && cat.blurb[child]) || "", back: "#/c/" + child + "/" + subject, child: child }));
    var list = el("div", { class: "ex-list" });
    var here = HV.catalog.filter(function (ex) {
      return ex.child === child && subjectOf(ex) === subject && ex.category === category;
    });
    if (subject === "math" && category === "geometry" && HV.tangram) list.appendChild(HV.tangram.lesson(child));
    if (subject === "math" && category === "geometry" && HV.maHinh) list.appendChild(HV.maHinh.lesson(child));
    if (subject === "math" && category === "arithmetic" && HV.nhaSo) list.appendChild(HV.nhaSo.lesson(child));
    if (subject === "math" && category === "arithmetic" && HV.noiSo) list.appendChild(HV.noiSo.lesson(child));
    if (subject === "math" && category === "arithmetic" && HV.demTranh) list.appendChild(HV.demTranh.lesson(child));
    if (subject === "math" && category === "arithmetic" && HV.shop) list.appendChild(HV.shop.lesson(child));
    if (subject === "vietnamese" && category === "words" && HV.story) {
      var storyLesson = HV.story.lesson(child);
      if (storyLesson) list.appendChild(storyLesson);
    }
    if (subject === "english" && category === "colors" && HV.coloring) {
      var colorLesson = HV.coloring.lesson(child);
      if (colorLesson) list.appendChild(colorLesson);
    }
    if (subject === "math" && category === "geometry" && HV.mirror) {
      var mirrorLesson = HV.mirror.lesson(child);
      if (mirrorLesson) list.appendChild(mirrorLesson);
    }
    if (subject === "english" && category === "animals" && HV.calls) {
      var callLesson = HV.calls.lesson(child);
      if (callLesson) list.appendChild(callLesson);
    }
    if (subject === "math" && category === "arithmetic" && HV.graph) {
      var graphLesson = HV.graph.lesson(child);
      if (graphLesson) list.appendChild(graphLesson);
    }
    if (subject === "english" && category === "listen" && HV.weather) {
      var weatherLesson = HV.weather.lesson(child);
      if (weatherLesson) list.appendChild(weatherLesson);
    }
    if (subject === "math" && category === "arithmetic" && HV.noiHinh) {
      var noiHinhLesson = HV.noiHinh.lesson(child);
      if (noiHinhLesson) list.appendChild(noiHinhLesson);
    }
    if (subject === "english" && category === "listen" && HV.balloons) {
      var balloonLesson = HV.balloons.lesson(child);
      if (balloonLesson) list.appendChild(balloonLesson);
    }
    if (subject === "english" && category === "listen" && HV.choPom) {
      var pomLesson = HV.choPom.lesson(child);
      if (pomLesson) list.appendChild(pomLesson);
    }
    if (subject === "english" && category === "listen" && HV.tauMau) {
      var trainLesson = HV.tauMau.lesson(child);
      if (trainLesson) list.appendChild(trainLesson);
    }
    if (subject === "english" && category === "listen" && HV.matThan) {
      var spyLesson = HV.matThan.lesson(child);
      if (spyLesson) list.appendChild(spyLesson);
    }
    if (subject === "english" && category === "listen" && HV.ghepTranh) {
      var jigsawLesson = HV.ghepTranh.lesson(child);
      if (jigsawLesson) list.appendChild(jigsawLesson);
    }
    if (subject === "english" && category === "listen" && HV.duHanh) {
      var dhLesson = HV.duHanh.lesson(child);
      if (dhLesson) list.appendChild(dhLesson);
    }
    if (subject === "english" && category === "listen" && HV.phaMau) {
      var pmLesson = HV.phaMau.lesson(child);
      if (pmLesson) list.appendChild(pmLesson);
    }
    if (subject === "khampha" && category === "world" && HV.vongDoi) {
      var vdLesson = HV.vongDoi.lesson(child);
      if (vdLesson) list.appendChild(vdLesson);
    }
    if (subject === "vietnamese" && category === "spell" && HV.danhVan) {
      var dvLesson = HV.danhVan.lesson(child);
      if (dvLesson) list.appendChild(dvLesson);
    }
    if (child === "mon" && HV.bandOf) {
      ["timo", "high", "mid", "basic"].forEach(function (bandId) {
        var mine = here.filter(function (ex) { return HV.bandOf(ex) === bandId; });
        var castle = subject === "math" && category === "logic" && bandId === "high" && HV.tachSo ? HV.tachSo.lesson(child) : null;
        var hunt = subject === "khampha" && category === "chess" && bandId === "high" && HV.sanSao ? HV.sanSao.lesson(child) : null;
        if (!mine.length && !castle && !hunt) return;
        var extras = [];
        if (castle) extras.push("tach-so");
        if (hunt) extras.push("san-sao");
        list.appendChild(bandHead(bandId, mine, child, extras));
        if (castle) list.appendChild(castle);
        if (hunt) list.appendChild(hunt);
        appendExerciseCards(list, child, mine);
      });
    } else {
      appendExerciseCards(list, child, here);
    }
    root.appendChild(list);
    return root;
  }

  function findExercise(id) {
    var found = HV.catalog.filter(function (ex) { return ex.id === id; })[0];
    if (found) return found;
    return state.daily.exercises.filter(function (ex) { return ex.id === id; })[0] || null;
  }

  function materialize(entry, count) {
    try {
      var list = [];
      if (entry.questions && entry.questions.length && !count) list = entry.questions;
      else if (entry.generator && HV.generators[entry.generator]) {
        var cfg = Object.assign({}, entry.config || {});
        if (count) cfg.count = count;
        var routed = HV.ginGenerator ? HV.ginGenerator(entry.child, entry.generator, cfg) : { name: entry.generator, cfg: cfg };
        if (HV.generators[routed.name]) list = HV.generators[routed.name](routed.cfg || {});
      }
      list = list.map(HV.engine.normalize).filter(Boolean);
      if (entry.child === "gin" && HV.ginMathOk) list = list.filter(HV.ginMathOk);
      return list;
    } catch (e) {
      return [];
    }
  }

  function questionKey(q) {
    var mark = "";
    if (q.choices) {
      q.choices.forEach(function (c) {
        mark += (c.correct ? "*" : "") + (c.text || "") + (c.emoji || "") + (c.shape || "") + (c.color || "") + (c.emojis || []).join("") + "|";
      });
    }
    if (q.scene && q.scene.text) mark += "#" + q.scene.text;
    if (q.scene && q.scene.items) mark += "#" + q.scene.items.join("");
    if (q.tokens) q.tokens.forEach(function (t) { mark += t.text + t.order; });
    return [q.kind, q.lang, q.speak, q.prompt, q.answer, q.word, mark].join("§");
  }

  function sessionTarget(child, baseLen, entry) {
    var authored = entry && Array.isArray(entry.questions) ? entry.questions.length : 0;
    // A hand-written daily set of about ten stays that long.
    // Every bài is 10 câu, including Tap what you hear.
    if (authored >= 8 && authored <= 12 && !entry.generator) return authored;
    if (entry && String(entry.id || "").indexOf("daily-") === 0 && entry.config && entry.config.count) {
      var asked = Math.round(Number(entry.config.count));
      if (asked >= 4 && asked <= 10) return asked;
    }
    return 10;
  }

  function generatedPool(entry, count) {
    var out = [];
    var seen = {};
    function takeList(list) {
      (list || []).forEach(function (q) {
        if (entry.child === "gin" && HV.ginMathOk && !HV.ginMathOk(q)) return;
        var key = questionKey(q);
        if (!key || seen[key]) return;
        seen[key] = true;
        out.push(q);
      });
    }
    function take(gen, cfg) {
      var routed = HV.ginGenerator ? HV.ginGenerator(entry.child, gen, cfg) : { name: gen, cfg: cfg };
      if (!routed.name || !HV.generators[routed.name]) return;
      try {
        var next = Object.assign({}, routed.cfg || {}, { count: count });
        takeList((HV.generators[routed.name](next) || []).map(HV.engine.normalize).filter(Boolean));
      } catch (e) {}
    }
    var subject = subjectOf(entry);
    if (entry.generator) take(entry.generator, entry.config);
    if (out.length < count) {
      (state.daily.exercises || []).forEach(function (ex) {
        if (!ex || ex === entry || ex.child !== entry.child || subjectOf(ex) !== subject || ex.category !== entry.category) return;
        takeList((ex.questions || []).map(HV.engine.normalize).filter(Boolean));
        if (ex.generator) take(ex.generator, ex.config);
      });
    }
    if (out.length < count) {
      HV.catalog.forEach(function (ex) {
        if (!ex || ex.child !== entry.child || subjectOf(ex) !== subject || ex.category !== entry.category) return;
        if (ex.generator) take(ex.generator, ex.config);
      });
    }
    return out;
  }

  function expandQuestions(entry, base) {
    var child = entry.child === "gin" ? "gin" : "mon";
    var target = sessionTarget(child, base.length, entry);
    if (base.length >= target) return base.slice(0, target);
    var seen = {};
    base.forEach(function (q) { seen[questionKey(q)] = true; });
    var extra = generatedPool(entry, target + 8).filter(function (q) {
      var key = questionKey(q);
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    });
    var out = base.slice();
    extra = U.shuffle(extra);
    extra.forEach(function (q) {
      if (out.length >= target) return;
      if (out.length && questionKey(out[out.length - 1]) === questionKey(q)) return;
      out.push(q);
    });
    var cycle = U.shuffle(out.slice());
    var guard = 0;
    var i = 0;
    while (out.length < target && cycle.length > 1 && guard < target * 12) {
      guard += 1;
      var q = cycle[i % cycle.length];
      i += 1;
      if (questionKey(q) === questionKey(out[out.length - 1])) continue;
      out.push(q);
      if (i % cycle.length === 0) cycle = U.shuffle(cycle);
    }
    return out.slice(0, target);
  }

  function beginSession(id) {
    var entry = findExercise(id);
    if (!entry) {
      state.session = { missing: true, id: id };
      return;
    }
    if (HV.engine && HV.engine.beginSessionPraise) HV.engine.beginSessionPraise();
    var questions = expandQuestions(entry, materialize(entry));
    if (!questions.length) {
      state.session = { empty: true, entry: entry };
      return;
    }
    state.session = {
      entry: entry,
      questions: questions,
      index: 0,
      first: [],
      phase: "quiz"
    };
  }

  function paintProgress(dots, index, total) {
    if (!dots) return;
    var label = "Câu " + (index + 1) + " trên " + total;
    dots.setAttribute("aria-hidden", "true");
    Array.prototype.forEach.call(dots.children, function (dot, i) {
      var now = i === index;
      var wide = now && i >= 9 ? " is-wide" : "";
      dot.className = (i < index ? "is-done" : now ? "is-now" : "") + wide;
      dot.textContent = now ? String(i + 1) : "";
      dot.setAttribute("aria-hidden", "true");
    });
    var count = document.getElementById("progress-count");
    if (count) {
      count.textContent = "Câu " + (index + 1) + " / " + total;
      count.setAttribute("aria-label", label);
    }
  }

  function viewPlay() {
    var session = state.session;
    var root = el("section", { class: "play" });
    if (!session || session.missing) {
      root.appendChild(topbar({ title: "Không thấy bài", back: "#/", child: null }));
      root.appendChild(el("p", { class: "muted", text: "Bài này không có. Mình về trang chọn bạn nhé." }));
      return root;
    }
    if (session.empty) {
      root.appendChild(topbar({ title: session.entry.title, back: "#/c/" + session.entry.child, child: session.entry.child }));
      root.appendChild(el("p", { class: "muted", text: "Bài chưa có câu hỏi." }));
      return root;
    }
    var child = session.entry.child;
    if (session.phase === "result") return viewResult(root, session);
    root.appendChild(topbar({
      title: session.entry.title,
      sub: "Câu " + (session.index + 1) + " / " + session.questions.length,
      back: (function () {
        var home = practiceHome(session.entry);
        var subjectHome = "#/c/" + child + "/" + subjectOf(session.entry);
        if (home === subjectHome && session.entry.category && session.entry.track !== "khampha") {
          return subjectHome + "/" + session.entry.category;
        }
        return home;
      })(),
      child: child
    }));
    var progress = el("div", { class: "progress-row" });
    var dots = el("div", { class: "dots", id: "dots" });
    session.questions.forEach(function () {
      dots.appendChild(el("i"));
    });
    var count = el("p", {
      class: "progress-count",
      id: "progress-count",
      "aria-live": "polite",
      "aria-atomic": "true"
    });
    progress.appendChild(dots);
    progress.appendChild(count);
    paintProgress(dots, session.index, session.questions.length);
    root.appendChild(progress);
    var bubble = el("div", { class: "prompt-bubble" }, [
      el("div", { class: "prompt-copy" }, [
        el("p", { id: "prompt-text", class: "prompt" }),
        el("p", { id: "en-pill", class: "en-pill", hidden: true })
      ]),
      el("button", { class: "icon-btn speak-btn", "data-act": "replay-speech", "aria-label": "Nghe lại", text: "🗣️" })
    ]);
    root.appendChild(bubble);
    root.appendChild(el("div", { id: "stage", class: "stage" }));
    root.appendChild(el("button", { class: "text-link quit-link", "data-act": "ask-quit", text: "Dừng bài" }));
    return root;
  }

  function mountCurrentQuestion() {
    var session = state.session;
    if (!session || session.phase !== "quiz") return;
    var q = session.questions[session.index];
    var prompt = document.getElementById("prompt-text");
    if (prompt) {
      prompt.textContent = q.prompt;
      prompt.lang = q.lang === "en" ? "en" : "vi";
    }
    var enPill = document.getElementById("en-pill");
    if (enPill) {
      enPill.textContent = q.en ? "EN · " + q.en : "";
      enPill.hidden = !q.en;
    }
    var again = document.querySelector("[data-act=replay-speech]");
    if (again) again.setAttribute("aria-label", q.lang === "en" ? "Hear it again" : "Nghe lại");
    var sub = document.querySelector(".top-title span");
    if (sub) sub.textContent = "Câu " + (session.index + 1) + " / " + session.questions.length;
    paintProgress(document.getElementById("dots"), session.index, session.questions.length);
    var stage = document.getElementById("stage");
    if (!stage) return;
    if (state.destroy) state.destroy();
    state.destroy = HV.engine.mount(stage, q, {
      child: session.entry.child,
      hard: session.entry.child === "mon" && S.monTier(session.entry) >= 2,
      isLast: session.index === session.questions.length - 1,
      track: function (t) { state.timers.push(t); },
      onDone: onQuestionDone
    });
    var voice = voiceFor(session.entry.child);
    voice.lang = q.lang === "en" ? "en" : "vi";
    HV.speech.speak(q.speak, voice);
  }

  function onQuestionDone(first, extra) {
    var session = state.session;
    if (!session || session.phase !== "quiz") return;
    session.first[session.index] = !!first;
    session.index += 1;
    var added = false;
    if (extra && extra.retry && session.entry && session.entry.generator && (session.retries || 0) < 2) {
      session.retries = (session.retries || 0) + 1;
      var more = materialize(session.entry, 1);
      if (more[0]) {
        var at = Math.min(session.questions.length, session.index + 2);
        session.questions.splice(at, 0, more[0]);
        added = true;
      }
    }
    if (session.index >= session.questions.length) {
      session.phase = "result";
      render();
    } else if (added) {
      render();
    } else mountCurrentQuestion();
  }

  function viewResult(root, session) {
    var child = session.entry.child;
    var total = session.questions.length;
    var correct = session.first.filter(Boolean).length;
    if (!session.recorded) {
      var fresh = child === "mon"
        ? S.awardFor(child, session.entry, correct, total)
        : { stars: S.starsFor(correct, total), note: "", tier: 1 };
      session.award = fresh;
      var before = weekStars(child);
      var unlockBefore = null;
      if (child === "mon" && subjectOf(session.entry) === "english") {
        unlockBefore = S.englishLevels(child).unlocked;
      }
      var stars = session.award.stars;
      session.record = S.recordRound(child, {
        id: session.entry.id,
        title: session.entry.title,
        category: session.entry.category,
        subject: subjectOf(session.entry),
        level: Number(session.entry.level) || 0,
        correct: correct,
        total: total,
        stars: stars
      });
      session.recorded = true;
      session.stars = stars;
      session.correct = correct;
      session.crossed = null;
      if (session.record && session.record.saved !== false) {
        var targets = S.data().settings.targets[child];
        var after = session.record.week.stars;
        targets.forEach(function (target, i) {
          if (before < target && after >= target) session.crossed = HV.rewards[child][i];
        });
      }
      var unlockedNow = false;
      if (child === "mon" && subjectOf(session.entry) === "english" && unlockBefore) {
        var afterLevels = S.englishLevels(child).unlocked;
        [2, 3, 4].forEach(function (n) {
          if (afterLevels[n] && !unlockBefore[n]) unlockedNow = true;
        });
      }
      session.celebrate = session.crossed || unlockedNow ? "jingle" : "fanfare";
      if (HV.engine && HV.engine.praise && !session.praiseQueued) {
        var praiseLang = subjectOf(session.entry) === "english" ? "en" : "vi";
        session.endLine = stars > 0 ? HV.engine.praise(child, praiseLang) : "";
        session.endLang = praiseLang;
        session.endExplain = (session.award && session.award.note)
          || ("Đúng lần đầu " + U.readNumber(correct) + " trên " + U.readNumber(total) + " câu.");
        session.praiseQueued = true;
        var lines = [];
        if (session.endLine) lines.push({ text: session.endLine, lang: praiseLang });
        lines.push({ text: session.endExplain, lang: "vi" });
        var lead = stars > 0 && HV.audio ? (HV.audio.star() || 0) : 0;
        setTimeout(function () {
          if (!state.session || state.session.phase !== "result" || state.session.praiseSaid) return;
          state.session.praiseSaid = true;
          var job = HV.engine.speakLines ? HV.engine.speakLines(lines) : Promise.resolve();
          Promise.resolve(job).then(function () {
            if (!state.session || state.session.phase !== "result" || !stars || !HV.audio) return;
            if (state.session.celebrate === "jingle") HV.audio.jingle();
            else HV.audio.fanfare();
          });
        }, Math.round(lead * 1000) + 50);
      }
    }
    var award = session.award || { note: "" };
    var stars = session.stars;
    root.appendChild(topbar({ title: "Xong bài rồi", sub: HV.kids[child].name, back: "#/c/" + child, child: child }));
    var card = el("div", { class: "result-card" });
    card.appendChild(burst());
    card.appendChild(resultHero(child));
    card.appendChild(el("p", { class: "result-stars", text: U.starText(session.stars) }));
    card.appendChild(el("h2", { text: session.endLine || resultHeadline(session.stars, child) }));
    card.appendChild(el("p", { class: "lede", text: "Đúng lần đầu " + session.correct + "/" + total + " câu." }));
    if (award.note) card.appendChild(el("p", { class: "lede", text: award.note }));
    card.appendChild(el("p", { class: "lede", text: "Tuần này: " + weekStars(child) + " sao." }));
    if (session.crossed) {
      card.appendChild(el("p", { class: "milestone-banner", text: "Đạt mốc " + session.crossed.icon + " " + session.crossed.name + "!" }));
    }
    if (session.record && session.record.saved === false) {
      card.appendChild(el("p", { class: "muted", text: "Máy đầy bộ nhớ, sao chưa lưu được." }));
    }
    card.appendChild(el("div", { class: "result-actions" }, [
      el("button", { class: "btn btn-primary", "data-act": "replay", text: "Chơi lại" }),
      el("button", { class: "btn", "data-go": practiceHome(session.entry), text: "Bài khác" }),
      el("button", { class: "btn", "data-go": "#/board/" + child, text: "Bảng xếp hạng" })
    ]));
    root.appendChild(card);
    return root;
  }

  function resultHero(child) {
    var frame = el("div", { class: "result-photo is-" + child });
    frame.appendChild(el("span", { class: "spark spark-a", text: "✦" }));
    frame.appendChild(el("span", { class: "spark spark-b", text: "✦" }));
    frame.appendChild(el("span", { class: "spark spark-c", text: "✦" }));
    frame.appendChild(el("span", { class: child === "gin" ? "deco-cape" : "deco-crown", text: child === "gin" ? "🦸" : "👑" }));
    frame.appendChild(kidPhoto(child, "lg"));
    var cast = el("div", { class: "result-art" });
    cast.appendChild(frame);
    cast.appendChild(child === "mon" ? HV.art.puppy() : HV.art.car());
    return cast;
  }

  function resultHeadline(stars, child) {
    if (stars >= 6) return "Bài khó, nhiều sao!";
    if (stars >= 3) return child === "gin" ? "Giỏi quá!" : "Tuyệt lắm!";
    if (stars === 2) return "Làm tốt lắm!";
    if (stars === 1) return "Cố lên, mình học được rồi!";
    return child === "mon" ? "Mình thử bài khó hơn nhé!" : "Mình học tiếp nhé!";
  }

  function burst() {
    var box = el("div", { class: "confetti", "aria-hidden": "true" });
    var colors = ["#f6d56a", "#7ec8e3", "#fb7185", "#22c55e", "#a855f7", "#fff"];
    for (var i = 0; i < 36; i++) {
      var bit = el("i");
      bit.style.left = (6 + (i * 5.2) % 90) + "%";
      bit.style.background = colors[i % colors.length];
      bit.style.animationDelay = (i * 0.04) + "s";
      box.appendChild(bit);
    }
    return box;
  }

  function viewBoard(child) {
    var meta = HV.kids[child];
    var week = S.summarizeWeek(child, U.weekStart(U.todayStr()));
    var miles = S.milestoneState(child, week.stars);
    var rewards = HV.rewards[child];
    var root = el("section", { class: "board board-" + child });
    if (child === "mon") {
      var lanterns = el("div", { class: "lanterns", "aria-hidden": "true" });
      for (var i = 0; i < 5; i++) {
        var lamp = el("i");
        lamp.style.left = (6 + i * 18) + "%";
        lamp.style.animationDelay = (i * 0.35) + "s";
        lanterns.appendChild(lamp);
      }
      root.appendChild(lanterns);
      HV.art.flakes(root, 12);
    }
    root.appendChild(topbar({ title: "Bảng xếp hạng", sub: meta.name, back: "#/c/" + child, child: child }));
    var hero = el("div", { class: "board-hero" });
    var copy = el("div", { class: "board-copy" });
    copy.appendChild(el("p", { class: "kicker", text: "Tuần này · thứ Hai đến Chủ nhật" }));
    copy.appendChild(el("h1", { text: week.stars + " sao" }));
    copy.appendChild(el("p", { class: "lede", text: week.exercisesDone + " bài · đúng " + week.correct + "/" + week.answered }));
    copy.appendChild(subjectPills(week.bySubject, child));
    copy.appendChild(rankBoard(child));
    copy.appendChild(el("p", { class: "fine", text: "Bố mẹ xem cuối tuần để thưởng. Mốc thưởng tính tổng sao mọi môn." }));
    hero.appendChild(copy);
    var cast = el("div", { class: "board-cast" });
    if (child === "mon") {
      cast.appendChild(kidPhoto("mon", "board"));
      cast.appendChild(HV.art.tower());
      cast.appendChild(HV.art.puppy());
    } else {
      cast.appendChild(kidPhoto("gin", "board"));
      cast.appendChild(HV.art.car());
    }
    hero.appendChild(cast);
    root.appendChild(hero);
    root.appendChild(dayRow(week));
    root.appendChild(milestoneRow(rewards, miles, week.stars));
    var past = S.listWeeks(child).filter(function (w) { return w.weekStart !== week.weekStart; });
    var pastBox = el("section", { class: "past" });
    pastBox.appendChild(el("h2", { text: "Các tuần trước" }));
    if (!past.length) pastBox.appendChild(el("p", { class: "muted", text: "Chưa có tuần nào trước." }));
    past.slice(0, 8).forEach(function (w) {
      pastBox.appendChild(el("p", { class: "past-line", text: U.formatVi(w.weekStart) + " – " + U.formatVi(w.weekEnd) + " · " + w.stars + " sao · " + w.exercisesDone + " bài" }));
    });
    root.appendChild(pastBox);
    return root;
  }

  function rankBoard(active) {
    var start = U.weekStart(U.todayStr());
    var rows = ["mon", "gin"].map(function (id) {
      return { id: id, name: HV.kids[id].name, stars: S.summarizeWeek(id, start).stars };
    }).sort(function (a, b) {
      if (b.stars !== a.stars) return b.stars - a.stars;
      return a.name < b.name ? -1 : 1;
    });
    var box = el("div", { class: "rank-row" });
    var place = 1;
    rows.forEach(function (row, index) {
      if (index > 0 && row.stars < rows[index - 1].stars) place = index + 1;
      var card = el("div", { class: "rank-card" + (row.id === active ? " is-you" : "") });
      card.appendChild(el("span", { class: "rank-place", text: String(place) }));
      card.appendChild(kidPhoto(row.id, "sm"));
      card.appendChild(el("div", { class: "rank-copy" }, [
        el("strong", { text: row.name }),
        el("span", { text: row.stars + " sao" })
      ]));
      box.appendChild(card);
    });
    return box;
  }

  function dayRow(week) {
    var today = U.todayStr();
    var row = el("div", { class: "day-row" });
    week.days.forEach(function (day) {
      var pill = el("div", { class: "day-pill" + (day.date === today ? " is-today" : "") + (day.stats.stars ? " has-stars" : "") });
      pill.appendChild(el("span", { class: "dow", text: U.DOW_SHORT[day.dow] }));
      pill.appendChild(el("strong", { text: String(day.stats.stars) }));
      pill.appendChild(el("span", { text: "sao" }));
      row.appendChild(pill);
    });
    return row;
  }

  function milestoneRow(rewards, miles, stars) {
    var row = el("div", { class: "miles" });
    rewards.forEach(function (reward, i) {
      var target = miles.targets[i];
      var reached = stars >= target;
      var pct = Math.max(0, Math.min(100, Math.round((stars / target) * 100)));
      var card = el("article", { class: "mile" + (reached ? " is-reached" : "") });
      card.appendChild(el("span", { class: "mile-icon", text: reward.icon }));
      card.appendChild(el("h3", { text: reward.name }));
      card.appendChild(el("p", { text: target + " sao" }));
      var bar = el("div", { class: "bar" });
      var fill = el("span");
      fill.style.width = pct + "%";
      bar.appendChild(fill);
      card.appendChild(bar);
      card.appendChild(el("p", { class: "fine", text: reached ? "Đạt rồi" : stars + "/" + target }));
      row.appendChild(card);
    });
    return row;
  }

  function viewParents() {
    if (!state.draft) {
      var targets = S.data().settings.targets;
      state.draft = { mon: targets.mon.slice(), gin: targets.gin.slice() };
    }
    var root = el("section", { class: "parents" });
    root.appendChild(topbar({ title: "Sổ sao của bố mẹ", sub: "Mon và Gin", back: "#/" }));
    root.appendChild(el("p", { class: "lede", text: "Hai iPad dùng chung một sổ. Khi có mạng, sao gộp lại ở đây." }));
    if (HV.weekly) root.appendChild(HV.weekly.parentPanel());
    if (HV.stickers) root.appendChild(HV.stickers.parentPanel());
    root.appendChild(soundSetting());
    root.appendChild(syncLine());
    var grid = el("div", { class: "parents-grid" });
    grid.appendChild(parentKid("mon"));
    grid.appendChild(parentKid("gin"));
    root.appendChild(grid);
    root.appendChild(backupBox());
    root.appendChild(el("p", { class: "fine", text: "Gin: 1 sao khi đúng một phần, 2 sao từ 60%, 3 sao khi đúng hết. Mon: bài dễ tối đa 1 sao mỗi mục trong ngày, bài khó ×2 hoặc ×3. Sao đã có không bị bớt. Mốc tuần của Mon vẫn 15, 30 và 50." }));
    return root;
  }

  function soundSetting() {
    var on = S.data().settings.sound !== false;
    return el("div", { class: "sound-setting" }, [
      el("p", { text: "Âm thanh hiệu ứng" }),
      el("button", {
        class: "btn sound-toggle" + (on ? " btn-primary" : ""),
        "data-act": "toggle-sound",
        "data-setting": "sound",
        "aria-pressed": String(on),
        text: on ? "Đang bật" : "Đang tắt"
      })
    ]);
  }

  function parentKid(child) {
    var meta = HV.kids[child];
    var week = S.summarizeWeek(child, U.weekStart(U.todayStr()));
    var all = S.allTime(child);
    var card = el("article", { class: "parent-card kid-tint-" + child });
    card.appendChild(el("h2", { text: meta.name + " · tuần này " + week.stars + " sao" }));
    card.appendChild(subjectPills(week.bySubject, child));
    card.appendChild(el("p", { class: "muted", text: "Tất cả: " + all.stars + " sao · " + all.rounds + " bài · đúng " + all.correct + "/" + all.answered }));
    card.appendChild(el("h3", { text: "Mốc thưởng tuần" }));
    var editor = el("div", { class: "target-editor" });
    state.draft[child].forEach(function (value, index) {
      editor.appendChild(el("div", { class: "stepper" }, [
        el("button", { "data-act": "step", "data-child": child, "data-i": String(index), "data-dir": "-1", "aria-label": "Giảm mốc", text: "−" }),
        el("span", { text: String(value) }),
        el("button", { "data-act": "step", "data-child": child, "data-i": String(index), "data-dir": "1", "aria-label": "Tăng mốc", text: "+" })
      ]));
    });
    card.appendChild(editor);
    card.appendChild(el("button", { class: "btn btn-primary", "data-act": "save-targets", "data-child": child, text: "Lưu mốc của " + meta.name }));
    card.appendChild(el("h3", { text: "Từng ngày tuần này" }));
    week.days.forEach(function (day) {
      var block = el("div", { class: "day-log" });
      block.appendChild(el("strong", { text: U.DOW[day.dow] + " " + U.formatVi(day.date) }));
      if (!day.stats.exercisesDone) {
        block.appendChild(el("p", { class: "muted", text: "Chưa học" }));
      } else {
        block.appendChild(el("p", { text: day.stats.exercisesDone + " bài · đúng " + day.stats.correct + "/" + day.stats.answered + " · " + day.stats.stars + " sao" }));
        day.stats.items.forEach(function (item) {
          block.appendChild(el("p", { class: "log-item", text: "• " + subjectMeta(item.subject || "math").short + " — " + (item.title || item.id) + " — " + item.stars + " sao (" + item.correct + "/" + item.total + ")" }));
        });
      }
      card.appendChild(block);
    });
    var past = S.listWeeks(child).filter(function (w) { return w.weekStart !== week.weekStart; });
    card.appendChild(el("h3", { text: "Tuần trước" }));
    if (!past.length) card.appendChild(el("p", { class: "muted", text: "Chưa có." }));
    past.forEach(function (w) {
      card.appendChild(el("p", { class: "past-line", text: U.formatVi(w.weekStart) + "–" + U.formatVi(w.weekEnd) + ": " + w.stars + " sao, " + w.exercisesDone + " bài, đúng " + w.correct + "/" + w.answered }));
    });
    card.appendChild(el("button", { class: "text-link danger", "data-act": "ask-reset", "data-child": child, text: "Xóa tiến độ của " + meta.name }));
    return card;
  }

  function backupBox() {
    var box = el("section", { class: "backup" });
    box.appendChild(el("h2", { text: "Bản sao lưu" }));
    box.appendChild(el("p", { class: "muted", text: "Tải hoặc chép tệp JSON. Khôi phục sẽ gộp thêm, không xóa sao đang có." }));
    box.appendChild(el("div", { class: "backup-actions" }, [
      el("button", { class: "btn", "data-act": "export-file", text: "Tải tệp" }),
      el("button", { class: "btn", "data-act": "export-copy", text: "Chép bản sao" }),
      el("label", { class: "btn" }, [
        "Chọn tệp",
        el("input", { id: "import-file", type: "file", accept: "application/json,.json" })
      ])
    ]));
    box.appendChild(el("label", { class: "paste-label", text: "Hoặc dán bản sao" }));
    box.appendChild(el("textarea", { id: "import-text", rows: "4", placeholder: "Dán JSON vào đây" }));
    box.appendChild(el("button", { class: "btn btn-primary", "data-act": "import-paste", text: "Khôi phục từ chữ dán" }));
    return box;
  }

  function viewModal() {
    var modal = state.modal || {};
    var body = [];
    if (modal.type === "quit") {
      body = [
        el("h2", { text: "Dừng bài này nhé?" }),
        el("p", { text: "Sao chỉ được lưu khi làm xong bài." }),
        el("div", { class: "modal-actions" }, [
          el("button", { class: "btn btn-primary", "data-act": "modal-close", text: "Học tiếp" }),
          el("button", { class: "btn", "data-act": "quit-yes", text: "Dừng" })
        ])
      ];
    } else if (modal.type === "reset") {
      var name = HV.kids[modal.child].name;
      var stars = S.allTime(modal.child).stars;
      body = [
        el("h2", { text: "Xóa hết sao của " + name + "?" }),
        el("p", { text: "Sẽ mất " + stars + " sao trên máy này và trên sổ chung." }),
        el("div", { class: "modal-actions" }, [
          el("button", { class: "btn", "data-act": "modal-close", text: "Giữ lại" }),
          el("button", { class: "btn btn-danger", "data-act": "reset-yes", "data-child": modal.child, text: "Xóa" })
        ])
      ];
    } else if (modal.type === "import") {
      var preview = modal.preview;
      body = [
        el("h2", { text: "Gộp bản sao này?" }),
        el("p", { text: "Mon: " + preview.mon.stars + " sao, " + preview.mon.rounds + " bài." }),
        el("p", { text: "Gin: " + preview.gin.stars + " sao, " + preview.gin.rounds + " bài." }),
        el("div", { class: "modal-actions" }, [
          el("button", { class: "btn", "data-act": "modal-close", text: "Không" }),
          el("button", { class: "btn btn-primary", "data-act": "import-yes", text: "Gộp vào" })
        ])
      ];
    } else if (modal.type === "export-text") {
      body = [
        el("h2", { text: "Bản sao" }),
        el("textarea", { id: "export-text", rows: "8" }),
        el("div", { class: "modal-actions" }, [
          el("button", { class: "btn btn-primary", "data-act": "modal-close", text: "Đóng" })
        ])
      ];
    }
    var card = el("div", { class: "modal", role: "dialog", "aria-modal": "true" }, body);
    var back = el("div", { class: "modal-back" }, card);
    if (modal.type === "export-text") {
      setTimeout(function () {
        var area = document.getElementById("export-text");
        if (area) area.value = modal.text || "";
      }, 0);
    }
    return back;
  }

  function render() {
    freshCache = null;
    cleanup();
    var route = state.route;
    var child = route.child || (state.session && state.session.entry && state.session.entry.child) || "";
    applyChrome(child);
    document.title = route.name === "home" ? "Học vui" : "Học vui · " + (child ? HV.kids[child].name : "Bố mẹ");
    if (route.name !== "home" && HV.audio && HV.audio.stopCarol) {
      if (HV.audio.armCarol) HV.audio.armCarol();
      HV.audio.stopCarol();
    }
    var root = document.getElementById("app");
    clear(root);
    var shell = el("main", { class: "shell", "data-screen": route.name });
    if (route.name === "menu") shell.appendChild(viewMenu(route.child));
    else if (route.name === "subject") shell.appendChild(viewSubject(route.child, route.subject));
    else if (route.name === "level") shell.appendChild(viewEnglishLevel(route.child, route.level));
    else if (route.name === "band") shell.appendChild(viewBand(route.child, route.subject, route.band));
    else if (route.name === "category") shell.appendChild(viewCategory(route.child, route.subject, route.category));
    else if (route.name === "play") shell.appendChild(viewPlay());
    else if (route.name === "board") shell.appendChild(viewBoard(route.child));
    else if (route.name === "weekly" && HV.weekly) shell.appendChild(HV.weekly.view(route.child));
    else if (route.name === "memory" && HV.memory) shell.appendChild(HV.memory.view(route.child));
    else if (route.name === "stickers" && HV.stickers) shell.appendChild(HV.stickers.view(route.child));
    else if (route.name === "tangram" && HV.tangram) shell.appendChild(HV.tangram.view(route.child));
    else if (route.name === "shop" && HV.shop) shell.appendChild(HV.shop.view(route.child));
    else if (route.name === "nha-so" && HV.nhaSo) shell.appendChild(HV.nhaSo.view(route.child));
    else if (route.name === "ma-hinh" && HV.maHinh) shell.appendChild(HV.maHinh.view(route.child));
    else if (route.name === "noi-so" && HV.noiSo) shell.appendChild(HV.noiSo.view(route.child));
    else if (route.name === "dem-tranh" && HV.demTranh) shell.appendChild(HV.demTranh.view(route.child));
    else if (route.name === "ke-chuyen" && HV.story) shell.appendChild(HV.story.view(route.child));
    else if (route.name === "to-mau" && HV.coloring) shell.appendChild(HV.coloring.view(route.child));
    else if (route.name === "guong-bang" && HV.mirror) shell.appendChild(HV.mirror.view(route.child));
    else if (route.name === "con-keu" && HV.calls) shell.appendChild(HV.calls.view(route.child));
    else if (route.name === "bieu-do" && HV.graph) shell.appendChild(HV.graph.view(route.child));
    else if (route.name === "bau-troi" && HV.weather) shell.appendChild(HV.weather.view(route.child));
    else if (route.name === "noi-hinh" && HV.noiHinh) shell.appendChild(HV.noiHinh.view(route.child));
    else if (route.name === "ban-bong" && HV.balloons) shell.appendChild(HV.balloons.view(route.child));
    else if (route.name === "tach-so" && HV.tachSo) shell.appendChild(HV.tachSo.view(route.child));
    else if (route.name === "cho-pom" && HV.choPom) shell.appendChild(HV.choPom.view(route.child));
    else if (route.name === "san-sao" && HV.sanSao) shell.appendChild(HV.sanSao.view(route.child));
    else if (route.name === "tau-mau" && HV.tauMau) shell.appendChild(HV.tauMau.view(route.child));
    else if (route.name === "ghep-cau" && HV.ghepCau) shell.appendChild(HV.ghepCau.view(route.child));
    else if (route.name === "mat-than" && HV.matThan) shell.appendChild(HV.matThan.view(route.child));
    else if (route.name === "sudoku" && HV.sudoku) shell.appendChild(HV.sudoku.view(route.child));
    else if (route.name === "ghep-tranh" && HV.ghepTranh) shell.appendChild(HV.ghepTranh.view(route.child));
    else if (route.name === "vong-doi" && HV.vongDoi) shell.appendChild(HV.vongDoi.view(route.child));
    else if (route.name === "du-hanh" && HV.duHanh) shell.appendChild(HV.duHanh.view(route.child));
    else if (route.name === "danh-van" && HV.danhVan) shell.appendChild(HV.danhVan.view(route.child));
    else if (route.name === "khoi-bang" && HV.khoiBang) shell.appendChild(HV.khoiBang.view(route.child));
    else if (route.name === "pha-mau" && HV.phaMau) shell.appendChild(HV.phaMau.view(route.child));
    else if (route.name === "parents") shell.appendChild(viewParents());
    else shell.appendChild(viewHome());
    root.appendChild(shell);
    if (state.modal) root.appendChild(viewModal());
    if (state.toast) root.appendChild(el("div", { class: "toast", role: "status", text: state.toast }));
    if (route.name === "play" && state.session && state.session.phase === "quiz") mountCurrentQuestion();
    if (route.name === "home" && HV.audio && HV.audio.playCarol) HV.audio.playCarol();
  }

  function onRoute() {
    var route = parseRoute();
    var changed = routeKey(route) !== routeKey(state.route);
    var sameQuiz = route.name === "play" && state.route.name === "play" && state.route.id === route.id && state.session && state.session.phase === "quiz";
    if (changed && HV.speech) HV.speech.cancel();
    state.route = route;
    if (route.name === "play") {
      if (!sameQuiz) beginSession(route.id);
    } else {
      state.session = null;
      if (route.name !== "parents") state.draft = null;
    }
    render();
  }

  function updateToggles() {
    ["sound", "speech"].forEach(function (key) {
      var on = S.data().settings[key] !== false;
      document.querySelectorAll('[data-setting="' + key + '"]').forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(on));
        btn.classList.toggle("is-off", !on);
        if (key === "sound" && btn.classList.contains("icon-btn")) btn.textContent = on ? "🔔" : "🔕";
        if (key === "sound" && btn.classList.contains("sound-toggle")) {
          btn.textContent = on ? "Đang bật" : "Đang tắt";
          btn.classList.toggle("btn-primary", on);
        }
      });
    });
  }

  function updateSyncBadge() {
    document.querySelectorAll("[data-sync]").forEach(function (node) {
      if (node.classList.contains("sync-line")) node.textContent = syncText();
      else node.textContent = syncLabel();
    });
  }

  function readImportText(text) {
    try {
      var json = JSON.parse(text);
      var preview = S.previewImport(json);
      state.pendingImport = json;
      openModal({ type: "import", preview: preview });
    } catch (e) {
      toast(e && e.message ? e.message : "Tệp không đọc được.");
    }
  }

  function onClick(e) {
    HV.audio.unlock();
    var btn = e.target.closest("button");
    if (btn && !btn.closest(".stage") && !btn.classList.contains("choice")) {
      if (btn.classList.contains("kid-mon") || btn.classList.contains("kid-gin")) {
        if (HV.audio.stopCarol) HV.audio.stopCarol();
      }
      if (btn.classList.contains("kid-mon")) HV.audio.bark();
      else if (btn.classList.contains("kid-gin")) HV.audio.vroom();
      else if (!btn.classList.contains("speak-btn") && !btn.classList.contains("carol-btn") && !btn.classList.contains("today-toggle")) HV.audio.tap();
    }
    var goEl = e.target.closest("[data-go]");
    if (goEl) {
      var dest = goEl.getAttribute("data-go");
      if (state.session && state.session.phase === "quiz") {
        state.pendingExit = dest;
        openModal({ type: "quit" });
        return;
      }
      location.hash = dest;
      return;
    }
    var actEl = e.target.closest("[data-act]");
    if (!actEl) return;
    var act = actEl.getAttribute("data-act");
    if (act === "toggle-sound" || act === "toggle-speech") {
      var key = act === "toggle-sound" ? "sound" : "speech";
      S.setSetting(key, S.data().settings[key] === false);
      if (key === "speech" && S.data().settings.speech === false) HV.speech.cancel();
      updateToggles();
      return;
    }
    if (act === "replay-speech") {
      var session = state.session;
      if (session && session.phase === "quiz") {
        var q = session.questions[session.index];
        var again = voiceFor(session.entry.child);
        again.lang = q.lang === "en" ? "en" : "vi";
        HV.speech.speak(q.speak, again);
      }
      return;
    }
    if (act === "ask-quit") {
      openModal({ type: "quit" });
      return;
    }
    if (act === "modal-close") {
      state.pendingExit = null;
      closeModal();
      return;
    }
    if (act === "quit-yes") {
      var dest = state.pendingExit;
      state.pendingExit = null;
      closeModal();
      if (!dest) {
        var backChild = state.session && state.session.entry ? state.session.entry.child : "";
        dest = backChild ? "#/c/" + backChild + (state.session.entry ? "/" + subjectOf(state.session.entry) : "") : "#/";
      }
      location.hash = dest;
      return;
    }
    if (act === "replay") {
      if (state.session && state.session.entry) beginSession(state.session.entry.id);
      render();
      return;
    }
    if (act === "step") {
      var child = actEl.getAttribute("data-child");
      var index = Number(actEl.getAttribute("data-i"));
      var dir = Number(actEl.getAttribute("data-dir"));
      if (!state.draft) return;
      var next = state.draft[child].slice();
      next[index] = U.clamp(next[index] + dir, 1, 500);
      state.draft[child] = next;
      render();
      return;
    }
    if (act === "save-targets") {
      var who = actEl.getAttribute("data-child");
      var result = S.setTargets(who, state.draft[who]);
      toast(result.ok ? "Đã lưu mốc thưởng." : result.message);
      if (result.ok) state.draft = null;
      render();
      return;
    }
    if (act === "ask-reset") {
      openModal({ type: "reset", child: actEl.getAttribute("data-child") });
      return;
    }
    if (act === "reset-yes") {
      var kid = actEl.getAttribute("data-child");
      closeModal();
      S.resetChild(kid);
      state.draft = null;
      toast("Đã xóa tiến độ của " + HV.kids[kid].name + ".");
      render();
      return;
    }
    if (act === "export-file") {
      var payload = JSON.stringify(S.exportPayload(), null, 2);
      var blob = new Blob([payload], { type: "application/json" });
      var link = document.createElement("a");
      var url = URL.createObjectURL(blob);
      link.href = url;
      link.download = "hoc-vui-sao-" + U.todayStr() + ".json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      return;
    }
    if (act === "export-copy") {
      var text = JSON.stringify(S.exportPayload(), null, 2);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          toast("Đã chép. Hãy dán vào Ghi chú để giữ.");
        }).catch(function () {
          openModal({ type: "export-text", text: text });
        });
      } else openModal({ type: "export-text", text: text });
      return;
    }
    if (act === "import-paste") {
      var area = document.getElementById("import-text");
      readImportText(area ? area.value : "");
      return;
    }
    if (act === "import-yes" && state.pendingImport) {
      try {
        S.importPayload(state.pendingImport);
        closeModal();
        state.draft = null;
        toast("Đã gộp bản sao.");
        render();
      } catch (err) {
        toast(err && err.message ? err.message : "Không khôi phục được.");
      }
    }
  }

  function onChange(e) {
    if (e.target && e.target.id === "import-file" && e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function () { readImportText(String(reader.result || "")); };
      reader.onerror = function () { toast("Không đọc được tệp."); };
      reader.readAsText(e.target.files[0]);
      e.target.value = "";
    }
  }

  function loadDaily() {
    var date = U.todayStr();
    return fetch("content/daily/" + date + ".json", { cache: "no-cache" }).then(function (res) {
      if (res.status === 404) return { date: date, exercises: [], pending: false, error: false };
      if (!res.ok) return { date: date, exercises: [], pending: false, error: true };
      return res.json().then(function (json) {
        var exercises = Array.isArray(json.exercises) ? json.exercises.filter(function (ex) {
          if (!ex || !ex.id || !knownChild(ex.child) || !ex.title) return false;
          if (!(ex.generator || (ex.questions && ex.questions.length))) return false;
          if (ex.subject && ex.subject !== "math" && ex.subject !== "english" && ex.subject !== "vietnamese") return false;
          ex.subject = ex.subject || "math";
          return true;
        }) : [];
        var praise = Array.isArray(json.praise) ? json.praise.filter(function (line) {
          return typeof line === "string" && line.trim();
        }).map(function (line) { return line.trim(); }) : [];
        HV.dailyPraise = praise;
        HV.dailyMemory = Array.isArray(json.memory) ? json.memory : [];
        if (HV.engine && HV.engine.resetPraise) HV.engine.resetPraise();
        return { date: date, exercises: exercises, praise: praise, pending: false, error: false };
      });
    }).catch(function () {
      return { date: date, exercises: [], pending: false, error: true };
    });
  }

  HV.fresh = {
    done: freshDone,
    allDone: freshAll,
    className: function (done) { return done ? "is-played" : "is-new"; }
  };

  HV.ui = {
    render: render,
    setSync: function (info) {
      state.sync = info || state.sync;
      updateSyncBadge();
    },
    notify: function () {
      if (state.session && state.session.phase === "quiz") {
        updateSyncBadge();
        var pill = document.querySelector(".star-pill");
        if (pill && state.session.entry) pill.textContent = "★ " + weekStars(state.session.entry.child);
        return;
      }
      if (state.route.name === "weekly" && HV.weekly && HV.weekly.playing && HV.weekly.playing()) {
        updateSyncBadge();
        return;
      }
      if (state.route.name === "parents") state.draft = null;
      render();
    }
  };

  function boot() {
    document.addEventListener("pointerdown", function () {
      HV.audio.unlock();
      if (HV.speech.unlock) HV.speech.unlock();
      if (state.route && state.route.name === "home" && HV.audio.playCarol) HV.audio.playCarol();
    }, { passive: true });
    window.addEventListener("hashchange", onRoute);
    var app = document.getElementById("app");
    app.addEventListener("click", onClick);
    app.addEventListener("change", onChange);
    loadDaily().then(function (daily) {
      state.daily = daily;
      if (state.route.name === "play" && (!state.session || state.session.missing || state.session.empty)) {
        beginSession(state.route.id);
      }
      if (!(state.session && state.session.phase === "quiz" && document.getElementById("stage"))) render();
    });
    onRoute();
    if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(globalThis.HV = globalThis.HV || {});
