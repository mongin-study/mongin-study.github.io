(function (HV) {
  "use strict";

  /* Đánh vần lớp 1 (Mon).
     Dedicated interactive phonics builder: onset -> rhyme -> tone.
     3 levels (10 questions each):
       - Cấp 1 (Dễ): simple CV words (easy-star cap: 1 star on 10/10)
       - Cấp 2 (Vừa, x2 sao): rhymes with final consonant/glide (an, ong, ươn, uôi, eo...)
       - Cấp 3 (Khó, x3 sao): two-syllable words
     Plays authentic Grade 1 classroom đánh vần chants with HoaiMy clips.
     Occasional Mon-only praise BEFORE the chant. Wrong tile: gentle wiggle only.
     Stars stay on finish screen only; never writes sổ sao. */

  var U = HV.util;
  var el = U.el;

  var PRAISES_MON = [
    "Elsa khen Mon đánh vần giỏi quá!",
    "Pom vẫy đuôi khen Mon nè!",
    "Mon ghép đúng rồi, tuyệt lắm!"
  ];
  var FINISH_MON = [
    "Elsa khen Mon đánh vần xuất sắc quá!",
    "Mon đọc giỏi quá, Pom vẫy đuôi khen nè!"
  ];

  var TONES = [
    { id: "ngang", label: "Không dấu", mark: "—", hint: "ngang" },
    { id: "sac", label: "Sắc", mark: "´", hint: "sắc" },
    { id: "huyen", label: "Huyền", mark: "`", hint: "huyền" },
    { id: "hoi", label: "Hỏi", mark: "ˀ", hint: "hỏi" },
    { id: "nga", label: "Ngã", mark: "˜", hint: "ngã" },
    { id: "nang", label: "Nặng", mark: ".", hint: "nặng" }
  ];

  function pic(bg, inner) {
    return '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<rect width="120" height="120" rx="20" fill="' + bg + '"/>' +
      inner + '</svg>';
  }

  /* Level 1: 10 simple CV words */
  var LEVEL1 = [
    {
      word: "bà",
      prompt: "Đánh vần từ: bà.",
      chantDisplay: "bờ – a – ba – huyền – bà",
      chantSay: "bờ, a, ba, huyền, bà.",
      svg: pic("#fce7f3", '<circle cx="60" cy="48" r="24" fill="#fde68a"/><path d="M36 44 Q40 20 60 20 Q80 20 84 44 Q74 34 60 34 Q46 34 36 44 Z" fill="#e2e8f0"/><circle cx="60" cy="18" r="10" fill="#cbd5e1"/><circle cx="51" cy="50" r="5" fill="none" stroke="#475569" stroke-width="2"/><circle cx="69" cy="50" r="5" fill="none" stroke="#475569" stroke-width="2"/><line x1="56" y1="50" x2="64" y2="50" stroke="#475569" stroke-width="2"/><path d="M53 60 Q60 66 67 60" stroke="#be123c" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M34 100 Q60 76 86 100 L90 112 L30 112 Z" fill="#a855f7"/>'),
      syllables: [{ onset: "b", rhyme: "a", tone: "huyen", text: "bà", onsetChoices: ["b", "c", "m", "d"], rhymeChoices: ["a", "o", "e", "ê"] }]
    },
    {
      word: "cá",
      prompt: "Đánh vần từ: cá.",
      chantDisplay: "cờ – a – ca – sắc – cá",
      chantSay: "cờ, a, ca, sắc, cá.",
      svg: pic("#e0f2fe", '<ellipse cx="56" cy="60" rx="32" ry="20" fill="#fb923c"/><polygon points="84,60 106,42 106,78" fill="#f97316"/><circle cx="40" cy="56" r="4" fill="#1e293b"/><circle cx="39" cy="55" r="1.5" fill="#fff"/><path d="M56 44 Q64 60 56 76" stroke="#fed7aa" stroke-width="3" fill="none"/>'),
      syllables: [{ onset: "c", rhyme: "a", tone: "sac", text: "cá", onsetChoices: ["c", "b", "g", "t"], rhymeChoices: ["a", "o", "u", "i"] }]
    },
    {
      word: "mẹ",
      prompt: "Đánh vần từ: mẹ.",
      chantDisplay: "mờ – e – me – nặng – mẹ",
      chantSay: "mờ, e, me, nặng, mẹ.",
      svg: pic("#ffe4e6", '<path d="M32 62 Q34 22 60 22 Q86 22 88 62 Q82 80 78 88 L42 88 Q38 80 32 62 Z" fill="#451a03"/><circle cx="60" cy="50" r="22" fill="#fde68a"/><circle cx="52" cy="48" r="3" fill="#1e293b"/><circle cx="68" cy="48" r="3" fill="#1e293b"/><path d="M53 58 Q60 64 67 58" stroke="#e11d48" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M34 102 Q60 78 86 102 L90 114 L30 114 Z" fill="#f43f5e"/><path d="M60 98 C60 98 50 92 50 86 C50 83 53 81 56 83 C58 84 60 86 60 86 C60 86 62 84 64 83 C67 81 70 83 70 86 C70 92 60 98 60 98 Z" fill="#fff"/>'),
      syllables: [{ onset: "m", rhyme: "e", tone: "nang", text: "mẹ", onsetChoices: ["m", "b", "n", "l"], rhymeChoices: ["e", "a", "ê", "o"] }]
    },
    {
      word: "gà",
      prompt: "Đánh vần từ: gà.",
      chantDisplay: "gờ – a – ga – huyền – gà",
      chantSay: "gờ, a, ga, huyền, gà.",
      svg: pic("#fef9c3", '<ellipse cx="64" cy="70" rx="28" ry="22" fill="#f59e0b"/><circle cx="44" cy="48" r="16" fill="#fbbf24"/><path d="M38 34 Q42 22 48 32 Q52 24 54 34" fill="#ef4444"/><circle cx="40" cy="46" r="3" fill="#1e293b"/><polygon points="24,50 32,46 32,54" fill="#ea580c"/><path d="M54 90 L54 104 M72 90 L72 104" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>'),
      syllables: [{ onset: "g", rhyme: "a", tone: "huyen", text: "gà", onsetChoices: ["g", "c", "b", "nh"], rhymeChoices: ["a", "o", "ô", "u"] }]
    },
    {
      word: "bò",
      prompt: "Đánh vần từ: bò.",
      chantDisplay: "bờ – o – bo – huyền – bò",
      chantSay: "bờ, o, bo, huyền, bò.",
      svg: pic("#dcfce7", '<circle cx="60" cy="58" r="28" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5"/><path d="M62 32 Q84 36 84 56 Q72 54 66 44 Z" fill="#334155"/><ellipse cx="60" cy="72" rx="20" ry="13" fill="#fbcfe8"/><circle cx="50" cy="54" r="3.5" fill="#1e293b"/><circle cx="70" cy="54" r="3.5" fill="#1e293b"/><circle cx="54" cy="71" r="2.5" fill="#9d174d"/><circle cx="66" cy="71" r="2.5" fill="#9d174d"/>'),
      syllables: [{ onset: "b", rhyme: "o", tone: "huyen", text: "bò", onsetChoices: ["b", "c", "đ", "m"], rhymeChoices: ["o", "a", "ô", "ơ"] }]
    },
    {
      word: "dê",
      prompt: "Đánh vần từ: dê.",
      chantDisplay: "dờ – ê – dê",
      chantSay: "dờ, ê, dê.",
      svg: pic("#e0f2fe", '<path d="M46 38 Q40 20 50 22 M74 38 Q80 20 70 22" stroke="#94a3b8" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="60" r="26" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2.5"/><polygon points="54,84 66,84 60,98" fill="#cbd5e1"/><circle cx="50" cy="56" r="3.5" fill="#1e293b"/><circle cx="70" cy="56" r="3.5" fill="#1e293b"/><path d="M54 70 Q60 76 66 70" stroke="#64748b" stroke-width="2.5" fill="none" stroke-linecap="round"/>'),
      syllables: [{ onset: "d", rhyme: "ê", tone: "ngang", text: "dê", onsetChoices: ["d", "đ", "b", "g"], rhymeChoices: ["ê", "e", "a", "i"] }]
    },
    {
      word: "đỏ",
      prompt: "Đánh vần từ: đỏ.",
      chantDisplay: "đờ – o – đo – hỏi – đỏ",
      chantSay: "đờ, o, đo, hỏi, đỏ.",
      svg: pic("#ffe4e6", '<circle cx="60" cy="60" r="36" fill="#ef4444" stroke="#b91c1c" stroke-width="4"/><ellipse cx="48" cy="46" rx="10" ry="6" fill="#fff" opacity=".35" transform="rotate(-30 48 46)"/>'),
      syllables: [{ onset: "đ", rhyme: "o", tone: "hoi", text: "đỏ", onsetChoices: ["đ", "d", "b", "c"], rhymeChoices: ["o", "ô", "a", "e"] }]
    },
    {
      word: "nhà",
      prompt: "Đánh vần từ: nhà.",
      chantDisplay: "nhờ – a – nha – huyền – nhà",
      chantSay: "nhờ, a, nha, huyền, nhà.",
      svg: pic("#dbeafe", '<polygon points="20,58 60,24 100,58" fill="#ef4444"/><rect x="30" y="58" width="60" height="44" rx="4" fill="#fef3c7" stroke="#f59e0b" stroke-width="2.5"/><rect x="52" y="72" width="16" height="30" rx="3" fill="#92400e"/><rect x="36" y="68" width="12" height="12" rx="2" fill="#38bdf8"/><rect x="72" y="68" width="12" height="12" rx="2" fill="#38bdf8"/>'),
      syllables: [{ onset: "nh", rhyme: "a", tone: "huyen", text: "nhà", onsetChoices: ["nh", "ng", "ch", "n"], rhymeChoices: ["a", "o", "u", "ê"] }]
    },
    {
      word: "quà",
      prompt: "Đánh vần từ: quà.",
      chantDisplay: "quờ – a – qua – huyền – quà",
      chantSay: "quờ, a, qua, huyền, quà.",
      svg: pic("#f3e8ff", '<rect x="26" y="48" width="68" height="52" rx="8" fill="#f43f5e"/><rect x="22" y="40" width="76" height="14" rx="5" fill="#fb7185"/><rect x="54" y="40" width="12" height="60" fill="#facc15"/><rect x="26" y="68" width="68" height="10" fill="#facc15"/><circle cx="50" cy="34" r="9" fill="#facc15"/><circle cx="70" cy="34" r="9" fill="#facc15"/>'),
      syllables: [{ onset: "qu", rhyme: "a", tone: "huyen", text: "quà", onsetChoices: ["qu", "c", "g", "k"], rhymeChoices: ["a", "o", "e", "i"] }]
    },
    {
      word: "giỏ",
      prompt: "Đánh vần từ: giỏ.",
      chantDisplay: "giờ – o – gio – hỏi – giỏ",
      chantSay: "giờ, o, gio, hỏi, giỏ.",
      svg: pic("#fef3c7", '<path d="M36 56 Q60 18 84 56" fill="none" stroke="#92400e" stroke-width="6" stroke-linecap="round"/><path d="M24 56 L96 56 L86 96 Q84 102 76 102 L44 102 Q36 102 34 96 Z" fill="#d97706" stroke="#92400e" stroke-width="3"/><line x1="30" y1="72" x2="90" y2="72" stroke="#fef3c7" stroke-width="2.5"/><line x1="34" y1="86" x2="86" y2="86" stroke="#fef3c7" stroke-width="2.5"/>'),
      syllables: [{ onset: "gi", rhyme: "o", tone: "hoi", text: "giỏ", onsetChoices: ["gi", "g", "d", "nh"], rhymeChoices: ["o", "a", "ô", "u"] }]
    }
  ];

  /* Level 2: 10 words with compound rhymes (x2 stars) */
  var LEVEL2 = [
    {
      word: "mèo",
      prompt: "Đánh vần từ: mèo.",
      chantDisplay: "mờ – eo – meo – huyền – mèo",
      chantSay: "mờ, eo, meo, huyền, mèo.",
      svg: pic("#ffedd5", '<polygon points="34,54 32,26 54,40" fill="#fb923c"/><polygon points="86,54 88,26 66,40" fill="#fb923c"/><circle cx="60" cy="64" r="28" fill="#fdba74"/><circle cx="50" cy="60" r="3.5" fill="#1e293b"/><circle cx="70" cy="60" r="3.5" fill="#1e293b"/><polygon points="56,67 64,67 60,72" fill="#f43f5e"/><path d="M36 68 L22 66 M36 74 L22 76 M84 68 L98 66 M84 74 L98 76" stroke="#9a3412" stroke-width="2" stroke-linecap="round"/>'),
      syllables: [{ onset: "m", rhyme: "eo", tone: "huyen", text: "mèo", onsetChoices: ["m", "b", "c", "l"], rhymeChoices: ["eo", "ao", "an", "ong"] }]
    },
    {
      word: "chuối",
      prompt: "Đánh vần từ: chuối.",
      chantDisplay: "chờ – uôi – chuôi – sắc – chuối",
      chantSay: "chờ, uôi, chuôi, sắc, chuối.",
      svg: pic("#fef9c3", '<path d="M30 82 Q58 96 86 58 Q94 42 84 30 Q80 54 58 68 Q42 76 30 82 Z" fill="#facc15" stroke="#ca8a04" stroke-width="3"/><rect x="80" y="24" width="8" height="10" rx="3" fill="#78350f"/>'),
      syllables: [{ onset: "ch", rhyme: "uôi", tone: "sac", text: "chuối", onsetChoices: ["ch", "nh", "tr", "c"], rhymeChoices: ["uôi", "ôi", "ươi", "ao"] }]
    },
    {
      word: "bàn",
      prompt: "Đánh vần từ: bàn.",
      chantDisplay: "bờ – an – ban – huyền – bàn",
      chantSay: "bờ, an, ban, huyền, bàn.",
      svg: pic("#e0f2fe", '<rect x="18" y="42" width="84" height="14" rx="5" fill="#d97706" stroke="#92400e" stroke-width="2.5"/><rect x="26" y="56" width="10" height="44" rx="3" fill="#92400e"/><rect x="84" y="56" width="10" height="44" rx="3" fill="#92400e"/>'),
      syllables: [{ onset: "b", rhyme: "an", tone: "huyen", text: "bàn", onsetChoices: ["b", "c", "d", "m"], rhymeChoices: ["an", "am", "ong", "eo"] }]
    },
    {
      word: "bóng",
      prompt: "Đánh vần từ: bóng.",
      chantDisplay: "bờ – ong – bong – sắc – bóng",
      chantSay: "bờ, ong, bong, sắc, bóng.",
      svg: pic("#dcfce7", '<circle cx="60" cy="60" r="34" fill="#ffffff" stroke="#1e293b" stroke-width="3"/><polygon points="60,44 74,54 68,70 52,70 46,54" fill="#1e293b"/><line x1="60" y1="44" x2="60" y2="26" stroke="#1e293b" stroke-width="2.5"/><line x1="74" y1="54" x2="92" y2="48" stroke="#1e293b" stroke-width="2.5"/><line x1="46" y1="54" x2="28" y2="48" stroke="#1e293b" stroke-width="2.5"/>'),
      syllables: [{ onset: "b", rhyme: "ong", tone: "sac", text: "bóng", onsetChoices: ["b", "c", "v", "s"], rhymeChoices: ["ong", "ông", "an", "ươn"] }]
    },
    {
      word: "vườn",
      prompt: "Đánh vần từ: vườn.",
      chantDisplay: "vờ – ươn – vươn – huyền – vườn",
      chantSay: "vờ, ươn, vươn, huyền, vườn.",
      svg: pic("#dcfce7", '<rect y="74" width="120" height="46" fill="#4ade80"/><circle cx="34" cy="58" r="14" fill="#f472b6"/><circle cx="34" cy="58" r="6" fill="#facc15"/><circle cx="84" cy="54" r="14" fill="#38bdf8"/><circle cx="84" cy="54" r="6" fill="#facc15"/><rect x="56" y="42" width="8" height="36" fill="#78350f"/><circle cx="60" cy="34" r="18" fill="#16a34a"/>'),
      syllables: [{ onset: "v", rhyme: "ươn", tone: "huyen", text: "vườn", onsetChoices: ["v", "b", "m", "ch"], rhymeChoices: ["ươn", "uôi", "an", "âm"] }]
    },
    {
      word: "chim",
      prompt: "Đánh vần từ: chim.",
      chantDisplay: "chờ – im – chim",
      chantSay: "chờ, im, chim.",
      svg: pic("#e0f2fe", '<ellipse cx="62" cy="66" rx="28" ry="20" fill="#38bdf8"/><circle cx="44" cy="48" r="16" fill="#0ea5e9"/><circle cx="40" cy="46" r="3" fill="#1e293b"/><polygon points="22,50 30,45 30,54" fill="#f59e0b"/><ellipse cx="68" cy="66" rx="14" ry="8" fill="#0284c7" transform="rotate(-14 68 66)"/>'),
      syllables: [{ onset: "ch", rhyme: "im", tone: "ngang", text: "chim", onsetChoices: ["ch", "nh", "tr", "s"], rhymeChoices: ["im", "am", "an", "eo"] }]
    },
    {
      word: "sao",
      prompt: "Đánh vần từ: sao.",
      chantDisplay: "sờ – ao – sao",
      chantSay: "sờ, ao, sao.",
      svg: pic("#312e81", '<polygon points="60,20 71,46 99,48 77,66 84,94 60,79 36,94 43,66 21,48 49,46" fill="#facc15" stroke="#fde047" stroke-width="2.5"/>'),
      syllables: [{ onset: "s", rhyme: "ao", tone: "ngang", text: "sao", onsetChoices: ["s", "x", "ch", "b"], rhymeChoices: ["ao", "eo", "ây", "ong"] }]
    },
    {
      word: "mây",
      prompt: "Đánh vần từ: mây.",
      chantDisplay: "mờ – ây – mây",
      chantSay: "mờ, ây, mây.",
      svg: pic("#bae6fd", '<circle cx="44" cy="66" r="18" fill="#ffffff"/><circle cx="64" cy="56" r="22" fill="#ffffff"/><circle cx="82" cy="68" r="16" fill="#ffffff"/><rect x="42" y="64" width="42" height="20" fill="#ffffff"/>'),
      syllables: [{ onset: "m", rhyme: "ây", tone: "ngang", text: "mây", onsetChoices: ["m", "n", "b", "v"], rhymeChoices: ["ây", "ao", "âm", "an"] }]
    },
    {
      word: "ngựa",
      prompt: "Đánh vần từ: ngựa.",
      chantDisplay: "ngờ – ưa – ngưa – nặng – ngựa",
      chantSay: "ngờ, ưa, ngưa, nặng, ngựa.",
      svg: pic("#fef3c7", '<ellipse cx="64" cy="74" rx="28" ry="18" fill="#b45309"/><rect x="42" y="84" width="8" height="20" rx="3" fill="#92400e"/><rect x="78" y="84" width="8" height="20" rx="3" fill="#92400e"/><path d="M40 70 L32 38 L52 34 L56 64 Z" fill="#b45309"/><ellipse cx="36" cy="40" rx="14" ry="10" fill="#d97706"/><circle cx="34" cy="38" r="2.8" fill="#1e293b"/>'),
      syllables: [{ onset: "ng", rhyme: "ưa", tone: "nang", text: "ngựa", onsetChoices: ["ng", "nh", "g", "qu"], rhymeChoices: ["ưa", "ươn", "uôi", "ao"] }]
    },
    {
      word: "nấm",
      prompt: "Đánh vần từ: nấm.",
      chantDisplay: "nờ – âm – nâm – sắc – nấm",
      chantSay: "nờ, âm, nâm, sắc, nấm.",
      svg: pic("#dcfce7", '<rect x="50" y="64" width="20" height="36" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/><path d="M22 66 Q60 18 98 66 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="2.5"/><circle cx="46" cy="48" r="6" fill="#fff"/><circle cx="70" cy="44" r="5" fill="#fff"/><circle cx="62" cy="58" r="4.5" fill="#fff"/>'),
      syllables: [{ onset: "n", rhyme: "âm", tone: "sac", text: "nấm", onsetChoices: ["n", "m", "nh", "l"], rhymeChoices: ["âm", "an", "im", "ây"] }]
    }
  ];

  /* Level 3: 10 two-syllable words (x3 stars) */
  var LEVEL3 = [
    {
      word: "con mèo",
      prompt: "Đánh vần từ: con mèo.",
      chantDisplay: "cờ – on – con · mờ – eo – meo – huyền – mèo · Con mèo!",
      chantSay: "cờ, on, con. mờ, eo, meo, huyền, mèo. Con mèo!",
      svg: LEVEL2[0].svg,
      syllables: [
        { onset: "c", rhyme: "on", tone: "ngang", text: "con", onsetChoices: ["c", "b", "m", "g"], rhymeChoices: ["on", "an", "ong", "am"] },
        { onset: "m", rhyme: "eo", tone: "huyen", text: "mèo", onsetChoices: ["m", "b", "n", "l"], rhymeChoices: ["eo", "ao", "on", "oa"] }
      ]
    },
    {
      word: "hoa sen",
      prompt: "Đánh vần từ: hoa sen.",
      chantDisplay: "hờ – oa – hoa · sờ – en – sen · Hoa sen!",
      chantSay: "hờ, oa, hoa. sờ, en, sen. Hoa sen!",
      svg: pic("#e0f2fe", '<ellipse cx="60" cy="88" rx="42" ry="12" fill="#22c55e"/><ellipse cx="44" cy="64" rx="14" ry="24" fill="#f9a8d4" transform="rotate(-24 44 64)"/><ellipse cx="76" cy="64" rx="14" ry="24" fill="#f9a8d4" transform="rotate(24 76 64)"/><ellipse cx="60" cy="58" rx="14" ry="28" fill="#f472b6"/><circle cx="60" cy="70" r="8" fill="#facc15"/>'),
      syllables: [
        { onset: "h", rhyme: "oa", tone: "ngang", text: "hoa", onsetChoices: ["h", "b", "s", "c"], rhymeChoices: ["oa", "ao", "eo", "ôi"] },
        { onset: "s", rhyme: "en", tone: "ngang", text: "sen", onsetChoices: ["s", "x", "ch", "h"], rhymeChoices: ["en", "an", "on", "ông"] }
      ]
    },
    {
      word: "cầu vồng",
      prompt: "Đánh vần từ: cầu vồng.",
      chantDisplay: "cờ – âu – câu – huyền – cầu · vờ – ông – vông – huyền – vồng · Cầu vồng!",
      chantSay: "cờ, âu, câu, huyền, cầu. vờ, ông, vông, huyền, vồng. Cầu vồng!",
      svg: pic("#e0f2fe", '<path d="M18 88 A42 42 0 0 1 102 88" fill="none" stroke="#ef4444" stroke-width="8"/><path d="M26 88 A34 34 0 0 1 94 88" fill="none" stroke="#facc15" stroke-width="8"/><path d="M34 88 A26 26 0 0 1 86 88" fill="none" stroke="#22c55e" stroke-width="8"/><path d="M42 88 A18 18 0 0 1 78 88" fill="none" stroke="#3b82f6" stroke-width="8"/>'),
      syllables: [
        { onset: "c", rhyme: "âu", tone: "huyen", text: "cầu", onsetChoices: ["c", "b", "v", "g"], rhymeChoices: ["âu", "ao", "ông", "an"] },
        { onset: "v", rhyme: "ông", tone: "huyen", text: "vồng", onsetChoices: ["v", "b", "h", "đ"], rhymeChoices: ["ông", "ong", "âu", "ôi"] }
      ]
    },
    {
      word: "quả cam",
      prompt: "Đánh vần từ: quả cam.",
      chantDisplay: "quờ – a – qua – hỏi – quả · cờ – am – cam · Quả cam!",
      chantSay: "quờ, a, qua, hỏi, quả. cờ, am, cam. Quả cam!",
      svg: pic("#ffedd5", '<circle cx="60" cy="66" r="30" fill="#f97316" stroke="#ea580c" stroke-width="3"/><ellipse cx="70" cy="34" rx="12" ry="6" fill="#22c55e" transform="rotate(-24 70 34)"/><line x1="60" y1="36" x2="60" y2="26" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>'),
      syllables: [
        { onset: "qu", rhyme: "a", tone: "hoi", text: "quả", onsetChoices: ["qu", "c", "g", "k"], rhymeChoices: ["a", "oa", "o", "u"] },
        { onset: "c", rhyme: "am", tone: "ngang", text: "cam", onsetChoices: ["c", "b", "m", "t"], rhymeChoices: ["am", "an", "on", "im"] }
      ]
    },
    {
      word: "đồng hồ",
      prompt: "Đánh vần từ: đồng hồ.",
      chantDisplay: "đờ – ông – đông – huyền – đồng · hờ – ô – hô – huyền – hồ · Đồng hồ!",
      chantSay: "đờ, ông, đông, huyền, đồng. hờ, ô, hô, huyền, hồ. Đồng hồ!",
      svg: pic("#dbeafe", '<circle cx="60" cy="60" r="34" fill="#ffffff" stroke="#2563eb" stroke-width="6"/><line x1="60" y1="60" x2="60" y2="38" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><line x1="60" y1="60" x2="76" y2="66" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="#1e293b"/>'),
      syllables: [
        { onset: "đ", rhyme: "ông", tone: "huyen", text: "đồng", onsetChoices: ["đ", "d", "b", "h"], rhymeChoices: ["ông", "ong", "on", "ôi"] },
        { onset: "h", rhyme: "ô", tone: "huyen", text: "hồ", onsetChoices: ["h", "b", "c", "đ"], rhymeChoices: ["ô", "o", "ơ", "a"] }
      ]
    },
    {
      word: "ngôi sao",
      prompt: "Đánh vần từ: ngôi sao.",
      chantDisplay: "ngờ – ôi – ngôi · sờ – ao – sao · Ngôi sao!",
      chantSay: "ngờ, ôi, ngôi. sờ, ao, sao. Ngôi sao!",
      svg: LEVEL2[6].svg,
      syllables: [
        { onset: "ng", rhyme: "ôi", tone: "ngang", text: "ngôi", onsetChoices: ["ng", "nh", "g", "c"], rhymeChoices: ["ôi", "uôi", "ông", "ao"] },
        { onset: "s", rhyme: "ao", tone: "ngang", text: "sao", onsetChoices: ["s", "x", "ch", "h"], rhymeChoices: ["ao", "eo", "oa", "ôi"] }
      ]
    },
    {
      word: "con gà",
      prompt: "Đánh vần từ: con gà.",
      chantDisplay: "cờ – on – con · gờ – a – ga – huyền – gà · Con gà!",
      chantSay: "cờ, on, con. gờ, a, ga, huyền, gà. Con gà!",
      svg: LEVEL1[3].svg,
      syllables: [
        { onset: "c", rhyme: "on", tone: "ngang", text: "con", onsetChoices: ["c", "g", "b", "m"], rhymeChoices: ["on", "an", "am", "ong"] },
        { onset: "g", rhyme: "a", tone: "huyen", text: "gà", onsetChoices: ["g", "c", "nh", "ng"], rhymeChoices: ["a", "o", "u", "ê"] }
      ]
    },
    {
      word: "bánh chưng",
      prompt: "Đánh vần từ: bánh chưng.",
      chantDisplay: "bờ – anh – banh – sắc – bánh · chờ – ưng – chưng · Bánh chưng!",
      chantSay: "bờ, anh, banh, sắc, bánh. chờ, ưng, chưng. Bánh chưng!",
      svg: pic("#fef3c7", '<rect x="26" y="26" width="68" height="68" rx="10" fill="#22c55e" stroke="#15803d" stroke-width="4"/><line x1="60" y1="26" x2="60" y2="94" stroke="#fef08a" stroke-width="5"/><line x1="26" y1="60" x2="94" y2="60" stroke="#fef08a" stroke-width="5"/>'),
      syllables: [
        { onset: "b", rhyme: "anh", tone: "sac", text: "bánh", onsetChoices: ["b", "c", "ch", "m"], rhymeChoices: ["anh", "an", "ong", "ưng"] },
        { onset: "ch", rhyme: "ưng", tone: "ngang", text: "chưng", onsetChoices: ["ch", "tr", "nh", "s"], rhymeChoices: ["ưng", "ương", "ông", "anh"] }
      ]
    },
    {
      word: "nhà trường",
      prompt: "Đánh vần từ: nhà trường.",
      chantDisplay: "nhờ – a – nha – huyền – nhà · trờ – ương – trương – huyền – trường · Nhà trường!",
      chantSay: "nhờ, a, nha, huyền, nhà. trờ, ương, trương, huyền, trường. Nhà trường!",
      svg: LEVEL1[7].svg,
      syllables: [
        { onset: "nh", rhyme: "a", tone: "huyen", text: "nhà", onsetChoices: ["nh", "ng", "n", "ch"], rhymeChoices: ["a", "o", "oa", "u"] },
        { onset: "tr", rhyme: "ương", tone: "huyen", text: "trường", onsetChoices: ["tr", "ch", "t", "nh"], rhymeChoices: ["ương", "ươn", "ông", "ưng"] }
      ]
    },
    {
      word: "bông hoa",
      prompt: "Đánh vần từ: bông hoa.",
      chantDisplay: "bờ – ông – bông · hờ – oa – hoa · Bông hoa!",
      chantSay: "bờ, ông, bông. hờ, oa, hoa. Bông hoa!",
      svg: pic("#fdf2f8", '<line x1="60" y1="98" x2="60" y2="56" stroke="#16a34a" stroke-width="6" stroke-linecap="round"/><g transform="translate(60,48)"><circle cx="0" cy="-18" r="13" fill="#f472b6"/><circle cx="17" cy="-6" r="13" fill="#f472b6"/><circle cx="11" cy="14" r="13" fill="#f472b6"/><circle cx="-11" cy="14" r="13" fill="#f472b6"/><circle cx="-17" cy="-6" r="13" fill="#f472b6"/><circle cx="0" cy="0" r="11" fill="#facc15"/></g>'),
      syllables: [
        { onset: "b", rhyme: "ông", tone: "ngang", text: "bông", onsetChoices: ["b", "h", "c", "v"], rhymeChoices: ["ông", "ong", "an", "oa"] },
        { onset: "h", rhyme: "oa", tone: "ngang", text: "hoa", onsetChoices: ["h", "b", "s", "nh"], rhymeChoices: ["oa", "ao", "eo", "ôi"] }
      ]
    }
  ];

  var LEVELS = [
    { id: 1, name: "Cấp 1 · Tiếng đơn", mult: 1, items: LEVEL1 },
    { id: 2, name: "Cấp 2 · Vần ghép ×2", mult: 2, items: LEVEL2 },
    { id: 3, name: "Cấp 3 · Hai tiếng ×3", mult: 3, items: LEVEL3 }
  ];

  var bag = {
    session: null,
    epoch: 0,
    timers: [],
    leave: function (hash) {
      clearTimers();
      if (HV.speech && HV.speech.cancel) HV.speech.cancel();
      bag.epoch += 1;
      bag.session = null;
      location.hash = hash || "#/c/mon";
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

  function sayVi(text, done) {
    if (!text || !HV.speech || !HV.speech.speak) {
      if (done) done();
      return;
    }
    var ep = bag.epoch;
    Promise.resolve(HV.speech.speak(text, { lang: "vi", keepSound: true })).then(function () {
      if (bag.epoch !== ep) return;
      if (done) done();
    }, function () {
      if (bag.epoch !== ep) return;
      if (done) done();
    });
  }

  function roundStars(firsts, total, mult) {
    if (mult === 1) {
      if (firsts >= total) return { stars: 1, note: "Bài dễ chỉ được 1 sao khi đúng hết cả bài. Thử Cấp 2 hoặc Cấp 3 để nhận ×2, ×3 sao nhé!" };
      return { stars: 0, note: "Bài dễ cần đúng hết mới có 1 sao. Thử lại nhé!" };
    }
    var base = firsts >= total ? 3 : firsts >= Math.ceil(total * 0.7) ? 2 : firsts >= 4 ? 1 : 0;
    return {
      stars: base * mult,
      note: base > 0 ? ("Nhiều sao ×" + mult + " vì bài đánh vần cấp khó hơn!") : "Cố lên nhé, làm thêm một vòng nữa!"
    };
  }

  function begin(levelId) {
    clearTimers();
    if (HV.speech && HV.speech.cancel) HV.speech.cancel();
    bag.epoch += 1;
    var lv = LEVELS[(levelId || 1) - 1] || LEVELS[0];
    bag.session = {
      child: "mon",
      level: lv,
      rounds: lv.items.map(function (it) {
        return { data: it, sylIdx: 0, step: "onset", picked: { onset: "", rhyme: "", tone: "" }, doneSyls: [], mistakes: 0, solved: false };
      }),
      index: 0,
      total: lv.items.length,
      firsts: 0,
      wiggleKey: "",
      phase: "play",
      speaking: false,
      prompted: -1,
      praiseLine: "",
      praiseSaid: false,
      award: null
    };
  }

  function pickTile(step, val) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = s.rounds[s.index];
    if (!round || round.solved || round.step !== step) return;
    var syl = round.data.syllables[round.sylIdx];

    if (val === syl[step]) {
      s.wiggleKey = "";
      round.picked[step] = val;
      if (HV.audio && HV.audio.ting) HV.audio.ting();

      if (step === "onset") {
        round.step = "rhyme";
        renderIf();
      } else if (step === "rhyme") {
        round.step = "tone";
        renderIf();
      } else {
        round.doneSyls.push(syl.text);
        if (round.sylIdx < round.data.syllables.length - 1) {
          round.sylIdx += 1;
          round.step = "onset";
          round.picked = { onset: "", rhyme: "", tone: "" };
          renderIf();
        } else {
          round.solved = true;
          if (round.mistakes === 0) s.firsts += 1;
          var shouldPraise = (s.index === 2 || s.index === 5 || s.index === 8);
          s.speaking = true;
          renderIf();
          later(function () {
            if (shouldPraise) {
              var praise = PRAISES_MON[Math.floor(s.index / 3) % PRAISES_MON.length];
              sayVi(praise, function () {
                sayVi(round.data.chantSay, function () {
                  if (bag.session === s) { s.speaking = false; renderIf(); }
                });
              });
            } else {
              sayVi(round.data.chantSay, function () {
                if (bag.session === s) { s.speaking = false; renderIf(); }
              });
            }
          }, 300);
        }
      }
      return;
    }

    /* Wrong tile: gentle wiggle ONLY */
    round.mistakes += 1;
    s.wiggleKey = step + ":" + val;
    renderIf();
    later(function () {
      if (bag.session === s) { s.wiggleKey = ""; renderIf(); }
    }, 420);
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    if (HV.speech && HV.speech.cancel) HV.speech.cancel();
    if (s.index >= s.total - 1) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total, s.level.mult);
      s.praiseLine = FINISH_MON[Math.floor(Math.random() * FINISH_MON.length)];
      if (HV.fresh && HV.fresh.mark) HV.fresh.mark("mon", "danh-van");
      renderIf();
      return;
    }
    s.index += 1;
    s.wiggleKey = "";
    s.speaking = false;
    renderIf();
  }

  function card(child) {
    if (child !== "mon") return null;
    return el("button", {
      class: "play-card is-danhvan",
      "data-go": "#/danh-van/mon"
    }, [
      el("span", { class: "play-ico", text: "🗣️" }),
      el("span", { class: "play-name", text: "Ghép đánh vần lớp 1" }),
      el("span", { class: "play-sub", text: "Ghép âm đầu + vần + dấu thanh · 3 cấp · 10 câu" })
    ]);
  }

  function lesson(child) {
    if (child !== "mon") return null;
    var played = HV.fresh && HV.fresh.done ? HV.fresh.done("mon", "danh-van") : false;
    return el("button", {
      class: "ex-card is-rich" + (played ? " is-played" : " is-new"),
      "data-go": "#/danh-van/mon",
      "data-state": played ? "played" : "new"
    }, [
      el("span", { class: "ex-ico", text: "🗣️" }),
      el("div", { class: "ex-body" }, [
        el("div", { class: "ex-title" }, [
          document.createTextNode("Ghép đánh vần lớp 1"),
          el("span", { class: "lv-chip is-plus", text: "×2–×3 sao" })
        ]),
        el("div", { class: "ex-sub", text: "Nghe tiếng, ghép âm đầu → vần → dấu và đọc đánh vần · 3 cấp" })
      ])
    ]);
  }

  function view(child) {
    if (child !== "mon") {
      location.hash = "#/c/" + (child || "mon");
      return el("div");
    }
    if (!bag.session) begin(1);
    var s = bag.session;
    var root = el("section", { class: "screen danhvan-screen" });

    root.appendChild(el("div", { class: "topbar" }, [
      el("button", {
        class: "btn btn-ghost",
        text: "← Về",
        onclick: function () { bag.leave("#/c/mon"); }
      }),
      el("span", { class: "top-title", text: "Đánh vần lớp 1" }),
      el("span", { class: "top-pill", text: s.phase === "done" ? "Xong!" : (s.index + 1) + "/" + s.total })
    ]));

    /* Level selector bar */
    var lvBar = el("div", { class: "dv-levels" });
    LEVELS.forEach(function (lv) {
      lvBar.appendChild(el("button", {
        class: "dv-lv-btn" + (s.level.id === lv.id ? " is-active" : ""),
        "data-level": String(lv.id),
        text: lv.name,
        onclick: function () { begin(lv.id); renderIf(); }
      }));
    });
    root.appendChild(lvBar);

    if (s.phase === "done") {
      if (!s.praiseSaid) {
        s.praiseSaid = true;
        later(function () {
          if (HV.audio && HV.audio.fanfare) HV.audio.fanfare();
          later(function () { sayVi(s.praiseLine); }, 420);
        }, 120);
      }
      var award = s.award || { stars: 0, note: "" };
      root.appendChild(el("div", { class: "done-card" }, [
        el("div", { class: "done-emoji", text: "🗣️✨" }),
        el("h2", { text: s.praiseLine }),
        el("p", { class: "done-score", text: "Đúng ngay lần đầu: " + s.firsts + "/" + s.total + " câu" }),
        el("div", { class: "done-stars", text: award.stars > 0 ? ("⭐".repeat(Math.min(9, award.stars)) + " (+" + award.stars + " sao)") : "Thử lại để nhận sao nhé!" }),
        el("p", { class: "done-note", text: award.note }),
        el("div", { class: "done-actions" }, [
          el("button", { class: "btn btn-primary", text: "Chơi lại", onclick: function () { begin(s.level.id); renderIf(); } }),
          s.level.id < 3 ? el("button", { class: "btn btn-ghost", text: "Lên Cấp " + (s.level.id + 1) + " →", onclick: function () { begin(s.level.id + 1); renderIf(); } }) : null,
          el("button", { class: "btn btn-ghost", text: "Về trang Mon", onclick: function () { bag.leave("#/c/mon"); } })
        ])
      ]));
      return root;
    }

    var round = s.rounds[s.index];
    if (s.prompted !== s.index) {
      s.prompted = s.index;
      later(function () { sayVi(round.data.prompt); }, 200);
    }

    var syl = round.data.syllables[round.sylIdx];

    /* Picture + word prompt card */
    var topCard = el("div", { class: "dv-top-card" });
    var artBox = el("div", { class: "dv-art" });
    artBox.innerHTML = round.data.svg;
    topCard.appendChild(artBox);

    var infoCol = el("div", { class: "dv-info" }, [
      el("button", {
        class: "btn btn-ghost dv-say",
        text: "🔊 Nghe từ",
        onclick: function () { sayVi(round.solved ? round.data.chantSay : round.data.prompt); }
      }),
      round.data.syllables.length > 1
        ? el("div", { class: "dv-syl-progress" }, round.data.syllables.map(function (sy, idx) {
            var built = round.doneSyls[idx];
            return el("span", {
              class: "dv-syl-chip" + (built ? " is-done" : idx === round.sylIdx ? " is-now" : ""),
              text: built || ("Tiếng " + (idx + 1))
            });
          }))
        : null,
      el("div", { class: "dv-slots" }, [
        el("div", { class: "dv-slot" + (round.picked.onset ? " is-filled" : round.step === "onset" ? " is-now" : "") }, [
          el("span", { class: "dv-slot-k", text: "Âm đầu" }),
          el("span", { class: "dv-slot-v", text: round.solved ? syl.onset : (round.picked.onset || "?") })
        ]),
        el("span", { class: "dv-plus", text: "+" }),
        el("div", { class: "dv-slot" + (round.picked.rhyme ? " is-filled" : round.step === "rhyme" ? " is-now" : "") }, [
          el("span", { class: "dv-slot-k", text: "Vần" }),
          el("span", { class: "dv-slot-v", text: round.solved ? syl.rhyme : (round.picked.rhyme || "?") })
        ]),
        el("span", { class: "dv-plus", text: "+" }),
        el("div", { class: "dv-slot" + (round.picked.tone ? " is-filled" : round.step === "tone" ? " is-now" : "") }, [
          el("span", { class: "dv-slot-k", text: "Dấu" }),
          el("span", { class: "dv-slot-v", text: round.solved ? (TONES.find(function (t) { return t.id === syl.tone; }) || {}).mark : (round.picked.tone ? (TONES.find(function (t) { return t.id === round.picked.tone; }) || {}).mark : "?") })
        ])
      ])
    ]);
    topCard.appendChild(infoCol);
    root.appendChild(topCard);

    if (round.solved) {
      root.appendChild(el("div", { class: "dv-chant-box" }, [
        el("div", { class: "dv-word-big", text: round.data.word }),
        el("p", { class: "dv-chant-text", text: round.data.chantDisplay }),
        el("div", { class: "dv-chant-actions" }, [
          el("button", { class: "btn btn-ghost", text: "🔊 Đọc lại", onclick: function () { sayVi(round.data.chantSay); } }),
          el("button", {
            class: "btn btn-primary",
            text: s.index < s.total - 1 ? "Câu tiếp theo →" : "Xem kết quả ⭐",
            onclick: advance
          })
        ])
      ]));
    } else {
      var stepTitle = round.step === "onset" ? "Bước 1: Chọn âm đầu" :
        round.step === "rhyme" ? "Bước 2: Chọn vần" : "Bước 3: Chọn dấu thanh";
      root.appendChild(el("h3", { class: "dv-step-title", text: stepTitle }));

      var tiles = el("div", { class: "dv-tiles" + (round.step === "tone" ? " is-tones" : "") });
      if (round.step === "onset") {
        syl.onsetChoices.forEach(function (ch) {
          tiles.appendChild(el("button", {
            class: "dv-tile" + (s.wiggleKey === "onset:" + ch ? " is-wiggle" : ""),
            "data-tile": ch,
            text: ch,
            onclick: function () { pickTile("onset", ch); }
          }));
        });
      } else if (round.step === "rhyme") {
        syl.rhymeChoices.forEach(function (rh) {
          tiles.appendChild(el("button", {
            class: "dv-tile" + (s.wiggleKey === "rhyme:" + rh ? " is-wiggle" : ""),
            "data-tile": rh,
            text: rh,
            onclick: function () { pickTile("rhyme", rh); }
          }));
        });
      } else {
        TONES.forEach(function (tn) {
          tiles.appendChild(el("button", {
            class: "dv-tile is-tone" + (s.wiggleKey === "tone:" + tn.id ? " is-wiggle" : ""),
            "data-tile": tn.id,
            onclick: function () { pickTile("tone", tn.id); }
          }, [
            el("span", { class: "dv-tone-mark", text: tn.mark }),
            el("span", { class: "dv-tone-lbl", text: tn.label })
          ]));
        });
      }
      root.appendChild(tiles);
    }

    return root;
  }

  HV.danhVan = {
    id: "danh-van",
    card: card,
    lesson: lesson,
    view: view
  };
})(globalThis.HV = globalThis.HV || {});
