(function (HV) {
  "use strict";

  var ctx = null;
  var nodes = [];

  function context() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function enabled() {
    try { return HV.storage.data().settings.sound !== false; }
    catch (e) { return true; }
  }

  function track(node) {
    nodes.push(node);
    node.onended = function () {
      nodes = nodes.filter(function (n) { return n !== node; });
    };
  }

  function cut() {
    nodes.forEach(function (node) {
      try { node.stop(); } catch (e) {}
    });
    nodes = [];
  }

  function tone(freq, when, dur, type, gain) {
    var c = context();
    if (!c) return;
    dur = Math.max(dur, 0.04);
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), when + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(when);
    o.stop(when + dur + 0.02);
    track(o);
  }

  function glide(from, to, when, dur, type, gain) {
    var c = context();
    if (!c) return;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(Math.max(from, 40), when);
    o.frequency.exponentialRampToValueAtTime(Math.max(to, 40), when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(when);
    o.stop(when + dur + 0.02);
    track(o);
  }

  function noise(when, dur, gain, freq, q) {
    var c = context();
    if (!c) return;
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    var src = c.createBufferSource();
    src.buffer = buf;
    var filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q || 0.8;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(gain, 0.0002), when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(when);
    src.stop(when + dur + 0.02);
    track(src);
  }

  function play(seq) {
    try {
      var c = context();
      if (!c || !enabled()) return 0;
      var t0 = c.currentTime + 0.02;
      var end = 0;
      seq.forEach(function (n) {
        tone(n.f, t0 + n.t, n.d, n.type || "sine", n.g || 0.04);
        end = Math.max(end, n.t + n.d);
      });
      return end;
    } catch (e) {
      return 0;
    }
  }

  var CAROL_KEY = "hoc-vui-carol-mute";
  var carol = { master: null, nodes: [], timer: 0, playing: false, finished: false };
  var carolGen = 0;
  var carolListen = null;
  var NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, Bb4: 466.16, C5: 523.25 };
  /* We Wish You a Merry Christmas, one gentle verse, about 13 seconds. */
  var CAROL = [
    ["C4", 0.5], ["C4", 0.5], ["D4", 1], ["C4", 1], ["F4", 1], ["E4", 2],
    ["C4", 0.5], ["C4", 0.5], ["D4", 1], ["C4", 1], ["G4", 1], ["F4", 2],
    ["C4", 0.5], ["C4", 0.5], ["C5", 1], ["A4", 1], ["F4", 1], ["E4", 1], ["D4", 2],
    ["Bb4", 0.5], ["Bb4", 0.5], ["A4", 1], ["F4", 1], ["G4", 1], ["C5", 2]
  ];

  function carolMuted() {
    try { return localStorage.getItem(CAROL_KEY) === "1"; } catch (e) { return false; }
  }

  function setCarolMuted(on) {
    try { localStorage.setItem(CAROL_KEY, on ? "1" : "0"); } catch (e) {}
  }

  function carolState() {
    if (carolMuted()) return "muted";
    return carol.playing ? "playing" : "idle";
  }

  function emitCarol() {
    if (carolListen) {
      try { carolListen(carolState()); } catch (e) {}
    }
  }

  function bell(c, master, freq, when, dur, gain) {
    [
      { mul: 1, g: gain, d: dur },
      { mul: 2.01, g: gain * 0.22, d: Math.min(dur * 0.55, 0.42) },
      { mul: 3.98, g: gain * 0.05, d: Math.min(dur * 0.28, 0.18) },
      { mul: 0.5, g: gain * 0.16, d: Math.min(dur * 0.7, 0.55) }
    ].forEach(function (p) {
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq * p.mul, when);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(Math.max(p.g, 0.0002), when + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(p.d, 0.08));
      o.connect(g);
      g.connect(master);
      o.start(when);
      o.stop(when + Math.max(p.d, 0.08) + 0.04);
      carol.nodes.push(o);
    });
  }

  function stopCarol() {
    carolGen += 1;
    if (!carol.playing && !carol.master && !carol.nodes.length && !carol.timer) return;
    carol.playing = false;
    if (carol.timer) {
      clearTimeout(carol.timer);
      carol.timer = 0;
    }
    var master = carol.master;
    carol.master = null;
    var ringing = carol.nodes;
    carol.nodes = [];
    if (ctx && master) {
      try {
        var now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      } catch (e) {}
    }
    setTimeout(function () {
      ringing.forEach(function (node) { try { node.stop(); } catch (e) {} });
      if (master) try { master.disconnect(); } catch (e) {}
    }, 360);
    emitCarol();
  }

  function startCarol() {
    var c = context();
    if (!c || c.state === "suspended" || carolMuted() || carol.playing) return false;
    if (carol.timer) {
      clearTimeout(carol.timer);
      carol.timer = 0;
    }
    carol.nodes.forEach(function (node) { try { node.stop(); } catch (e) {} });
    carol.nodes = [];
    var master = c.createGain();
    var t0 = c.currentTime + 0.06;
    master.gain.setValueAtTime(0.0001, t0);
    master.gain.exponentialRampToValueAtTime(0.72, t0 + 0.45);
    master.connect(c.destination);
    carol.master = master;
    var q = 0.48;
    var at = 0;
    CAROL.forEach(function (step) {
      var beats = step[1];
      var dur = Math.min(1.15, 0.32 + beats * q * 0.8);
      bell(c, master, NOTE[step[0]], t0 + at, dur, beats >= 2 ? 0.05 : 0.042);
      at += beats * q;
    });
    carol.playing = true;
    carol.finished = false;
    carol.timer = setTimeout(function () {
      carol.playing = false;
      carol.finished = true;
      carol.timer = 0;
      carol.master = null;
      carol.nodes = [];
      emitCarol();
    }, Math.round((at + 1.3) * 1000));
    emitCarol();
    return true;
  }

  function playCarol(force) {
    if (carolMuted()) {
      emitCarol();
      return false;
    }
    if (carol.playing) return true;
    if (carol.finished && !force) return false;
    var c = context();
    if (!c) return false;
    var gen = carolGen;
    if (c.state === "suspended") {
      c.resume().then(function () {
        if (gen !== carolGen || carolMuted() || carol.playing) return;
        if (!force && carol.finished) return;
        startCarol();
      }).catch(function () {});
      return false;
    }
    return startCarol();
  }

  function toggleCarol() {
    if (!carolMuted() && carol.playing) {
      setCarolMuted(true);
      stopCarol();
      return;
    }
    setCarolMuted(false);
    carol.finished = false;
    playCarol(true);
  }

  HV.audio = {
    unlock: function () {
      try { context(); } catch (e) {}
    },
    cut: cut,
    playCarol: playCarol,
    stopCarol: stopCarol,
    armCarol: function () { carol.finished = false; },
    toggleCarol: toggleCarol,
    carolState: carolState,
    watchCarol: function (fn) {
      carolListen = fn;
      emitCarol();
    },
    tap: function () {
      return play([{ f: 880, t: 0, d: 0.045, g: 0.028, type: "sine" }]);
    },
    correct: function () {
      return play([
        { f: 784, t: 0, d: 0.1, g: 0.045 },
        { f: 1175, t: 0.06, d: 0.12, g: 0.04 },
        { f: 1568, t: 0.12, d: 0.18, g: 0.032 },
        { f: 2093, t: 0.16, d: 0.14, g: 0.02, type: "triangle" }
      ]);
    },
    wrong: function () {
      try {
        var c = context();
        if (!c || !enabled()) return 0;
        var t = c.currentTime + 0.02;
        glide(320, 140, t, 0.22, "sine", 0.04);
        tone(210, t + 0.08, 0.14, "triangle", 0.018);
        return 0.26;
      } catch (e) {
        return 0;
      }
    },
    star: function () {
      return play([
        { f: 1319, t: 0, d: 0.07, g: 0.03 },
        { f: 1760, t: 0.06, d: 0.12, g: 0.028 },
        { f: 2093, t: 0.12, d: 0.16, g: 0.02 }
      ]);
    },
    wish: function () {
      try {
        var c = context();
        if (!c || !enabled()) return 0;
        var t = c.currentTime + 0.02;
        noise(t, 0.5, 0.012, 780, 0.45);
        noise(t + 0.06, 0.62, 0.008, 1500, 0.35);
        glide(300, 494, t + 0.04, 0.46, "sine", 0.046);
        glide(494, 370, t + 0.5, 0.48, "sine", 0.034);
        glide(450, 740, t + 0.08, 0.55, "triangle", 0.01);
        [1047, 1319, 1568, 2093, 1568, 1319].forEach(function (f, i) {
          tone(f, t + 0.16 + i * 0.16, 0.32, "sine", 0.02);
          tone(f * 2, t + 0.16 + i * 0.16, 0.14, "triangle", 0.005);
        });
        return 1.3;
      } catch (e) {
        return 0;
      }
    },
    fanfare: function () {
      try {
        var c = context();
        if (!c || !enabled()) return 0;
        var t0 = c.currentTime + 0.02;
        [523, 659, 784, 1046].forEach(function (f, i) {
          tone(f, t0 + i * 0.11, i === 3 ? 0.28 : 0.14, "sine", 0.04);
        });
        [0.42, 0.52, 0.62, 0.72].forEach(function (t, i) {
          noise(t0 + t, 0.12, 0.016, 1400 + i * 180, 0.6);
        });
        return 0.9;
      } catch (e) {
        return 0;
      }
    },
    jingle: function () {
      return play([
        { f: 523, t: 0, d: 0.12, g: 0.04 },
        { f: 659, t: 0.1, d: 0.12, g: 0.04 },
        { f: 784, t: 0.2, d: 0.12, g: 0.042 },
        { f: 1046, t: 0.3, d: 0.16, g: 0.04 },
        { f: 1319, t: 0.44, d: 0.28, g: 0.036 }
      ]);
    },
    bark: function () {
      try {
        var c = context();
        if (!c || !enabled()) return 0;
        var t = c.currentTime + 0.02;
        noise(t, 0.09, 0.03, 480, 2.2);
        noise(t + 0.14, 0.11, 0.028, 560, 2);
        tone(520, t, 0.08, "sine", 0.02);
        tone(600, t + 0.14, 0.09, "sine", 0.018);
        return 0.3;
      } catch (e) {
        return 0;
      }
    },
    vroom: function () {
      try {
        var c = context();
        if (!c || !enabled()) return 0;
        var t = c.currentTime + 0.02;
        glide(110, 180, t, 0.22, "sawtooth", 0.02);
        glide(180, 90, t + 0.2, 0.22, "sawtooth", 0.016);
        noise(t, 0.4, 0.012, 180, 0.7);
        return 0.46;
      } catch (e) {
        return 0;
      }
    },
    toot: function () {
      return play([
        { f: 740, t: 0, d: 0.11, g: 0.05, type: "sine" },
        { f: 988, t: 0.18, d: 0.16, g: 0.045, type: "triangle" }
      ]);
    },
    pop: function () {
      try {
        var c = context();
        if (!c || !enabled()) return 0;
        var t = c.currentTime + 0.02;
        noise(t, 0.09, 0.07, 1400, 0.7);
        noise(t + 0.02, 0.07, 0.04, 700, 1.2);
        tone(880, t, 0.05, "triangle", 0.03);
        tone(520, t + 0.03, 0.08, "sine", 0.02);
        return 0.14;
      } catch (e) {
        return 0;
      }
    }
  };
})(globalThis.HV = globalThis.HV || {});
