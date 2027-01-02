(function (HV) {
  "use strict";

  var rnd = HV.util.rnd;
  var shuffle = HV.util.shuffle;

  var LETTERS = [
    { ch: "a", name: "a", sound: "a" },
    { ch: "ă", name: "ă", sound: "á" },
    { ch: "â", name: "â", sound: "ớ" },
    { ch: "b", name: "bờ", sound: "bờ" },
    { ch: "c", name: "cờ", sound: "cờ" },
    { ch: "d", name: "dờ", sound: "dờ" },
    { ch: "đ", name: "đờ", sound: "đờ" },
    { ch: "e", name: "e", sound: "e" },
    { ch: "ê", name: "ê", sound: "ê" },
    { ch: "g", name: "gờ", sound: "gờ" },
    { ch: "h", name: "hát", sound: "hát" },
    { ch: "i", name: "i", sound: "i" },
    { ch: "k", name: "ca", sound: "ca" },
    { ch: "l", name: "lờ", sound: "lờ" },
    { ch: "m", name: "mờ", sound: "mờ" },
    { ch: "n", name: "nờ", sound: "nờ" },
    { ch: "o", name: "o", sound: "o" },
    { ch: "ô", name: "ô", sound: "ô" },
    { ch: "ơ", name: "ơ", sound: "ơ" },
    { ch: "p", name: "pờ", sound: "pờ" },
    { ch: "q", name: "quờ", sound: "quờ" },
    { ch: "r", name: "rờ", sound: "rờ" },
    { ch: "s", name: "sờ", sound: "sờ" },
    { ch: "t", name: "tờ", sound: "tờ" },
    { ch: "u", name: "u", sound: "u" },
    { ch: "ư", name: "ư", sound: "ư" },
    { ch: "v", name: "vờ", sound: "vờ" },
    { ch: "x", name: "xờ", sound: "xờ" },
    { ch: "y", name: "i dài", sound: "i dài" }
  ];

  var GIN_LETTERS = ["a", "o", "e", "i", "u", "b", "m", "c"];

  var TONES = [
    { mark: "ngang", sample: "ba", say: "ba. Dấu ngang." },
    { mark: "huyền", sample: "bà", say: "bà. Dấu huyền." },
    { mark: "sắc", sample: "bá", say: "bá. Dấu sắc." },
    { mark: "hỏi", sample: "bả", say: "bả. Dấu hỏi." },
    { mark: "ngã", sample: "bã", say: "bã. Dấu ngã." },
    { mark: "nặng", sample: "bạ", say: "bạ. Dấu nặng." }
  ];

  var RHYMES = ["an", "am", "at", "ao", "au", "ăn", "ăng", "ong", "ông", "iêng", "ươn", "oang"];

  var SPELLS = [
    { say: "bờ a ba", word: "ba", other: ["bà", "bá", "be"], scene: "b + a" },
    { say: "bờ a ba huyền bà", word: "bà", other: ["ba", "bá", "bả"], scene: "b + a + huyền" },
    { say: "mờ a ma sắc má", word: "má", other: ["ma", "mà", "mẹ"], scene: "m + a + sắc" },
    { say: "mờ e me nặng mẹ", word: "mẹ", other: ["me", "bé", "má"], scene: "m + e + nặng" },
    { say: "bờ e be sắc bé", word: "bé", other: ["be", "bè", "mẹ"], scene: "b + e + sắc" },
    { say: "bờ o bo huyền bò", word: "bò", other: ["bo", "bó", "cá"], scene: "b + o + huyền" },
    { say: "cờ a ca sắc cá", word: "cá", other: ["ca", "cà", "bò"], scene: "c + a + sắc" },
    { say: "bờ i bi", word: "bi", other: ["ba", "be", "bo"], scene: "b + i" },
    { say: "bờ ô bô", word: "bô", other: ["bo", "ba", "bê"], scene: "b + ô" },
    { say: "mờ ơ mơ", word: "mơ", other: ["mo", "me", "ma"], scene: "m + ơ" },
    { say: "lờ a la", word: "la", other: ["le", "lo", "ba"], scene: "l + a" },
    { say: "vờ o vo", word: "vo", other: ["ve", "va", "bo"], scene: "v + o" }
  ];

  var VI_WORDS = [
    { emoji: "👩", word: "mẹ", say: "Đây là mẹ. Chữ nào đúng?" },
    { emoji: "👶", word: "bé", say: "Đây là bé. Chữ nào đúng?" },
    { emoji: "🐄", word: "bò", say: "Đây là con bò. Chữ nào đúng?" },
    { emoji: "🐟", word: "cá", say: "Đây là con cá. Chữ nào đúng?" },
    { emoji: "🐱", word: "mèo", say: "Đây là con mèo. Chữ nào đúng?" },
    { emoji: "🌸", word: "hoa", say: "Đây là hoa. Chữ nào đúng?" },
    { emoji: "🏠", word: "nhà", say: "Đây là nhà. Chữ nào đúng?" },
    { emoji: "🐔", word: "gà", say: "Đây là con gà. Chữ nào đúng?" }
  ];

  var VI_SENTENCES = [
    { emojis: ["👶", "🐱"], text: "Bé có mèo.", wrong: ["Mẹ có bò.", "Bé có cá."] },
    { emojis: ["👩", "🌸"], text: "Mẹ có hoa.", wrong: ["Bé có mèo.", "Mẹ có cá."] },
    { emojis: ["👶", "🐟"], text: "Bé thấy cá.", wrong: ["Bé thấy bò.", "Mẹ có hoa."] },
    { emojis: ["👩", "👶"], text: "Mẹ và bé.", wrong: ["Bò và cá.", "Bé có gà."] }
  ];

  var EN_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  var EN_PHONICS = [
    { letter: "A", say: "Which letter says a?" },
    { letter: "B", say: "Which letter says b?" },
    { letter: "C", say: "Which letter says k?" },
    { letter: "M", say: "Which letter says mmm?" },
    { letter: "S", say: "Which letter says sss?" },
    { letter: "T", say: "Which letter says t?" }
  ];
  var COLORS = [
    { name: "red", emoji: "🔴", vi: "đỏ" },
    { name: "blue", emoji: "🔵", vi: "xanh dương" },
    { name: "yellow", emoji: "🟡", vi: "vàng" },
    { name: "green", emoji: "🟢", vi: "xanh lá" },
    { name: "orange", emoji: "🟠", vi: "cam" },
    { name: "purple", emoji: "🟣", vi: "tím" },
    { name: "pink", emoji: "🩷", vi: "hồng" },
    { name: "black", emoji: "⚫", vi: "đen" }
  ];
  var EN_NUMBERS = [
    { n: "one", emoji: "⭐" },
    { n: "two", emoji: "⭐" },
    { n: "three", emoji: "⭐" },
    { n: "four", emoji: "⭐" },
    { n: "five", emoji: "⭐" }
  ];
  var ANIMALS = [
    { name: "cat", emoji: "🐱" },
    { name: "dog", emoji: "🐶" },
    { name: "bird", emoji: "🐦" },
    { name: "fish", emoji: "🐟" },
    { name: "cow", emoji: "🐄" },
    { name: "duck", emoji: "🦆" },
    { name: "pig", emoji: "🐷" },
    { name: "rabbit", emoji: "🐰" }
  ];
  var FAMILY = [
    { name: "mom", emoji: "👩" },
    { name: "dad", emoji: "👨" },
    { name: "baby", emoji: "👶" },
    { name: "sister", emoji: "👧" },
    { name: "brother", emoji: "👦" },
    { name: "grandma", emoji: "👵" }
  ];
  var FRUITS = [
    { name: "apple", emoji: "🍎" },
    { name: "banana", emoji: "🍌" },
    { name: "orange", emoji: "🍊" },
    { name: "grape", emoji: "🍇" },
    { name: "mango", emoji: "🥭" },
    { name: "watermelon", emoji: "🍉" }
  ];
  var BODY = [
    { name: "eye", emoji: "👁️" },
    { name: "ear", emoji: "👂" },
    { name: "nose", emoji: "👃" },
    { name: "mouth", emoji: "👄" },
    { name: "hand", emoji: "✋" },
    { name: "foot", emoji: "🦶" }
  ];

  function choiceQ(spec) {
    var n = spec.options.length;
    return {
      kind: "choice",
      lang: spec.lang || "vi",
      prompt: spec.prompt,
      speak: spec.speak || spec.prompt,
      explain: spec.explain || "",
      scene: spec.scene || null,
      columns: spec.columns || (n === 3 ? 3 : 2),
      variant: spec.variant === "cards" ? "cards" : "",
      choices: spec.options
    };
  }

  function textOpts(correct, pool, howMany) {
    var others = shuffle(pool.filter(function (x) { return x !== correct; })).slice(0, howMany - 1);
    return shuffle([{ text: correct, correct: true }].concat(others.map(function (x) {
      return { text: x, correct: false };
    })));
  }

  function take(bank, n) {
    return shuffle(bank).slice(0, Math.min(n, bank.length));
  }

  HV.subjectCategories.vietnamese = [
    { id: "letters", title: "Chữ cái", icon: "🅰️", kids: ["mon", "gin"], blurb: { mon: "29 chữ và âm", gin: "Nhìn chữ, nghe âm" } },
    { id: "tones", title: "Dấu thanh", icon: "🎵", kids: ["mon"], blurb: { mon: "Sắc huyền hỏi ngã nặng", gin: "" } },
    { id: "rhymes", title: "Vần", icon: "🔤", kids: ["mon"], blurb: { mon: "an, ông, iêng...", gin: "" } },
    { id: "spell", title: "Đánh vần", icon: "✨", kids: ["mon"], blurb: { mon: "Âm, vần, rồi tiếng", gin: "" } },
    { id: "words", title: "Từ và câu", icon: "🖼️", kids: ["mon"], blurb: { mon: "Nhìn tranh, đọc chữ", gin: "" } }
  ];

  HV.subjectCategories.english = [
    { id: "letters", title: "Alphabet", icon: "🅰️", kids: ["mon", "gin"], blurb: { mon: "Letters and sounds", gin: "A, B, and C" } },
    { id: "phonics", title: "Phonics", icon: "👂", kids: ["mon"], blurb: { mon: "Hear the sound", gin: "" } },
    { id: "colors", title: "Colors", icon: "🎨", kids: ["mon", "gin"], blurb: { mon: "Tên màu bằng tiếng Anh", gin: "Đỏ, vàng, xanh" } },
    { id: "numbers", title: "Numbers", icon: "🔟", kids: ["mon"], blurb: { mon: "One to five", gin: "" } },
    { id: "animals", title: "Animals", icon: "🐶", kids: ["mon", "gin"], blurb: { mon: "Con vật quen", gin: "Mèo, chó, chim, cá" } },
    { id: "family", title: "Family", icon: "👨‍👩‍👧", kids: ["mon"], blurb: { mon: "Mom, dad, baby", gin: "" } },
    { id: "fruits", title: "Fruits", icon: "🍎", kids: ["mon"], blurb: { mon: "Tên trái cây", gin: "" } },
    { id: "body", title: "Body", icon: "✋", kids: ["mon"], blurb: { mon: "Eye, ear, hand", gin: "" } },
    { id: "listen", title: "Listen", icon: "🎧", kids: ["mon", "gin"], blurb: { mon: "Chạm tranh vừa nghe", gin: "Nghe rồi chạm" } }
  ];

  function letterQuestions(pool, count, howMany, mode) {
    return take(pool, count).map(function (letter) {
      var names = pool.map(function (x) { return x.ch; });
      if (mode === "hear") {
        return choiceQ({
          prompt: "Nghe và chạm đúng chữ",
          speak: letter.sound,
          explain: "Đó là chữ " + letter.ch + ", âm " + letter.sound + ".",
          columns: howMany === 3 ? 3 : 2,
          options: textOpts(letter.ch, names, howMany)
        });
      }
      return choiceQ({
        prompt: "Đây là chữ gì?",
        speak: "Đây là chữ gì?",
        explain: "Chữ " + letter.ch + ". Âm " + letter.name + ".",
        scene: { layout: "digit", text: letter.ch },
        columns: howMany === 3 ? 3 : 2,
        options: textOpts(letter.ch, names, howMany)
      });
    });
  }

  HV.generators.viLetters = function (cfg) {
    var pool = LETTERS.filter(function (L) {
      if (cfg.set === "gin") return GIN_LETTERS.indexOf(L.ch) >= 0;
      if (cfg.set === "vowel") return "aăâeêioôơuưy".indexOf(L.ch) >= 0;
      return true;
    });
    return letterQuestions(pool, cfg.count || 4, cfg.choices || 4, cfg.mode || "see");
  };

  HV.generators.viTones = function (cfg) {
    var marks = TONES.map(function (t) { return t.mark; });
    return take(TONES, cfg.count || 4).map(function (tone) {
      return choiceQ({
        prompt: "Dấu gì?",
        speak: tone.say,
        explain: tone.sample + " mang dấu " + tone.mark + ".",
        scene: { layout: "digit", text: tone.sample },
        options: textOpts(tone.mark, marks, 4)
      });
    });
  };

  HV.generators.viRhymes = function (cfg) {
    return take(RHYMES, cfg.count || 4).map(function (rhyme) {
      return choiceQ({
        prompt: "Đây là vần gì?",
        speak: "Đọc vần. Đây là vần gì?",
        explain: "Vần " + rhyme + ".",
        scene: { layout: "digit", text: rhyme },
        options: textOpts(rhyme, RHYMES, 4)
      });
    });
  };

  HV.generators.viSpell = function (cfg) {
    return take(SPELLS, cfg.count || 4).map(function (item) {
      return choiceQ({
        prompt: "Đánh vần rồi chọn tiếng đúng",
        speak: item.say,
        explain: item.say + ".",
        scene: { layout: "equation", text: item.scene },
        options: textOpts(item.word, [item.word].concat(item.other), 4)
      });
    });
  };

  HV.generators.viWords = function (cfg) {
    var words = VI_WORDS.map(function (w) { return w.word; });
    return take(VI_WORDS, cfg.count || 4).map(function (item) {
      return choiceQ({
        prompt: "Chữ nào đúng?",
        speak: item.say,
        explain: "Đó là " + item.word + ".",
        scene: { layout: "emojis", items: [item.emoji] },
        options: textOpts(item.word, words, 3),
        columns: 3
      });
    });
  };

  HV.generators.viSentences = function (cfg) {
    return take(VI_SENTENCES, cfg.count || 3).map(function (item) {
      var texts = [item.text].concat(item.wrong);
      return choiceQ({
        prompt: "Câu nào đúng với tranh?",
        speak: "Nhìn tranh. Câu nào đúng?",
        explain: item.text,
        scene: { layout: "emojis", items: item.emojis },
        options: textOpts(item.text, texts, 3),
        columns: 1
      });
    });
  };

  // ---- Đánh vần nâng cao: vần, âm ghép, rồi cả hai ----------------------
  // Each word is [onset, rhyme, tone, picture]. The tone mark is placed by
  // RHYME_INFO (index of the vowel that carries it), so distractors with
  // other tones, onsets and rhymes are built rather than typed by hand.
  var ONSET_NAME = {
    "": "", b: "bờ", c: "cờ", k: "ca", d: "dờ", "đ": "đờ", g: "gờ", gh: "gờ", h: "hờ", l: "lờ", m: "mờ",
    n: "nờ", p: "pờ", r: "rờ", s: "sờ", t: "tờ", v: "vờ", x: "xờ", ch: "chờ", nh: "nhờ", th: "thờ", kh: "khờ",
    ph: "phờ", ng: "ngờ", ngh: "ngờ", tr: "trờ", gi: "di", qu: "quờ"
  };
  var ONSET_LOOKALIKE = {
    ch: ["tr", "c", "nh"], nh: ["n", "ng", "h"], th: ["t", "tr", "h"], kh: ["k", "h", "c"],
    ph: ["p", "b", "h"], k: ["c", "kh", "h"], ng: ["n", "nh", "gh"], tr: ["ch", "t", "r"], gi: ["d", "g", "r"],
    gh: ["g", "ng", "h"], ngh: ["ng", "nh", "gh"], p: ["b", "ph", "d"], s: ["x", "ch", "t"], h: ["kh", "n", "l"], n: ["m", "l", "ng"], t: ["đ", "th", "d"], l: ["n", "r", "t"], m: ["n", "b", "ng"], c: ["g", "t", "đ"], g: ["c", "d", "đ"], qu: ["c", "k", "h"], x: ["s", "c", "k"], r: ["d", "gi", "l"], d: ["đ", "b", "p"], "đ": ["d", "b", "t"]
  };
  var RHYME_INFO = {
    a: ["a", 0], e: ["e", 0], "ê": ["ê", 0], i: ["i", 0], o: ["o", 0], "ô": ["ô", 0], "ơ": ["ơ", 0], u: ["u", 0], "ư": ["ư", 0],
    an: ["a nờ an", 0], am: ["a mờ am", 0], ai: ["a i ai", 0], ao: ["a o ao", 0], eo: ["e o eo", 0],
    oi: ["o i oi", 0], "ôi": ["ô i ôi", 0], "ơi": ["ơ i ơi", 0], ui: ["u i ui", 0], on: ["o nờ on", 0],
    "ôm": ["ô mờ ôm", 0], em: ["e mờ em", 0], im: ["i mờ im", 0], in: ["i nờ in", 0], "ân": ["ớ nờ ân", 0],
    "âu": ["ớ u âu", 0], "ên": ["ê nờ ên", 0], ong: ["o ngờ ong", 0], "ăng": ["á ngờ ăng", 0],
    "ay": ["a y ay", 0], "ây": ["ớ y ây", 0], "ông": ["ô ngờ ông", 0],
    ang: ["a ngờ ang", 0], en: ["e nờ en", 0],
    "ăm": ["á mờ ăm", 0], "âm": ["ớ mờ âm", 0],
    "ơn": ["ơ nờ ơn", 0], ia: ["i a ia", 0], ua: ["u a ua", 0], "ôn": ["ô nờ ôn", 0], "ơm": ["ơ mờ ơm", 0], "ăn": ["á nờ ăn", 0], at: ["a tờ at", 0], ap: ["a pờ ap", 0],
    "ưa": ["ư a ưa", 0], it: ["i tờ it", 0], ut: ["u tờ ut", 0],
    au: ["a u au", 0], oc: ["o cờ oc", 0], "ôc": ["ô cờ ôc", 0], ac: ["a cờ ac", 0],
    um: ["u mờ um", 0], ung: ["u ngờ ung", 0], "ưng": ["ư ngờ ưng", 0],
    "ôp": ["ô pờ ôp", 0], "êt": ["ê tờ êt", 0],
    "ôt": ["ô tờ ôt", 0], "êp": ["ê pờ êp", 0],
    "ăt": ["á tờ ăt", 0], "ăp": ["á pờ ăp", 0],
    uc: ["u cờ uc", 0],
    ep: ["e pờ ep", 0], et: ["e tờ et", 0],
    un: ["u nờ un", 0],
    "ơt": ["ơ tờ ơt", 0], "ưc": ["ư cờ ưc", 0],
    "êm": ["ê mờ êm", 0],
    "âp": ["ớ pờ âp", 0], "êu": ["ê u êu", 0],
    oa: ["o a oa", 0], anh: ["a nhờ anh", 0],
    iu: ["i u iu", 0], ach: ["a chờ ach", 0],
    inh: ["i nhờ inh", 0],
    ich: ["i chờ ich", 0], oe: ["o e oe", 0],
    up: ["u pờ up", 0], "uôi": ["u ô i uôi", 1],
    oai: ["o a i oai", 1], "uông": ["u ô ngờ uông", 1],
    "ươi": ["ư ơ i ươi", 1], "iêu": ["i ê u iêu", 1],
    "iên": ["i ê nờ iên", 1], "ương": ["ư ơ ngờ ương", 1],
    "ươn": ["ư ơ nờ ươn", 1], "iêng": ["i ê ngờ iêng", 1],
    "uôn": ["u ô nờ uôn", 1], "uôc": ["u ô cờ uôc", 1],
    "uyên": ["u y ê nờ uyên", 2], "uyêt": ["u y ê tờ uyêt", 2],
    "ươc": ["ư ơ cờ ươc", 1], "uôt": ["u ô tờ uôt", 1],
    "iêc": ["i ê cờ iêc", 1], "iêt": ["i ê tờ iêt", 1],
    oan: ["o a nờ oan", 1], "iêm": ["i ê mờ iêm", 1],
    "uân": ["u ớ nờ uân", 1], "ươm": ["ư ơ mờ ươm", 1],
    "ât": ["ớ tờ ât", 0], "êch": ["ê chờ êch", 0],
    "ưu": ["ư u ưu", 0], "ươu": ["ư ơ u ươu", 1],
    "ưt": ["ư tờ ưt", 0]
  };
  // Near-miss rhymes used as wrong answers in the "Tiếng … có vần gì?" question,
  // so a mistake shows which sound she mixed up.
  var NEAR_RHYME = {
    an: ["am", "ăn", "ân", "at"], am: ["an", "ăm", "ơm", "ap"], ai: ["ay", "ao", "oi", "ui"], ao: ["au", "ai", "eo", "oi"],
    eo: ["ao", "ai", "em", "oi"], oi: ["ôi", "ơi", "ai", "ui"], "ôi": ["ơi", "oi", "ui", "ôm"], "ơi": ["ôi", "oi", "ơn", "ai"],
    ui: ["oi", "ôi", "in", "ai"], im: ["in", "em", "ơm", "ôm"], on: ["ôn", "ơn", "an", "ong"], em: ["en", "êm", "im", "eo"], in: ["im", "ên", "ân", "an"],
    "ân": ["ăn", "an", "ên", "ân"], "ên": ["en", "in", "ân", "ơn"], ong: ["ông", "on", "ăng", "ung"], "ông": ["ong", "ôn", "ôm", "ơng"],
    "ơm": ["ôm", "ơn", "am", "im"], en: ["ên", "an", "in", "em"], "ăng": ["ang", "ăn", "ong", "ân"], ang: ["ăng", "an", "ong", "am"], at: ["ap", "ăt", "an", "ât"], ap: ["at", "am", "ăp", "âp"], ay: ["ây", "ai", "ao", "au"],
    "ây": ["ay", "âu", "ân", "ai"], "âu": ["ao", "au", "ây", "ân"], "ăn": ["an", "ân", "ăng", "ăm"], "ôm": ["om", "ôn", "ơm", "ôi"],
    "ăm": ["am", "âm", "ăn", "ăng"], "âm": ["ăm", "am", "ôm", "ơm"],
    ia: ["ua", "ai", "iu", "ay"], ua: ["ia", "ai", "ao", "au"],
    "ơn": ["ôn", "on", "ơm", "ân"], "ôn": ["on", "ơn", "ôm", "ông"],
    "ưa": ["ua", "ia", "ưu", "ưn"], it: ["in", "im", "ut", "at"], ut: ["it", "ap", "at", "un"],
    au: ["ao", "âu", "ai", "ay"], oc: ["ôc", "ac", "on", "ong"], "ôc": ["oc", "ôn", "ông", "ôm"], ac: ["oc", "at", "ang", "ap"],
    um: ["im", "ôm", "ơm", "am"], ung: ["ong", "ông", "ang", "ăng"], "ưng": ["ung", "ưa", "ong", "ăng"],
    "ôp": ["ôt", "ôm", "ôn", "ôc"], "êt": ["êp", "ên", "en", "it"],
    "ôt": ["ôp", "ôc", "ôn", "ôm"], "êp": ["êt", "ên", "em", "ep"],
    "ăt": ["ăp", "at", "ăn", "ăng"], "ăp": ["ăt", "ap", "ăm", "ăn"],
    uc: ["ut", "um", "ung", "ôc"],
    ep: ["êp", "et", "em", "ap"], et: ["êt", "ep", "en", "at"],
    un: ["ung", "um", "ut", "on"],
    "ơt": ["ôt", "ơn", "ơm", "ut"], "ưc": ["uc", "ưng", "ưa", "ac"],
    "êm": ["em", "ên", "êt", "âm"],
    "âp": ["ap", "ăp", "âm", "ôp"], "êu": ["eo", "âu", "êm", "êt"],
    oa: ["ao", "oi", "ua", "ia"], anh: ["ang", "an", "ăng", "am"],
    iu: ["êu", "au", "in", "im"], ach: ["anh", "ich", "ac", "at"],
    inh: ["in", "anh", "im", "ênh"],
    ich: ["inh", "ach", "it", "in"], oe: ["oa", "oi", "eo", "em"],
    up: ["ut", "um", "ap", "ôp"], "uôi": ["ôi", "ui", "ua", "oi"],
    oai: ["oa", "ai", "oi", "ôi"], "uông": ["uôi", "ông", "ong", "ung"],
    "ươi": ["uôi", "ơi", "ưa", "ôi"], "iêu": ["êu", "iu", "ia", "eo"],
    "iên": ["ên", "in", "iêu", "iêng"], "ương": ["ươn", "ươi", "ưng", "uông"],
    "ươn": ["ương", "ươi", "ơn", "uôn"], "iêng": ["iên", "iêu", "ăng", "ên"],
    "uôn": ["uôi", "uông", "ôn", "ươn"], "uôc": ["uôn", "uôi", "ôc", "uc"],
    "uyên": ["iên", "uôn", "uyêt", "ên"], "uyêt": ["uyên", "êt", "ut", "uc"],
    "ươc": ["ươn", "ương", "ươi", "uôc"], "uôt": ["uôc", "uôn", "uôi", "ôt"],
    "iêc": ["iêt", "iêu", "iên", "uôc"], "iêt": ["iêc", "iên", "iêu", "uôt"],
    oan: ["oai", "oa", "an", "oăn"], "iêm": ["iên", "iêu", "iêt", "êm"],
    "uân": ["uôn", "uyên", "ân", "oan"], "ươm": ["ươn", "ương", "ươi", "ơm"],
    "ât": ["at", "ăt", "ân", "ôt"], "êch": ["ich", "êt", "ach", "êm"],
    "ưu": ["ưa", "iu", "êu", "ươu"], "ươu": ["ưu", "ươi", "ưa", "iêu"],
    "ưt": ["ưc", "ut", "ưng", "ưu"]
  };
  // Rhymes ending in c, ch, p, t only take dấu sắc or nặng, so wrong answers
  // built from other tones would not be real words.
  function toneOk(rhyme, tone) {
    return !/(c|ch|p|t)$/.test(rhyme) || tone === "sắc" || tone === "nặng";
  }
  var TONE_MARK = { ngang: "", "huyền": "̀", "sắc": "́", "hỏi": "̉", "ngã": "̃", "nặng": "̣" };
  var TONE_LIST = ["ngang", "huyền", "sắc", "hỏi", "ngã", "nặng"];
  var SPELL_STAGES = {
    van: [
      ["l", "ich", "nặng", "📅"], ["x", "ich", "sắc", "🔗"], ["x", "oe", "huyền", ""],
      ["c", "am", "ngang", "🍊"], ["t", "ai", "ngang", "👂"], ["t", "ao", "sắc", "🍎"], ["m", "eo", "huyền", "🐱"],
      ["k", "eo", "nặng", "🍬"], ["b", "ơi", "ngang", "🏊"], ["t", "ôm", "ngang", "🦐"], ["n", "ui", "sắc", "⛰️"],
      ["s", "ao", "ngang", "⭐"], ["b", "an", "huyền", ""], ["n", "ôi", "huyền", "🍲"], ["c", "on", "ngang", ""],
      ["l", "ai", "ngang", ""], ["đ", "ôi", "ngang", ""], ["m", "ai", "ngang", ""], ["b", "ong", "sắc", "⚽"],
      ["c", "ao", "ngang", ""], ["v", "ai", "ngang", ""], ["l", "on", "ngang", ""], ["b", "at", "sắc", "🥣"],
      ["h", "eo", "ngang", "🐷"], ["l", "eo", "ngang", ""], ["m", "ôi", "ngang", "👄"], ["g", "ôi", "sắc", ""], ["l", "on", "ngang", "🥫"],
      ["t", "in", "ngang", ""], ["x", "in", "ngang", ""], ["k", "in", "sắc", ""], ["s", "ong", "sắc", "🌊"], ["m", "ong", "ngang", ""],
      ["h", "at", "sắc", "🎤"], ["m", "at", "sắc", ""], ["c", "at", "sắc", "🏖️"], ["l", "at", "sắc", ""], ["đ", "ap", "nặng", ""], ["c", "ap", "sắc", ""],
      ["b", "ang", "hỏi", ""], ["v", "ang", "huyền", ""], ["s", "ang", "sắc", ""], ["m", "ang", "ngang", ""], ["l", "ang", "huyền", "🏘️"],
      ["r", "ăng", "ngang", "🦷"], ["b", "ăng", "ngang", "🧊"], ["m", "ăng", "ngang", "🎋"], ["t", "ăng", "nặng", "🎁"],
      ["c", "ơm", "ngang", "🍚"], ["r", "ơm", "ngang", "🌾"], ["b", "ơm", "ngang", ""], ["b", "ôn", "sắc", "4️⃣"], ["h", "ôn", "ngang", ""], ["t", "ăm", "sắc", "🛁"],
      ["g", "âu", "sắc", "🐻"], ["s", "âu", "ngang", "🐛"], ["c", "âu", "huyền", "🌉"], ["đ", "âu", "huyền", ""], ["n", "âu", "ngang", ""],
      ["b", "ia", "huyền", "📕"], ["m", "ia", "sắc", ""], ["đ", "ia", "ngã", "🍽️"], ["t", "ia", "ngang", ""], ["c", "ua", "ngang", "🦀"], ["v", "ua", "ngang", "👑"], ["m", "ua", "sắc", "💃"], ["m", "ua", "ngang", "🛒"],
      ["l", "ơn", "sắc", ""], ["s", "ơn", "ngang", "🎨"], ["h", "ơn", "ngang", ""],
      ["m", "ưa", "ngang", "🌧️"], ["d", "ưa", "ngang", "🍉"], ["c", "ưa", "hỏi", "🚪"], ["s", "ưa", "ngã", "🥛"], ["v", "it", "nặng", "🦆"], ["b", "ut", "sắc", "🖊️"],
      ["s", "en", "ngang", "🪷"], ["đ", "en", "huyền", "💡"], ["l", "en", "ngang", "🧶"], ["n", "ên", "sắc", "🕯️"], ["t", "ên", "ngang", ""], ["l", "ên", "ngang", ""], ["b", "ên", "sắc", ""],
      ["r", "au", "ngang", "🥬"], ["m", "au", "huyền", "🎨"], ["s", "au", "sắc", "6️⃣"], ["đ", "au", "ngang", ""], ["l", "au", "ngang", ""],
      ["s", "oc", "sắc", "🐿️"], ["c", "oc", "sắc", ""], ["t", "oc", "sắc", "💇"], ["h", "oc", "nặng", ""],
      ["t", "ay", "ngang", "✋"], ["m", "ay", "sắc", ""], ["b", "ay", "ngang", ""], ["h", "ay", "ngang", ""],
      ["m", "ôt", "nặng", "1️⃣"], ["c", "ôt", "nặng", ""], ["t", "ôt", "sắc", ""], ["h", "ôt", "nặng", ""], ["b", "êp", "sắc", ""], ["x", "êp", "sắc", ""], ["n", "êp", "sắc", ""],
      ["h", "ôp", "nặng", "📦"], ["l", "ôp", "sắc", "🛞"], ["x", "ôp", "sắc", ""], ["t", "êt", "sắc", ""], ["m", "êt", "nặng", "😫"], ["h", "êt", "sắc", ""],
      ["m", "ăt", "sắc", "👀"], ["b", "ăt", "sắc", ""], ["t", "ăt", "sắc", ""], ["c", "ăp", "nặng", "🎒"], ["b", "ăp", "sắc", "🌽"], ["g", "ăp", "nặng", ""], ["đ", "ăp", "sắc", ""],
      ["c", "ây", "ngang", "🌳"], ["m", "ây", "ngang", "☁️"], ["d", "ây", "ngang", ""], ["v", "ây", "nặng", ""], ["g", "ây", "nặng", ""],
      ["c", "ôc", "sắc", "🥛"], ["g", "ôc", "sắc", ""], ["b", "ôc", "sắc", ""], ["h", "ôc", "nặng", ""],
      ["c", "uc", "sắc", "🌼"], ["m", "uc", "sắc", ""], ["l", "uc", "sắc", ""], ["c", "uc", "nặng", ""],
      ["k", "ep", "nặng", "📎"], ["đ", "ep", "nặng", ""], ["h", "ep", "nặng", ""], ["x", "ep", "nặng", ""],
      ["v", "et", "nặng", "🦜"], ["k", "et", "sắc", ""], ["h", "et", "sắc", ""], ["t", "et", "sắc", ""],
      ["k", "em", "ngang", "🍦"], ["x", "em", "ngang", "👀"], ["đ", "em", "ngang", ""], ["k", "im", "ngang", "🪡"], ["t", "im", "sắc", "🟣"],
      ["c", "un", "sắc", "🐶"], ["b", "un", "sắc", "🍜"], ["l", "un", "huyền", ""], ["s", "un", "sắc", ""],
      ["m", "ưc", "nặng", "🦑"], ["b", "ưc", "sắc", ""], ["s", "ưc", "sắc", ""],
      ["b", "ơt", "sắc", ""], ["r", "ơt", "sắc", ""], ["v", "ơt", "sắc", ""], ["h", "ơt", "sắc", ""],
      ["r", "ưng", "huyền", "🌲"], ["m", "ưng", "huyền", ""], ["d", "ưng", "huyền", "🛑"], ["g", "ưng", "huyền", ""], ["s", "ưng", "ngang", ""],
      ["n", "âm", "sắc", "🍄"], ["m", "âm", "huyền", "🌱"], ["s", "âm", "sắc", ""], ["t", "âm", "sắc", ""], ["đ", "êm", "ngang", "🌙"], ["n", "êm", "nặng", "🛏️"], ["m", "êm", "huyền", ""],
      ["t", "âp", "nặng", "📓"], ["g", "âp", "sắc", ""], ["n", "âp", "sắc", ""], ["l", "âp", "sắc", ""],
      ["k", "êu", "ngang", ""], ["l", "êu", "huyền", "⛺"], ["m", "êu", "sắc", ""], ["n", "êu", "ngang", ""],
      ["h", "oa", "ngang", "🌸"], ["l", "oa", "ngang", "🔊"], ["t", "oa", "huyền", "🏢"],
      ["c", "anh", "ngang", "🍲"], ["b", "anh", "sắc", "🍰"], ["x", "anh", "ngang", ""], ["l", "anh", "huyền", ""], ["c", "anh", "sắc", ""],
      ["r", "iu", "huyền", "🪓"], ["x", "iu", "sắc", ""], ["l", "iu", "sắc", ""],
      ["s", "ach", "sắc", "📚"], ["t", "ach", "sắc", "☕"], ["c", "ach", "sắc", ""], ["s", "ach", "nặng", "🧼"], ["g", "ach", "nặng", "🧱"], ["l", "anh", "nặng", "🥶"],
      ["b", "ông", "ngang", "🌼"], ["s", "ông", "ngang", "🏞️"], ["h", "ông", "huyền", "🌹"], ["l", "ông", "ngang", "🪶"], ["c", "ông", "hỏi", ""],
      ["b", "inh", "huyền", "🏺"], ["k", "inh", "sắc", "👓"], ["l", "inh", "sắc", "💂"], ["x", "inh", "ngang", ""], ["m", "inh", "huyền", ""],
      ["c", "up", "sắc", "🏆"], ["s", "up", "sắc", "🍲"], ["b", "up", "sắc", ""], ["l", "up", "sắc", ""],
      ["m", "uôi", "sắc", "🧂"], ["s", "uôi", "sắc", "🏞️"], ["c", "uôi", "sắc", ""], ["n", "uôi", "ngang", ""], ["đ", "uôi", "ngang", ""],
      ["m", "ươi", "huyền", ""], ["c", "ươi", "huyền", "😄"], ["d", "iêu", "huyền", "🪁"], ["t", "iêu", "ngang", "🌶️"],
      ["k", "iên", "sắc", "🐜"], ["t", "iên", "ngang", "🧚"], ["b", "iên", "hỏi", "🌊"], ["t", "iên", "huyền", "💰"],
      ["x", "ương", "ngang", "🦴"], ["đ", "ương", "huyền", ""], ["s", "ương", "ngang", "🌫️"],
      ["v", "ươn", "huyền", "🌻"], ["s", "ươn", "huyền", ""], ["l", "ươn", "ngang", ""], ["m", "ươn", "nặng", ""],
      ["t", "iêng", "sắc", ""], ["m", "iêng", "nặng", "👄"], ["s", "iêng", "ngang", ""],
      ["b", "uôn", "huyền", "😔"], ["c", "uôn", "sắc", ""], ["m", "uôn", "sắc", ""], ["c", "uôn", "nặng", "🧻"], ["l", "uôn", "ngang", ""],
      ["c", "uôc", "sắc", "⛏️"], ["g", "uôc", "sắc", ""], ["b", "uôc", "nặng", ""],
      ["h", "uyên", "huyền", ""], ["l", "uyên", "nặng", ""], ["d", "uyên", "ngang", ""],
      ["t", "uyêt", "sắc", "❄️"], ["t", "uyêt", "nặng", ""],
      ["x", "iêc", "sắc", "🎪"], ["v", "iêc", "nặng", ""], ["t", "iêc", "nặng", "🎉"], ["b", "iêt", "sắc", ""], ["v", "iêt", "sắc", "✍️"], ["t", "iêt", "sắc", ""],
      ["n", "ươc", "sắc", "💧"], ["b", "ươc", "sắc", "👣"], ["đ", "ươc", "nặng", ""], ["ch", "uôt", "nặng", "🐭"], ["s", "uôt", "sắc", ""], ["t", "uôt", "nặng", ""], ["n", "uôt", "sắc", ""],
      ["t", "oan", "sắc", "➕"], ["ng", "oan", "ngang", "🌟"], ["đ", "oan", "huyền", "🚆"], ["kh", "oan", "ngang", "🔩"], ["l", "oan", "ngang", ""],
      ["t", "iêm", "ngang", "💉"], ["k", "iêm", "sắc", "🗡️"], ["d", "iêm", "ngang", ""], ["n", "iêm", "huyền", ""],
      ["x", "oai", "huyền", "🥭"], ["l", "oai", "huyền", ""], ["x", "uông", "sắc", ""], ["m", "uông", "sắc", ""], ["c", "uông", "sắc", ""], ["l", "uông", "sắc", ""],
      ["x", "uân", "ngang", "🌸"], ["t", "uân", "huyền", "📅"], ["kh", "uân", "ngang", ""],
      ["b", "ươm", "sắc", "🦋"], ["g", "ươm", "ngang", "🗡️"],
      ["t", "ât", "sắc", "🧦"], ["m", "ât", "nặng", "🍯"], ["đ", "ât", "sắc", ""], ["g", "ât", "nặng", ""], ["v", "ât", "nặng", ""],
      ["", "êch", "sắc", "🐸"], ["l", "êch", "nặng", ""],
      ["c", "ưu", "huyền", "🐑"], ["l", "ưu", "nặng", ""], ["h", "ươu", "ngang", "🦌"], ["b", "ươu", "sắc", ""],
      ["m", "ưt", "sắc", ""], ["n", "ưt", "sắc", ""], ["s", "ưt", "sắc", ""], ["b", "ưt", "sắc", ""], ["l", "ưt", "sắc", ""]
    ],
    ghep: [
      ["nh", "a", "huyền", "🏠"], ["ch", "o", "sắc", "🐶"], ["th", "o", "hỏi", "🐰"], ["nh", "o", "ngang", "🍇"],
      ["ph", "ơ", "hỏi", "🍜"], ["gh", "ê", "sắc", "🪑"], ["ng", "ô", "ngang", "🌽"], ["tr", "a", "huyền", "🍵"],
      ["kh", "i", "hỏi", "🐒"], ["gi", "o", "sắc", "💨"], ["qu", "a", "hỏi", ""], ["qu", "a", "huyền", "🎁"], ["ch", "e", "ngang", ""],
      ["th", "ư", "ngang", "✉️"], ["kh", "ê", "sắc", ""], ["tr", "e", "ngang", ""], ["ch", "ơ", "nặng", ""], ["k", "e", "hỏi", ""], ["k", "ê", "sắc", ""], ["k", "i", "huyền", ""]
    ],
    mix: [
      ["kh", "oe", "ngang", ""], ["th", "ich", "sắc", ""],
      ["ch", "im", "ngang", "🐦"], ["ch", "ân", "ngang", "🦶"], ["ch", "ai", "ngang", "🍾"], ["ch", "ao", "sắc", "🥣"],
      ["nh", "ên", "nặng", "🕷️"], ["tr", "âu", "ngang", "🐃"], ["tr", "ăng", "ngang", "🌙"], ["th", "ia", "huyền", "🥄"], ["ch", "ua", "ngang", "🍋"], ["ch", "ua", "huyền", ""], ["ch", "ia", "ngang", ""], ["th", "ơm", "ngang", ""],
      ["kh", "oi", "sắc", ""], ["ng", "ôi", "ngang", ""], ["nh", "an", "ngã", ""], ["th", "am", "hỏi", ""],
      ["ph", "ao", "ngang", ""], ["gi", "oi", "hỏi", ""], ["kh", "ăn", "ngang", ""], ["ng", "u", "hỏi", "😴"],
      ["tr", "ơi", "huyền", ""], ["tr", "eo", "huyền", ""], ["ng", "ôi", "ngang", ""],
      ["qu", "at", "nặng", ""], ["gi", "o", "hỏi", "🧺"], ["th", "ap", "sắc", "🗼"], ["kh", "at", "sắc", ""], ["ch", "ay", "nặng", "🏃"], ["ng", "ay", "huyền", ""],
      ["kh", "en", "ngang", ""], ["tr", "ên", "ngang", ""], ["qu", "ên", "ngang", ""],
      ["th", "ơm", "ngang", "🍍"], ["tr", "ôn", "sắc", ""], ["ng", "ưa", "nặng", "🐴"], ["th", "it", "nặng", "🥩"], ["tr", "ưa", "ngang", ""], ["ch", "ư", "ngã", ""], ["qu", "ê", "ngang", ""], ["qu", "a", "hỏi", "🍎"], ["qu", "ân", "huyền", "👖"], ["qu", "at", "nặng", ""], ["ch", "âu", "nặng", "🪴"], ["tr", "âu", "ngang", "🐃"], ["tr", "ơn", "ngang", ""],
      ["gi", "ay", "huyền", "👟"], ["ng", "ay", "huyền", ""], ["th", "ây", "huyền", ""], ["tr", "ơi", "huyền", "🌤️"], ["kh", "oc", "sắc", "😢"], ["ch", "ao", "huyền", ""], ["nh", "au", "ngang", ""], ["qu", "a", "nặng", ""],
      ["nh", "ăt", "nặng", ""], ["gi", "ăt", "nặng", ""], ["th", "ăt", "sắc", ""], ["ng", "ăm", "sắc", ""], ["th", "ăm", "ngang", ""],
      ["ch", "uc", "sắc", ""], ["tr", "uc", "sắc", ""], ["ng", "oc", "nặng", "💎"], ["th", "oc", "sắc", ""],
      ["ch", "ep", "sắc", ""], ["kh", "ep", "sắc", ""], ["kh", "et", "sắc", ""], ["nh", "et", "sắc", ""],
      ["nh", "im", "sắc", "🦔"], ["ph", "im", "ngang", "🎬"], ["tr", "ưng", "sắc", "🥚"],
      ["th", "ơt", "sắc", ""], ["th", "ưc", "sắc", ""],
      ["ch", "âm", "nặng", ""], ["th", "êm", "ngang", ""],
      ["th", "âp", "sắc", ""], ["nh", "âp", "sắc", ""], ["tr", "êu", "ngang", ""], ["kh", "êu", "huyền", ""],
      ["kh", "ach", "sắc", ""], ["ch", "anh", "ngang", "🍋"], ["tr", "anh", "ngang", "🖼️"], ["nh", "anh", "ngang", ""], ["th", "anh", "ngang", ""],
      ["ph", "ô", "sắc", "🏙️"], ["nh", "ân", "ngã", "💍"], ["gi", "ương", "huyền", "🛏️"], ["tr", "ai", "sắc", ""], ["ch", "iêng", "ngang", ""],
      ["tr", "ương", "huyền", "🏫"], ["kh", "iên", "ngang", "🛡️"], ["ch", "iêu", "huyền", "🌇"], ["ng", "ươi", "huyền", "🧑"], ["th", "ông", "ngang", "🌲"], ["tr", "ông", "sắc", "🥁"], ["th", "ang", "ngang", "🪜"], ["ch", "uôi", "sắc", "🍌"], ["kh", "oai", "ngang", "🥔"], ["ng", "oai", "huyền", ""], ["ch", "uông", "ngang", "🔔"], ["ch", "uông", "huyền", ""], ["ch", "up", "nặng", ""], ["th", "up", "sắc", ""], ["gi", "un", "ngang", "🪱"], ["gh", "im", "ngang", "📌"],
      ["th", "uôc", "sắc", "💊"], ["th", "ươc", "sắc", "📏"], ["nh", "iêt", "nặng", "🌡️"], ["qu", "a", "hỏi", "🍎"], ["gi", "ay", "huyền", "👟"], ["kh", "ăn", "ngang", "🧣"], ["tr", "ăng", "ngang", "🌙"], ["gh", "ê", "sắc", "🪑"],
      ["kh", "ươu", "sắc", ""], ["ngh", "e", "ngang", ""], ["ngh", "e", "sắc", ""], ["ngh", "i", "hỏi", ""], ["ngh", "ê", "huyền", ""],
      ["th", "uyên", "huyền", "⛵"], ["ch", "uyên", "nặng", ""], ["ch", "uyên", "huyền", ""]
    ]
  };

  function toned(rhyme, tone) {
    var info = RHYME_INFO[rhyme] || [rhyme, 0];
    var mark = TONE_MARK[tone] || "";
    if (!mark) return rhyme;
    var at = info[1] + 1;
    return (rhyme.slice(0, at) + mark + rhyme.slice(at)).normalize("NFC");
  }
  function makeWord(onset, rhyme, tone) {
    return onset + toned(rhyme, tone);
  }
  function spellSay(w) {
    var plain = w[0] + w[1];
    var full = makeWord(w[0], w[1], w[2]);
    var rhymeHasEnd = w[1].length > 1 && RHYME_INFO[w[1]];
    if (!w[0]) return RHYME_INFO[w[1]][0] + (w[2] !== "ngang" ? ". " + w[2] + " " + full : "");
    var say = (rhymeHasEnd ? RHYME_INFO[w[1]][0] + ". " : "") + ONSET_NAME[w[0]] + " " + w[1] + " " + plain;
    if (w[2] !== "ngang") say += " " + w[2] + " " + full;
    return say;
  }
  function spellExplain(w) {
    var plain = w[0] + w[1];
    var full = makeWord(w[0], w[1], w[2]);
    var s = ONSET_NAME[w[0]].charAt(0).toUpperCase() + ONSET_NAME[w[0]].slice(1) + " " + w[1] + " " + plain + ".";
    if (!w[0]) s = RHYME_INFO[w[1]][0].charAt(0).toUpperCase() + RHYME_INFO[w[1]][0].slice(1) + ".";
    if (w[2] !== "ngang") s += " Thêm dấu " + w[2] + " thành " + full + ".";
    if (w[0] === "ngh") s += " Âm ngờ viết bằng ba chữ n, g và h. Trước e, ê, i ta viết ngh.";
    else if (w[0].length === 2) s += " Âm " + ONSET_NAME[w[0]] + " viết bằng hai chữ " + w[0].charAt(0) + " và " + w[0].charAt(1) + ".";
    return s;
  }
  function uniq(list) {
    var seen = {};
    return list.filter(function (x) { if (!x || seen[x]) return false; seen[x] = true; return true; });
  }
  function wordDistractors(w) {
    // One wrong tone, one look-alike onset, one near rhyme, so each wrong
    // answer tests a different part of the spelling.
    var full = makeWord(w[0], w[1], w[2]);
    var byTone = shuffle(TONE_LIST.filter(function (t) { return t !== w[2] && toneOk(w[1], t); }).map(function (t) { return makeWord(w[0], w[1], t); }));
    var byOnset = shuffle((ONSET_LOOKALIKE[w[0]] || ["b", "m", "t", "l", "n"]).filter(function (o) { return o !== w[0]; })
      .map(function (o) { return makeWord(o, w[1], w[2]); }));
    var byRhyme = shuffle(Object.keys(RHYME_INFO).filter(function (r) {
      return r !== w[1] && toneOk(r, w[2]) && Math.abs(r.length - w[1].length) <= 1 && (r.charAt(0) === w[1].charAt(0) || r.slice(-1) === w[1].slice(-1));
    }).map(function (r) { return makeWord(w[0], r, w[2]); }));
    var picked = uniq([byTone[0], byOnset[0], byRhyme[0]].concat(byTone.slice(1), byRhyme.slice(1)))
      .filter(function (x) { return x !== full; });
    return picked.slice(0, 3);
  }
  function opts(correct, wrongs) {
    return shuffle([{ text: correct, correct: true }].concat(wrongs.map(function (x) { return { text: x, correct: false }; })));
  }
  function spellPlusQuestion(w, type) {
    var full = makeWord(w[0], w[1], w[2]);
    if (type === "rhyme" && w[1].length > 1) {
      var rhymes = uniq((NEAR_RHYME[w[1]] || []).filter(function (r) { return RHYME_INFO[r] && r !== w[1]; })
        .concat(shuffle(Object.keys(RHYME_INFO).filter(function (r) { return r.length > 1 && r !== w[1]; })))).slice(0, 3);
      return choiceQ({
        prompt: "Tiếng " + full + " có vần gì?",
        speak: "Tiếng " + full + " có vần gì?",
        explain: spellExplain(w) + " Vần là " + w[1] + ": " + RHYME_INFO[w[1]][0] + ".",
        scene: { layout: "digit", text: full },
        options: opts(w[1], rhymes)
      });
    }
    if (type === "onset" && w[0].length >= 2) {
      var onsets = uniq((ONSET_LOOKALIKE[w[0]] || []).concat(["n", "h", "t"])).filter(function (o) { return o !== w[0]; }).slice(0, 3);
      return choiceQ({
        prompt: "Tiếng " + full + " bắt đầu bằng âm gì?",
        speak: "Tiếng " + full + " bắt đầu bằng âm gì?",
        explain: full.charAt(0).toUpperCase() + full.slice(1) + " bắt đầu bằng " + ONSET_NAME[w[0]] + ", viết là " + w[0] + ".",
        scene: { layout: "digit", text: full },
        options: opts(w[0], onsets)
      });
    }
    if (type === "picture" && w[3]) {
      return choiceQ({
        prompt: "Tranh này là tiếng nào?",
        speak: "Nhìn tranh. Chữ nào viết đúng?",
        explain: spellExplain(w),
        scene: { layout: "emojis", items: [w[3]] },
        options: opts(full, wordDistractors(w))
      });
    }
    if (type === "hear") {
      return choiceQ({
        prompt: "Nghe rồi chọn chữ viết đúng",
        speak: "Chọn chữ " + full,
        explain: spellExplain(w),
        options: opts(full, wordDistractors(w))
      });
    }
    var parts = (w[0] ? w[0] + " + " : "") + w[1] + (w[2] !== "ngang" ? " + " + w[2] : "");
    return choiceQ({
      prompt: "Đánh vần rồi chọn tiếng đúng",
      speak: spellSay(w),
      explain: spellExplain(w),
      scene: { layout: "equation", text: parts },
      options: opts(full, wordDistractors(w))
    });
  }
  HV.spellPlus = { stages: SPELL_STAGES, word: makeWord, question: spellPlusQuestion };

  HV.generators.viSpellPlus = function (cfg) {
    var stage = cfg.stage || "van";
    var bank = stage === "all" ? SPELL_STAGES.van.concat(SPELL_STAGES.ghep, SPELL_STAGES.mix) : (SPELL_STAGES[stage] || SPELL_STAGES.van);
    var types = cfg.types || (stage === "ghep" ? ["build", "build", "onset", "picture", "hear"] :
      stage === "van" ? ["build", "build", "rhyme", "picture", "hear"] : ["build", "rhyme", "onset", "picture", "hear"]);
    return take(bank, cfg.count || 6).map(function (w, i) {
      var t = types[i % types.length];
      if (t === "picture" && !w[3]) t = "build";
      if (t === "rhyme" && w[1].length < 2) t = "build";
      if (t === "onset" && w[0].length < 2) t = "build";
      return spellPlusQuestion(w, t);
    });
  };

  function enWord(bank, count, howMany, prompt, speakOf) {
    var names = bank.map(function (x) { return x.name; });
    return take(bank, count).map(function (item) {
      return choiceQ({
        lang: "en",
        prompt: prompt,
        speak: speakOf(item),
        explain: "It is " + item.name + ".",
        scene: { layout: "emojis", items: [item.emoji] },
        columns: howMany === 3 ? 3 : 2,
        options: textOpts(item.name, names, howMany)
      });
    });
  }

  function hashSeed(text) {
    var h = 2166136261;
    String(text || "").split("").forEach(function (ch) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619);
    });
    return h >>> 0;
  }

  function makeRand(seed) {
    if (!seed) return Math.random;
    var x = hashSeed(seed) || 1;
    return function () {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
      return x / 4294967296;
    };
  }

  function seededShuffle(arr, rand) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  var LISTEN_THEMES = {
    colors: [
      { id: "red", name: "red", emoji: "🍎", color: "#ef4444" },
      { id: "blue", name: "blue", emoji: "🔵", color: "#3b82f6" },
      { id: "yellow", name: "yellow", emoji: "⭐", color: "#eab308" },
      { id: "green", name: "green", emoji: "🍏", color: "#22c55e" },
      { id: "orange", name: "orange", emoji: "🍊", color: "#f97316" },
      { id: "purple", name: "purple", emoji: "🍇", color: "#a855f7" },
      { id: "pink", name: "pink", emoji: "🌸", color: "#ec4899" },
      { id: "black", name: "black", emoji: "🖤", color: "#111827" },
      { id: "white", name: "white", emoji: "☁️", color: "#f8fafc" },
      { id: "brown", name: "brown", emoji: "🐻", color: "#92400e" }
    ],
    animals: [
      { id: "cat", name: "cat", emoji: "🐱" },
      { id: "dog", name: "dog", emoji: "🐶" },
      { id: "bird", name: "bird", emoji: "🐦" },
      { id: "fish", name: "fish", emoji: "🐟" },
      { id: "cow", name: "cow", emoji: "🐄" },
      { id: "duck", name: "duck", emoji: "🦆" },
      { id: "pig", name: "pig", emoji: "🐷" },
      { id: "rabbit", name: "rabbit", emoji: "🐰" },
      { id: "lion", name: "lion", emoji: "🦁" },
      { id: "frog", name: "frog", emoji: "🐸" },
      { id: "bear", name: "bear", emoji: "🐻" },
      { id: "monkey", name: "monkey", emoji: "🐵" }
    ],
    fruits: [
      { id: "apple", name: "apple", emoji: "🍎" },
      { id: "banana", name: "banana", emoji: "🍌" },
      { id: "orange-fruit", name: "orange", emoji: "🍊" },
      { id: "grape", name: "grape", emoji: "🍇" },
      { id: "mango", name: "mango", emoji: "🥭" },
      { id: "watermelon", name: "watermelon", emoji: "🍉" },
      { id: "strawberry", name: "strawberry", emoji: "🍓" },
      { id: "peach", name: "peach", emoji: "🍑" }
    ],
    vehicles: [
      { id: "car", name: "car", emoji: "🚗" },
      { id: "bus", name: "bus", emoji: "🚌" },
      { id: "truck", name: "truck", emoji: "🚚" },
      { id: "train", name: "train", emoji: "🚂" },
      { id: "plane", name: "plane", emoji: "✈️" },
      { id: "boat", name: "boat", emoji: "⛵" }
    ],
    body: [
      { id: "eye", name: "eye", emoji: "👁️" },
      { id: "ear", name: "ear", emoji: "👂" },
      { id: "nose", name: "nose", emoji: "👃" },
      { id: "mouth", name: "mouth", emoji: "👄" },
      { id: "hand", name: "hand", emoji: "✋" },
      { id: "foot", name: "foot", emoji: "🦶" }
    ],
    toys: [
      { id: "balloon", name: "balloon", emoji: "🎈" },
      { id: "teddy", name: "teddy", emoji: "🧸" },
      { id: "ball", name: "ball", emoji: "⚽" },
      { id: "kite", name: "kite", emoji: "🪁" },
      { id: "dice", name: "dice", emoji: "🎲" },
      { id: "yoyo", name: "yo-yo", emoji: "🪀" }
    ],
    shapes: [
      { id: "circle", name: "circle", shape: "circle", color: "#3b82f6" },
      { id: "square", name: "square", shape: "square", color: "#ef4444" },
      { id: "triangle", name: "triangle", shape: "triangle", color: "#22c55e" },
      { id: "star-shape", name: "star", shape: "star", color: "#eab308" },
      { id: "heart", name: "heart", shape: "heart", color: "#ec4899" },
      { id: "diamond", name: "diamond", shape: "diamond", color: "#a855f7" }
    ],
    numbers: [
      { id: "n1", name: "one", emoji: "1️⃣" },
      { id: "n2", name: "two", emoji: "2️⃣" },
      { id: "n3", name: "three", emoji: "3️⃣" },
      { id: "n4", name: "four", emoji: "4️⃣" },
      { id: "n5", name: "five", emoji: "5️⃣" },
      { id: "n6", name: "six", emoji: "6️⃣" },
      { id: "n7", name: "seven", emoji: "7️⃣" },
      { id: "n8", name: "eight", emoji: "8️⃣" },
      { id: "n9", name: "nine", emoji: "9️⃣" },
      { id: "n10", name: "ten", emoji: "🔟" }
    ],
    heroes: [
      { id: "hero", name: "superhero", emoji: "🦸" },
      { id: "lightning", name: "lightning", emoji: "⚡" },
      { id: "hero-star", name: "star", emoji: "⭐" },
      { id: "shield", name: "shield", emoji: "🛡️" },
      { id: "crown", name: "crown", emoji: "👑" },
      { id: "mask", name: "mask", emoji: "🎭" }
    ]
  };

  var MON_LISTEN = [
    { id: "m-red-apple", say: "a red apple", explain: "a red apple", emoji: "🍎", color: "#ef4444" },
    { id: "m-yellow-banana", say: "a yellow banana", explain: "a yellow banana", emoji: "🍌", color: "#eab308" },
    { id: "m-green-pear", say: "a green pear", explain: "a green pear", emoji: "🍐", color: "#22c55e" },
    { id: "m-orange", say: "an orange", explain: "an orange", emoji: "🍊", color: "#f97316" },
    { id: "m-purple-grapes", say: "purple grapes", explain: "purple grapes", emoji: "🍇", color: "#a855f7" },
    { id: "m-pink-flower", say: "a pink flower", explain: "a pink flower", emoji: "🌸", color: "#ec4899" },
    { id: "m-brown-bear", say: "a brown bear", explain: "a brown bear", emoji: "🐻", color: "#92400e" },
    { id: "m-black-cat", say: "a black cat", explain: "a black cat", emoji: "🐱", color: "#111827" },
    { id: "m-white-cloud", say: "a white cloud", explain: "a white cloud", emoji: "☁️", color: "#f8fafc" },
    { id: "m-blue-bus", say: "a blue bus", explain: "a blue bus", emoji: "🚌", color: "#3b82f6" },
    { id: "m-red-car", say: "a red car", explain: "a red car", emoji: "🚗", color: "#ef4444" },
    { id: "m-yellow-train", say: "a yellow train", explain: "a yellow train", emoji: "🚂", color: "#eab308" },
    { id: "m-green-boat", say: "a green boat", explain: "a green boat", emoji: "⛵", color: "#22c55e" },
    { id: "m-blue-plane", say: "a blue plane", explain: "a blue plane", emoji: "✈️", color: "#3b82f6" },
    { id: "m-pink-heart", say: "a pink heart", explain: "a pink heart", emoji: "💗", color: "#ec4899" },
    { id: "m-yellow-star", say: "a yellow star", explain: "a yellow star", emoji: "⭐", color: "#eab308" },
    { id: "m-red-balloon", say: "a red balloon", explain: "a red balloon", emoji: "🎈", color: "#ef4444" },
    { id: "m-brown-teddy", say: "a brown teddy", explain: "a brown teddy", emoji: "🧸", color: "#92400e" },
    { id: "m-blue-ball", say: "a blue ball", explain: "a blue ball", emoji: "⚽", color: "#3b82f6" },
    { id: "m-green-frog", say: "a green frog", explain: "a green frog", emoji: "🐸", color: "#22c55e" },
    { id: "m-yellow-duck", say: "a yellow duck", explain: "a yellow duck", emoji: "🦆", color: "#eab308" },
    { id: "m-orange-fish", say: "an orange fish", explain: "an orange fish", emoji: "🐟", color: "#f97316" },
    { id: "m-red-hero", say: "a red superhero", explain: "a red superhero", emoji: "🦸", color: "#ef4444" },
    { id: "m-blue-shield", say: "a blue shield", explain: "a blue shield", emoji: "🛡️", color: "#3b82f6" }
  ];

  function listenCard(item, correct) {
    var card = { correct: !!correct };
    if (item.emoji) card.emoji = item.emoji;
    if (item.color) card.color = item.color;
    if (item.shape) {
      card.shape = item.shape;
      card.size = 110;
    }
    return card;
  }

  function listenQuestion(item, pool, howMany, rand, ginWord) {
    var rest = seededShuffle(pool.filter(function (x) {
      if (x.id === item.id) return false;
      if (item.emoji && x.emoji === item.emoji && !x.shape) return false;
      return true;
    }), rand);
    var picks = [];
    rest.forEach(function (x) {
      if (picks.length >= howMany - 1) return;
      picks.push(x);
    });
    var say = ginWord ? ("Tap the " + item.name + ".") : item.say;
    var explain = ginWord ? ("It is the " + item.name + ".") : ("It is " + (item.explain || item.say) + ".");
    var options = seededShuffle([listenCard(item, true)].concat(picks.map(function (x) {
      return listenCard(x, false);
    })), rand);
    return choiceQ({
      lang: "en",
      prompt: "Tap what you hear",
      speak: say,
      explain: explain,
      variant: "cards",
      columns: howMany === 3 ? 3 : 2,
      options: options
    });
  }

  function themeOrder(rand) {
    var names = Object.keys(LISTEN_THEMES);
    return seededShuffle(names, rand);
  }

  function ginListen(count, rand, gradual) {
    var order = themeOrder(rand);
    if (gradual) {
      order = order.filter(function (name) { return name !== "colors"; });
      order.unshift("colors");
    }
    /* One theme can hold ten items. Take turns so a round of ten is not
       only numbers, or only colors, when the card says colors, animals, heroes. */
    var buckets = order.map(function (theme) {
      return seededShuffle(LISTEN_THEMES[theme], rand).map(function (item) {
        return { item: item, pool: LISTEN_THEMES[theme] };
      });
    });
    var seq = [];
    var cursors = buckets.map(function () { return 0; });
    var mixing = true;
    while (mixing) {
      mixing = false;
      for (var b = 0; b < buckets.length; b++) {
        if (cursors[b] < buckets[b].length) {
          seq.push(buckets[b][cursors[b]]);
          cursors[b] += 1;
          mixing = true;
        }
      }
    }
    var out = [];
    var used = {};
    var guard = 0;
    var i = 0;
    while (out.length < count && seq.length && guard < count * 6) {
      guard += 1;
      var row = seq[i % seq.length];
      i += 1;
      if (used[row.item.id] && i <= seq.length) continue;
      if (out.length && out[out.length - 1].speak === ("Tap the " + row.item.name + ".")) continue;
      var howMany = gradual ? (out.length < Math.ceil(count * 0.34) ? 2 : out.length < Math.ceil(count * 0.67) ? 3 : 4) : (out.length < Math.ceil(count * 0.34) ? 3 : 4);
      if (row.pool.length < howMany) howMany = Math.max(2, row.pool.length);
      out.push(listenQuestion(row.item, row.pool, howMany, rand, true));
      used[row.item.id] = true;
      if (i >= seq.length && out.length < count) {
        used = {};
      }
    }
    return out;
  }

  function monListen(count, rand, howMany) {
    var seq = seededShuffle(MON_LISTEN, rand);
    var out = [];
    var guard = 0;
    var i = 0;
    while (out.length < count && seq.length && guard < count * 4) {
      guard += 1;
      var item = seq[i % seq.length];
      i += 1;
      if (out.length && out[out.length - 1].speak === item.say) continue;
      out.push(listenQuestion(item, MON_LISTEN, howMany || 4, rand, false));
      if (i >= seq.length) i = 0;
    }
    return out;
  }

  HV.generators.enLetters = function (cfg) {
    var pool = cfg.set === "abc" ? ["A", "B", "C"] : EN_LETTERS;
    var howMany = cfg.choices || 4;
    return take(pool, cfg.count || 4).map(function (letter) {
      return choiceQ({
        lang: "en",
        prompt: "What letter is this?",
        speak: "What letter is this?",
        explain: "It is the letter " + letter + ".",
        scene: { layout: "digit", text: letter },
        columns: howMany === 3 ? 3 : 2,
        options: textOpts(letter, pool, howMany)
      });
    });
  };

  HV.generators.enPhonics = function (cfg) {
    var letters = EN_PHONICS.map(function (x) { return x.letter; });
    return take(EN_PHONICS, cfg.count || 4).map(function (item) {
      return choiceQ({
        lang: "en",
        prompt: "Which letter?",
        speak: item.say,
        explain: "The letter " + item.letter + ".",
        columns: 3,
        options: textOpts(item.letter, letters, 3)
      });
    });
  };

  HV.generators.enColors = function (cfg) {
    var pool = cfg.set === "easy" ? COLORS.slice(0, 4) : COLORS;
    return enWord(pool, cfg.count || 4, cfg.choices || 4, "What color is this?", function (item) {
      return "What color is this?";
    });
  };

  HV.generators.enNumbers = function (cfg) {
    return take(EN_NUMBERS, cfg.count || 4).map(function (item) {
      var count = { one: 1, two: 2, three: 3, four: 4, five: 5 }[item.n];
      var names = EN_NUMBERS.map(function (x) { return x.n; });
      var stars = [];
      for (var i = 0; i < count; i++) stars.push("⭐");
      return choiceQ({
        lang: "en",
        prompt: "How many stars?",
        speak: "How many stars?",
        explain: item.n === "one" ? "There is one." : "There are " + item.n + ".",
        scene: { layout: "emojis", items: stars },
        columns: 3,
        options: textOpts(item.n, names, 3)
      });
    });
  };

  HV.generators.enAnimals = function (cfg) {
    var pool = cfg.set === "easy" ? ANIMALS.slice(0, 4) : ANIMALS;
    return enWord(pool, cfg.count || 4, cfg.choices || (cfg.set === "easy" ? 3 : 4), "What animal is this?", function () {
      return "What animal is this?";
    });
  };

  HV.generators.enFamily = function (cfg) {
    return enWord(FAMILY, cfg.count || 4, 3, "Who is this?", function () { return "Who is this?"; });
  };

  HV.generators.enFruits = function (cfg) {
    return enWord(FRUITS, cfg.count || 4, 3, "What fruit is this?", function () { return "What fruit is this?"; });
  };

  HV.generators.enBody = function (cfg) {
    return enWord(BODY, cfg.count || 4, 3, "What is this?", function () { return "What is this?"; });
  };

  HV.generators.enListen = function (cfg) {
    cfg = cfg || {};
    var set = cfg.set === "mon" ? "mon" : "gin";
    var rand = makeRand(cfg.seed || "");
    if (set === "mon") return monListen(cfg.count || 12, rand, cfg.choices || 4);
    return ginListen(cfg.count || 16, rand, !!cfg.gradual);
  };

  HV.listenSpeaks = function () {
    var lines = [];
    function add(s) { if (s) lines.push(s); }
    Object.keys(LISTEN_THEMES).forEach(function (theme) {
      LISTEN_THEMES[theme].forEach(function (item) {
        add("Tap the " + item.name + ".");
        add("It is the " + item.name + ".");
      });
    });
    MON_LISTEN.forEach(function (item) {
      add(item.say);
      add("It is " + (item.explain || item.say) + ".");
    });
    add("Tap what you hear");
    return lines;
  };

  function ex(partial) {
    partial.subject = partial.subject || "vietnamese";
    HV.catalog.push(partial);
  }

  ex({ id: "mon-vi-letters", child: "mon", subject: "vietnamese", category: "letters", title: "Nhận mặt chữ", subtitle: "29 chữ cái", icon: "🅰️", generator: "viLetters", config: { count: 5, choices: 4, mode: "see" } });
  ex({ id: "mon-vi-sounds", child: "mon", subject: "vietnamese", category: "letters", title: "Nghe âm chữ", subtitle: "Chạm đúng chữ", icon: "👂", generator: "viLetters", config: { count: 4, choices: 4, mode: "hear" } });
  ex({ id: "mon-vi-tones", child: "mon", subject: "vietnamese", category: "tones", title: "Dấu thanh", subtitle: "Sắc, huyền, hỏi, ngã, nặng", icon: "🎵", generator: "viTones", config: { count: 4 } });
  ex({ id: "mon-vi-rhymes", child: "mon", subject: "vietnamese", category: "rhymes", title: "Đọc vần", subtitle: "an, ông, iêng", icon: "🔤", generator: "viRhymes", config: { count: 4 } });
  ex({ id: "mon-vi-spell", child: "mon", subject: "vietnamese", category: "spell", title: "Đánh vần", subtitle: "Âm rồi vần rồi tiếng", icon: "✨", generator: "viSpell", config: { count: 4 } });
  ex({ id: "mon-vi-spell-van", child: "mon", subject: "vietnamese", category: "spell", title: "Đánh vần có vần", subtitle: "an, am, ai, ao, eo, ôi…", icon: "🧩", generator: "viSpellPlus", config: { stage: "van", count: 8 } });
  ex({ id: "mon-vi-spell-ghep", child: "mon", subject: "vietnamese", category: "spell", title: "Âm ghép", subtitle: "ch, nh, th, kh, ph, tr, ng…", icon: "🔗", generator: "viSpellPlus", config: { stage: "ghep", count: 8 } });
  ex({ id: "mon-vi-spell-mix", child: "mon", subject: "vietnamese", category: "spell", title: "Thử thách đánh vần", subtitle: "Âm ghép, vần và dấu", icon: "🏆", generator: "viSpellPlus", config: { stage: "mix", count: 8 } });
  ex({ id: "mon-vi-words", child: "mon", subject: "vietnamese", category: "words", title: "Chữ và tranh", subtitle: "Chọn chữ đúng", icon: "🖼️", generator: "viWords", config: { count: 4 } });
  ex({ id: "mon-vi-sentences", child: "mon", subject: "vietnamese", category: "words", title: "Đọc câu ngắn", subtitle: "Nhìn tranh, chọn câu", icon: "📘", generator: "viSentences", config: { count: 3 } });

  ex({ id: "gin-vi-letters", child: "gin", subject: "vietnamese", category: "letters", title: "Chữ to", subtitle: "a, o, e và vài chữ", icon: "🅰️", generator: "viLetters", config: { count: 4, choices: 3, set: "gin", mode: "see" } });
  ex({ id: "gin-vi-sounds", child: "gin", subject: "vietnamese", category: "letters", title: "Nghe chữ", subtitle: "Chạm chữ vừa nghe", icon: "👂", generator: "viLetters", config: { count: 3, choices: 3, set: "gin", mode: "hear" } });

  function enEx(partial) {
    partial.subject = "english";
    HV.catalog.push(partial);
  }
  enEx({ id: "mon-en-letters", child: "mon", category: "letters", title: "Alphabet", subtitle: "What letter is this?", icon: "🅰️", generator: "enLetters", config: { count: 5, choices: 4 } });
  enEx({ id: "mon-en-phonics", child: "mon", category: "phonics", title: "Letter sounds", subtitle: "Hear the sound", icon: "👂", generator: "enPhonics", config: { count: 4 } });
  enEx({ id: "mon-en-colors", child: "mon", category: "colors", title: "Colors", subtitle: "Name the color", icon: "🎨", generator: "enColors", config: { count: 4, choices: 4 } });
  enEx({ id: "mon-en-numbers", child: "mon", category: "numbers", title: "Numbers", subtitle: "How many stars?", icon: "⭐", generator: "enNumbers", config: { count: 4 } });
  enEx({ id: "mon-en-animals", child: "mon", category: "animals", title: "Animals", subtitle: "Cat, dog, bird", icon: "🐶", generator: "enAnimals", config: { count: 4, choices: 4 } });
  enEx({ id: "mon-en-family", child: "mon", category: "family", title: "Family", subtitle: "Mom and dad", icon: "👩", generator: "enFamily", config: { count: 4 } });
  enEx({ id: "mon-en-fruits", child: "mon", category: "fruits", title: "Fruits", subtitle: "Apple and banana", icon: "🍎", generator: "enFruits", config: { count: 4 } });
  enEx({ id: "mon-en-body", child: "mon", category: "body", title: "My body", subtitle: "Eye, ear, hand", icon: "✋", generator: "enBody", config: { count: 4 } });
  enEx({ id: "mon-en-listen", child: "mon", category: "listen", title: "Tap what you hear", subtitle: "a red apple", icon: "🎧", generator: "enListen", config: { count: 10, choices: 5, set: "mon" } });

  enEx({ id: "gin-en-letters", child: "gin", category: "letters", title: "A B C", subtitle: "Ba chữ đầu", icon: "🅰️", generator: "enLetters", config: { count: 3, choices: 3, set: "abc" } });
  enEx({ id: "gin-en-colors", child: "gin", category: "colors", title: "Colors", subtitle: "Red, yellow, blue", icon: "🎨", generator: "enColors", config: { count: 4, choices: 3, set: "easy" } });
  enEx({ id: "gin-en-animals", child: "gin", category: "animals", title: "Animals", subtitle: "Cat and dog", icon: "🐶", generator: "enAnimals", config: { count: 4, choices: 3, set: "easy" } });
  enEx({ id: "gin-en-listen", child: "gin", category: "listen", title: "Tap what you hear", subtitle: "Colors, animals, heroes", icon: "🎧", generator: "enListen", config: { count: 12, set: "gin", gradual: false } });

  function pushSpeak(list, lang, text) {
    if (text) list.push({ lang: lang, text: String(text) });
  }

  HV.learnSpeaks = function () {
    var lines = [];
    ["Yes!", "Great!", "Yay!", "Correct!", "Wonderful!", "Not quite", "Try again.", "See stars", "Next"].forEach(function (s) {
      pushSpeak(lines, "en", s);
    });
    LETTERS.forEach(function (L) {
      pushSpeak(lines, "vi", "Đây là chữ gì?");
      pushSpeak(lines, "vi", "Nghe và chạm đúng chữ");
      pushSpeak(lines, "vi", L.sound);
      pushSpeak(lines, "vi", "Chữ " + L.ch + ". Âm " + L.name + ".");
      pushSpeak(lines, "vi", "Đó là chữ " + L.ch + ", âm " + L.sound + ".");
    });
    TONES.forEach(function (t) {
      pushSpeak(lines, "vi", "Dấu gì?");
      pushSpeak(lines, "vi", t.say);
      pushSpeak(lines, "vi", t.sample + " mang dấu " + t.mark + ".");
    });
    RHYMES.forEach(function (r) {
      pushSpeak(lines, "vi", "Đọc vần. Đây là vần gì?");
      pushSpeak(lines, "vi", "Đây là vần gì?");
      pushSpeak(lines, "vi", "Vần " + r + ".");
    });
    SPELLS.forEach(function (s) {
      pushSpeak(lines, "vi", "Đánh vần rồi chọn tiếng đúng");
      pushSpeak(lines, "vi", s.say);
      pushSpeak(lines, "vi", s.say + ".");
    });
    VI_WORDS.forEach(function (w) {
      pushSpeak(lines, "vi", w.say);
      pushSpeak(lines, "vi", "Chữ nào đúng?");
      pushSpeak(lines, "vi", "Đó là " + w.word + ".");
    });
    VI_SENTENCES.forEach(function (s) {
      pushSpeak(lines, "vi", "Nhìn tranh. Câu nào đúng?");
      pushSpeak(lines, "vi", "Câu nào đúng với tranh?");
      pushSpeak(lines, "vi", s.text);
    });
    EN_LETTERS.forEach(function (L) {
      pushSpeak(lines, "en", "What letter is this?");
      pushSpeak(lines, "en", "It is the letter " + L + ".");
    });
    EN_PHONICS.forEach(function (p) {
      pushSpeak(lines, "en", p.say);
      pushSpeak(lines, "en", "The letter " + p.letter + ".");
      pushSpeak(lines, "en", "Which letter?");
    });
    COLORS.forEach(function (c) {
      pushSpeak(lines, "en", "What color is this?");
      pushSpeak(lines, "en", "It is " + c.name + ".");
      pushSpeak(lines, "en", "Tap the " + c.name + ".");
      pushSpeak(lines, "en", "It is the " + c.name + ".");
    });
    EN_NUMBERS.forEach(function (n) {
      pushSpeak(lines, "en", "How many stars?");
      pushSpeak(lines, "en", n.n === "one" ? "There is one." : "There are " + n.n + ".");
    });
    ANIMALS.concat(FAMILY).concat(FRUITS).concat(BODY).forEach(function (item) {
      pushSpeak(lines, "en", "What animal is this?");
      pushSpeak(lines, "en", "Who is this?");
      pushSpeak(lines, "en", "What fruit is this?");
      pushSpeak(lines, "en", "What is this?");
      pushSpeak(lines, "en", "It is " + item.name + ".");
      pushSpeak(lines, "en", "Tap the " + item.name + ".");
      pushSpeak(lines, "en", "It is the " + item.name + ".");
    });
    if (HV.listenSpeaks) HV.listenSpeaks().forEach(function (s) { pushSpeak(lines, "en", s); });
    return lines;
  };
})(globalThis.HV = globalThis.HV || {});
