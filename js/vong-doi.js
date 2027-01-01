(function (HV) {
  "use strict";

  /* Vòng đời kỳ diệu (Mon).
     10 rounds: drag or tap 3-4 picture cards into the right life-cycle order.
     Original SVG art. Correct order plays an animation + ting + occasional Mon
     praise BEFORE a short Vietnamese explanation. Wrong slot: gentle wiggle only.
     Stars stay on the finish screen (x2 for harder rounds). Never writes sổ sao. */

  var U = HV.util;
  var el = U.el;

  var STAR_NOTE = "Nhiều sao ×2 vì các vòng sau có 4 bước khó hơn.";
  var PROMPT_BASE = "Mon xếp các thẻ tranh theo đúng thứ tự vòng đời nhé!";
  var PRAISES_MON = [
    "Elsa khen Mon giỏi quá!",
    "Pom vẫy đuôi khen Mon nè!",
    "Mon xếp đúng hết rồi, tuyệt lắm!"
  ];
  var FINISH_MON = [
    "Elsa khen Mon hiểu vòng đời thiên nhiên giỏi quá!",
    "Mon thông minh quá, Pom vẫy đuôi khen nè!"
  ];

  function wrapSvg(bg, inner) {
    return '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<rect width="120" height="120" rx="18" fill="' + bg + '"/>' +
      inner + '</svg>';
  }

  /* 10 curated life-cycle rounds: rounds 1-4 have 3 steps, rounds 5-10 have 4 steps */
  var ROUNDS = [
    {
      id: "sunflower",
      title: "Hoa hướng dương trong vườn Rapunzel",
      anim: "is-grow",
      explain: "Hạt giống nảy mầm xanh rồi lớn lên thành bông hoa hướng dương rực rỡ trong vườn của Rapunzel.",
      steps: [
        { label: "Hạt giống", svg: wrapSvg("#fef3c7", '<rect y="82" width="120" height="38" fill="#a16207"/><ellipse cx="60" cy="82" rx="13" ry="18" fill="#78350f" transform="rotate(-18 60 82)"/><ellipse cx="58" cy="79" rx="5" ry="9" fill="#d97706" transform="rotate(-18 58 79)"/><circle cx="94" cy="26" r="14" fill="#fde047"/>') },
        { label: "Mầm xanh", svg: wrapSvg("#e0f2fe", '<rect y="86" width="120" height="34" fill="#a16207"/><path d="M60 88 Q60 62 60 50" stroke="#16a34a" stroke-width="6" stroke-linecap="round"/><ellipse cx="46" cy="56" rx="15" ry="9" fill="#22c55e" transform="rotate(-24 46 56)"/><ellipse cx="74" cy="56" rx="15" ry="9" fill="#4ade80" transform="rotate(24 74 56)"/><circle cx="96" cy="24" r="12" fill="#fde047"/>') },
        { label: "Hoa nở rộ", svg: wrapSvg("#dbeafe", '<rect y="94" width="120" height="26" fill="#86efac"/><line x1="60" y1="96" x2="60" y2="54" stroke="#15803d" stroke-width="7" stroke-linecap="round"/><ellipse cx="46" cy="78" rx="14" ry="8" fill="#22c55e" transform="rotate(-22 46 78)"/><g transform="translate(60,46)"><circle cx="0" cy="-22" r="9" fill="#facc15"/><circle cx="16" cy="-15" r="9" fill="#facc15"/><circle cx="22" cy="0" r="9" fill="#facc15"/><circle cx="16" cy="15" r="9" fill="#facc15"/><circle cx="0" cy="22" r="9" fill="#facc15"/><circle cx="-16" cy="15" r="9" fill="#facc15"/><circle cx="-22" cy="0" r="9" fill="#facc15"/><circle cx="-16" cy="-15" r="9" fill="#facc15"/><circle cx="0" cy="0" r="15" fill="#92400e"/></g>') }
      ]
    },
    {
      id: "chicken",
      title: "Gà con nở từ trứng",
      anim: "is-hop",
      explain: "Từ quả trứng ấm áp, gà con phá vỏ chui ra rồi lớn lên thành cô gà mái.",
      steps: [
        { label: "Trứng gà", svg: wrapSvg("#fef9c3", '<ellipse cx="60" cy="94" rx="40" ry="12" fill="#d97706"/><ellipse cx="60" cy="64" rx="26" ry="33" fill="#fff7ed" stroke="#f59e0b" stroke-width="3"/><ellipse cx="52" cy="54" rx="6" ry="10" fill="#fff" opacity=".8"/>') },
        { label: "Gà con", svg: wrapSvg("#fef3c7", '<ellipse cx="60" cy="98" rx="34" ry="9" fill="#86efac"/><circle cx="60" cy="66" r="24" fill="#fde047" stroke="#eab308" stroke-width="2.5"/><circle cx="52" cy="62" r="3.5" fill="#1e293b"/><circle cx="68" cy="62" r="3.5" fill="#1e293b"/><polygon points="56,69 64,69 60,76" fill="#f97316"/><path d="M36 78 Q60 96 84 78 L76 92 L66 84 L56 92 L46 84 Z" fill="#fff7ed" stroke="#d97706" stroke-width="2"/>') },
        { label: "Gà mái", svg: wrapSvg("#dcfce7", '<ellipse cx="60" cy="100" rx="38" ry="9" fill="#86efac"/><ellipse cx="64" cy="70" rx="28" ry="22" fill="#f97316"/><circle cx="44" cy="48" r="16" fill="#fb923c"/><path d="M38 34 Q42 22 48 32 Q52 24 54 34" fill="#ef4444"/><circle cx="40" cy="46" r="3" fill="#1e293b"/><polygon points="24,50 32,46 32,54" fill="#facc15"/><path d="M54 90 L54 102 M72 90 L72 102" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>') }
      ]
    },
    {
      id: "apple",
      title: "Cây táo sai quả",
      anim: "is-grow",
      explain: "Hạt táo nhỏ mọc thành cây táo non, rồi lớn lên cho thật nhiều quả táo chín đỏ.",
      steps: [
        { label: "Hạt táo", svg: wrapSvg("#ffedd5", '<rect y="84" width="120" height="36" fill="#92400e"/><path d="M60 54 Q72 72 60 86 Q48 72 60 54 Z" fill="#451a03"/><path d="M58 62 Q63 70 58 78" stroke="#a16207" stroke-width="2" fill="none"/>') },
        { label: "Cây táo non", svg: wrapSvg("#e0f2fe", '<rect y="90" width="120" height="30" fill="#86efac"/><rect x="55" y="54" width="10" height="40" rx="4" fill="#92400e"/><circle cx="60" cy="44" r="22" fill="#22c55e"/><circle cx="44" cy="52" r="14" fill="#4ade80"/><circle cx="76" cy="52" r="14" fill="#4ade80"/>') },
        { label: "Cây sai quả", svg: wrapSvg("#dbeafe", '<rect y="94" width="120" height="26" fill="#86efac"/><rect x="52" y="58" width="16" height="40" rx="5" fill="#78350f"/><circle cx="60" cy="42" r="30" fill="#16a34a"/><circle cx="38" cy="52" r="20" fill="#22c55e"/><circle cx="82" cy="52" r="20" fill="#22c55e"/><circle cx="46" cy="42" r="7" fill="#ef4444"/><circle cx="68" cy="34" r="7" fill="#ef4444"/><circle cx="76" cy="54" r="7" fill="#ef4444"/><circle cx="52" cy="58" r="7" fill="#ef4444"/>') }
      ]
    },
    {
      id: "bread",
      title: "Từ lúa mì đến bánh mì",
      anim: "is-bounce",
      explain: "Hạt lúa mì được xay thành bột mì trắng mịn, rồi nướng lên thành ổ bánh mì thơm ngon.",
      steps: [
        { label: "Lúa mì", svg: wrapSvg("#fef9c3", '<line x1="60" y1="98" x2="60" y2="28" stroke="#ca8a04" stroke-width="5" stroke-linecap="round"/><ellipse cx="48" cy="42" rx="10" ry="6" fill="#facc15" transform="rotate(-30 48 42)"/><ellipse cx="72" cy="42" rx="10" ry="6" fill="#facc15" transform="rotate(30 72 42)"/><ellipse cx="48" cy="58" rx="10" ry="6" fill="#facc15" transform="rotate(-30 48 58)"/><ellipse cx="72" cy="58" rx="10" ry="6" fill="#facc15" transform="rotate(30 72 58)"/><ellipse cx="48" cy="74" rx="10" ry="6" fill="#eab308" transform="rotate(-30 48 74)"/><ellipse cx="72" cy="74" rx="10" ry="6" fill="#eab308" transform="rotate(30 72 74)"/>') },
        { label: "Bột mì", svg: wrapSvg("#e0f2fe", '<path d="M26 70 Q60 32 94 70 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5"/><path d="M22 70 L98 70 Q94 98 60 98 Q26 98 22 70 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="3"/>') },
        { label: "Ổ bánh mì", svg: wrapSvg("#ffedd5", '<ellipse cx="60" cy="74" rx="42" ry="24" fill="#d97706" stroke="#92400e" stroke-width="3"/><path d="M40 58 Q48 68 42 78 M58 55 Q66 66 60 76 M76 58 Q84 68 78 78" stroke="#fde68a" stroke-width="4" stroke-linecap="round" fill="none"/>') }
      ]
    },
    {
      id: "flower",
      title: "Vườn hoa nở rộ",
      anim: "is-grow",
      explain: "Hạt hoa nảy mầm, mọc lá xanh có nụ hoa, rồi nở thành bông hoa hồng rực rỡ.",
      steps: [
        { label: "Hạt hoa", svg: wrapSvg("#fce7f3", '<rect y="82" width="120" height="38" fill="#a16207"/><ellipse cx="60" cy="80" rx="12" ry="15" fill="#78350f"/><circle cx="56" cy="76" r="3" fill="#fde68a"/>') },
        { label: "Mầm non", svg: wrapSvg("#e0f2fe", '<rect y="88" width="120" height="32" fill="#a16207"/><line x1="60" y1="88" x2="60" y2="56" stroke="#16a34a" stroke-width="6" stroke-linecap="round"/><ellipse cx="48" cy="62" rx="13" ry="8" fill="#22c55e" transform="rotate(-24 48 62)"/><ellipse cx="72" cy="62" rx="13" ry="8" fill="#4ade80" transform="rotate(24 72 62)"/>') },
        { label: "Nụ hoa", svg: wrapSvg("#dcfce7", '<rect y="94" width="120" height="26" fill="#86efac"/><line x1="60" y1="94" x2="60" y2="48" stroke="#15803d" stroke-width="6" stroke-linecap="round"/><ellipse cx="46" cy="74" rx="14" ry="8" fill="#22c55e" transform="rotate(-25 46 74)"/><path d="M60 28 Q74 44 60 54 Q46 44 60 28 Z" fill="#f472b6" stroke="#db2777" stroke-width="2.5"/>') },
        { label: "Hoa nở", svg: wrapSvg("#fdf2f8", '<rect y="96" width="120" height="24" fill="#86efac"/><line x1="60" y1="96" x2="60" y2="56" stroke="#15803d" stroke-width="6" stroke-linecap="round"/><g transform="translate(60,48)"><circle cx="0" cy="-18" r="13" fill="#f472b6"/><circle cx="17" cy="-6" r="13" fill="#f472b6"/><circle cx="11" cy="14" r="13" fill="#f472b6"/><circle cx="-11" cy="14" r="13" fill="#f472b6"/><circle cx="-17" cy="-6" r="13" fill="#f472b6"/><circle cx="0" cy="0" r="11" fill="#facc15"/></g>') }
      ]
    },
    {
      id: "butterfly",
      title: "Vòng đời của bướm",
      anim: "is-flutter",
      explain: "Trứng trên lá nở ra sâu bướm, sâu tạo kén ngủ yên rồi hóa thành cô bướm xinh bay lượn.",
      steps: [
        { label: "Trứng trên lá", svg: wrapSvg("#dcfce7", '<path d="M20 76 Q60 32 104 66 Q68 98 20 76 Z" fill="#22c55e" stroke="#15803d" stroke-width="3"/><circle cx="52" cy="62" r="8" fill="#fef9c3" stroke="#eab308" stroke-width="2"/><circle cx="68" cy="58" r="7" fill="#fef9c3" stroke="#eab308" stroke-width="2"/>') },
        { label: "Sâu bướm", svg: wrapSvg("#ecfccb", '<path d="M20 86 Q60 76 102 86" stroke="#15803d" stroke-width="8" stroke-linecap="round"/><circle cx="36" cy="70" r="12" fill="#84cc16"/><circle cx="54" cy="66" r="13" fill="#a3e635"/><circle cx="72" cy="70" r="12" fill="#84cc16"/><circle cx="88" cy="62" r="14" fill="#4ade80"/><circle cx="92" cy="59" r="3" fill="#1e293b"/><path d="M86 48 L82 38 M94 48 L100 38" stroke="#15803d" stroke-width="2.5" stroke-linecap="round"/>') },
        { label: "Cái kén", svg: wrapSvg("#fef3c7", '<line x1="18" y1="30" x2="104" y2="38" stroke="#78350f" stroke-width="8" stroke-linecap="round"/><line x1="60" y1="34" x2="60" y2="48" stroke="#92400e" stroke-width="3"/><ellipse cx="60" cy="72" rx="20" ry="26" fill="#d97706" stroke="#92400e" stroke-width="3"/><path d="M44 64 Q60 70 76 64 M43 76 Q60 82 77 76" stroke="#fef3c7" stroke-width="2.5" fill="none"/>') },
        { label: "Bướm xinh", svg: wrapSvg("#f3e8ff", '<ellipse cx="40" cy="52" rx="22" ry="18" fill="#c084fc" stroke="#7e22ce" stroke-width="2.5"/><ellipse cx="80" cy="52" rx="22" ry="18" fill="#c084fc" stroke="#7e22ce" stroke-width="2.5"/><ellipse cx="44" cy="76" rx="16" ry="14" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/><ellipse cx="76" cy="76" rx="16" ry="14" fill="#f472b6" stroke="#be185d" stroke-width="2.5"/><rect x="55" y="40" width="10" height="46" rx="5" fill="#4c1d95"/><path d="M58 40 Q48 26 42 28 M62 40 Q72 26 78 28" stroke="#4c1d95" stroke-width="2.5" fill="none" stroke-linecap="round"/>') }
      ]
    },
    {
      id: "frog",
      title: "Vòng đời của ếch xanh",
      anim: "is-hop",
      explain: "Trứng ếch nở thành nòng nọc bơi dưới nước, mọc chân thành ếch con rồi thành ếch xanh nhảy cao.",
      steps: [
        { label: "Trứng ếch", svg: wrapSvg("#cffafe", '<circle cx="48" cy="56" r="14" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.5"/><circle cx="48" cy="56" r="6" fill="#1e293b"/><circle cx="72" cy="54" r="14" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.5"/><circle cx="72" cy="54" r="6" fill="#1e293b"/><circle cx="60" cy="74" r="14" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.5"/><circle cx="60" cy="74" r="6" fill="#1e293b"/>') },
        { label: "Nòng nọc", svg: wrapSvg("#bae6fd", '<path d="M62 62 Q86 52 98 64 Q86 74 62 64 Z" fill="#334155"/><ellipse cx="48" cy="62" rx="18" ry="14" fill="#1e293b"/><circle cx="42" cy="58" r="3" fill="#fff"/>') },
        { label: "Ếch con", svg: wrapSvg("#d1fae5", '<path d="M74 66 Q94 60 102 72 Q90 78 74 70 Z" fill="#16a34a"/><ellipse cx="54" cy="66" rx="22" ry="17" fill="#22c55e"/><circle cx="44" cy="50" r="8" fill="#22c55e"/><circle cx="62" cy="50" r="8" fill="#22c55e"/><circle cx="44" cy="50" r="4" fill="#fff"/><circle cx="62" cy="50" r="4" fill="#fff"/><circle cx="44" cy="50" r="2" fill="#0f172a"/><circle cx="62" cy="50" r="2" fill="#0f172a"/><path d="M40 80 L32 92 M66 80 L76 92" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>') },
        { label: "Ếch xanh", svg: wrapSvg("#dcfce7", '<ellipse cx="60" cy="96" rx="44" ry="12" fill="#4ade80"/><ellipse cx="60" cy="68" rx="30" ry="22" fill="#22c55e"/><ellipse cx="60" cy="74" rx="18" ry="12" fill="#bbf7d0"/><circle cx="44" cy="46" r="11" fill="#22c55e"/><circle cx="76" cy="46" r="11" fill="#22c55e"/><circle cx="44" cy="46" r="6" fill="#fff"/><circle cx="76" cy="46" r="6" fill="#fff"/><circle cx="44" cy="46" r="3" fill="#0f172a"/><circle cx="76" cy="46" r="3" fill="#0f172a"/><path d="M48 66 Q60 76 72 66" stroke="#14532d" stroke-width="3" fill="none" stroke-linecap="round"/>') }
      ]
    },
    {
      id: "ladybug",
      title: "Bọ rùa chấm đỏ",
      anim: "is-flutter",
      explain: "Bọ rùa bắt đầu từ trứng nhỏ trên lá, nở ra ấu trùng, thành nhộng rồi biến thành bọ rùa đỏ xinh.",
      steps: [
        { label: "Trứng nhỏ", svg: wrapSvg("#dcfce7", '<path d="M18 78 Q60 32 104 68 Q68 98 18 78 Z" fill="#22c55e"/><ellipse cx="52" cy="60" rx="5" ry="9" fill="#facc15"/><ellipse cx="62" cy="58" rx="5" ry="9" fill="#facc15"/><ellipse cx="72" cy="62" rx="5" ry="9" fill="#facc15"/>') },
        { label: "Ấu trùng", svg: wrapSvg("#fef3c7", '<ellipse cx="60" cy="68" rx="34" ry="13" fill="#334155"/><circle cx="46" cy="68" r="5" fill="#f97316"/><circle cx="62" cy="68" r="5" fill="#f97316"/><circle cx="78" cy="68" r="5" fill="#f97316"/><circle cx="30" cy="64" r="3" fill="#fff"/>') },
        { label: "Nhộng", svg: wrapSvg("#ffedd5", '<path d="M22 86 Q60 78 98 86" stroke="#16a34a" stroke-width="8" stroke-linecap="round"/><ellipse cx="60" cy="66" rx="24" ry="18" fill="#fb923c" stroke="#c2410c" stroke-width="3"/><circle cx="52" cy="62" r="4" fill="#431407"/><circle cx="68" cy="62" r="4" fill="#431407"/>') },
        { label: "Bọ rùa đỏ", svg: wrapSvg("#ffe4e6", '<circle cx="60" cy="40" r="14" fill="#1e293b"/><circle cx="60" cy="68" r="28" fill="#ef4444" stroke="#991b1b" stroke-width="3"/><line x1="60" y1="40" x2="60" y2="96" stroke="#1e293b" stroke-width="3"/><circle cx="48" cy="58" r="5" fill="#1e293b"/><circle cx="72" cy="58" r="5" fill="#1e293b"/><circle cx="46" cy="76" r="5" fill="#1e293b"/><circle cx="74" cy="76" r="5" fill="#1e293b"/>') }
      ]
    },
    {
      id: "turtle",
      title: "Rùa biển ra khơi",
      anim: "is-bounce",
      explain: "Trứng rùa ấp trong cát ấm, rùa con phá vỏ chạy ra biển rồi lớn lên thành rùa biển trưởng thành.",
      steps: [
        { label: "Trứng trên cát", svg: wrapSvg("#fef3c7", '<rect y="74" width="120" height="46" fill="#fde68a"/><circle cx="48" cy="74" r="12" fill="#fff" stroke="#d97706" stroke-width="2"/><circle cx="68" cy="76" r="12" fill="#fff" stroke="#d97706" stroke-width="2"/><circle cx="58" cy="64" r="12" fill="#fff" stroke="#d97706" stroke-width="2"/>') },
        { label: "Phá vỏ trứng", svg: wrapSvg("#ffedd5", '<rect y="80" width="120" height="40" fill="#fde68a"/><circle cx="60" cy="62" r="16" fill="#4ade80"/><circle cx="54" cy="58" r="3" fill="#1e293b"/><circle cx="66" cy="58" r="3" fill="#1e293b"/><path d="M36 70 Q60 96 84 70 L74 86 L62 76 L50 86 Z" fill="#fff" stroke="#d97706" stroke-width="2.5"/>') },
        { label: "Rùa con ra biển", svg: wrapSvg("#e0f2fe", '<rect y="78" width="120" height="42" fill="#38bdf8"/><ellipse cx="60" cy="70" rx="22" ry="15" fill="#15803d"/><circle cx="86" cy="68" r="9" fill="#4ade80"/><circle cx="88" cy="66" r="2.5" fill="#1e293b"/><ellipse cx="48" cy="82" rx="9" ry="5" fill="#22c55e"/><ellipse cx="72" cy="82" rx="9" ry="5" fill="#22c55e"/>') },
        { label: "Rùa biển lớn", svg: wrapSvg("#bae6fd", '<ellipse cx="58" cy="62" rx="32" ry="22" fill="#15803d" stroke="#14532d" stroke-width="3"/><circle cx="94" cy="58" r="12" fill="#4ade80"/><circle cx="97" cy="55" r="3" fill="#1e293b"/><ellipse cx="42" cy="86" rx="14" ry="7" fill="#22c55e" transform="rotate(-18 42 86)"/><ellipse cx="74" cy="86" rx="14" ry="7" fill="#22c55e" transform="rotate(18 74 86)"/><circle cx="58" cy="62" r="10" fill="#22c55e" opacity=".6"/>') }
      ]
    },
    {
      id: "water",
      title: "Vòng tuần hoàn của nước",
      anim: "is-flutter",
      explain: "Nắng làm nước bay hơi lên trời tạo thành mây, mây rơi hạt mưa rồi nước lại chảy về sông biển.",
      steps: [
        { label: "Nước bay hơi", svg: wrapSvg("#e0f2fe", '<circle cx="90" cy="28" r="16" fill="#facc15"/><rect y="84" width="120" height="36" fill="#38bdf8"/><path d="M40 78 Q34 66 40 54 M60 78 Q54 66 60 54 M80 78 Q74 66 80 54" stroke="#0284c7" stroke-width="3.5" fill="none" stroke-linecap="round"/>') },
        { label: "Tạo thành mây", svg: wrapSvg("#dbeafe", '<circle cx="46" cy="60" r="18" fill="#ffffff"/><circle cx="66" cy="54" r="22" fill="#ffffff"/><circle cx="84" cy="62" r="16" fill="#ffffff"/><rect x="44" y="60" width="42" height="18" fill="#ffffff"/>') },
        { label: "Mây rơi mưa", svg: wrapSvg("#cbd5e1", '<circle cx="46" cy="46" r="16" fill="#64748b"/><circle cx="66" cy="40" r="20" fill="#64748b"/><circle cx="84" cy="48" r="15" fill="#64748b"/><path d="M44 74 L40 90 M60 76 L56 92 M76 74 L72 90" stroke="#0284c7" stroke-width="4.5" stroke-linecap="round"/>') },
        { label: "Chảy về biển", svg: wrapSvg("#cffafe", '<path d="M0 72 Q30 62 60 72 T120 72 L120 120 L0 120 Z" fill="#0ea5e9"/><path d="M0 88 Q30 78 60 88 T120 88 L120 120 L0 120 Z" fill="#0284c7"/><circle cx="92" cy="28" r="14" fill="#fde047"/>') }
      ]
    }
  ];

  var bag = {
    session: null,
    epoch: 0,
    timers: [],
    dragIdx: -1,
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

  function shuffledOrder(n) {
    var arr = [];
    for (var i = 0; i < n; i++) arr.push(i);
    for (var t = 0; t < 6; t++) {
      for (var j = n - 1; j > 0; j--) {
        var k = Math.floor(Math.random() * (j + 1));
        var tmp = arr[j]; arr[j] = arr[k]; arr[k] = tmp;
      }
      var same = arr.every(function (v, idx) { return v === idx; });
      if (!same) return arr;
    }
    return arr.reverse();
  }

  function roundStars(firsts, total) {
    var base = firsts >= total ? 3 : firsts >= Math.ceil(total * 0.7) ? 2 : firsts >= 4 ? 1 : 0;
    return {
      stars: base * 2,
      note: base > 0 ? STAR_NOTE : "Cố lên nhé, làm thêm một vòng nữa!"
    };
  }

  function firstUnplaced(round) {
    for (var i = 0; i < round.tray.length; i++) {
      var stepIdx = round.tray[i];
      if (!round.placed[stepIdx]) return stepIdx;
    }
    return -1;
  }

  function begin() {
    clearTimers();
    if (HV.speech && HV.speech.cancel) HV.speech.cancel();
    bag.epoch += 1;
    var rounds = ROUNDS.map(function (r) {
      var tray = shuffledOrder(r.steps.length);
      return {
        data: r,
        tray: tray,
        placed: r.steps.map(function () { return false; }),
        mistakes: 0,
        solved: false
      };
    });
    bag.session = {
      child: "mon",
      rounds: rounds,
      index: 0,
      total: rounds.length,
      firsts: 0,
      selectedCard: firstUnplaced(rounds[0]),
      wiggleSlot: -1,
      sparkleSlot: -1,
      phase: "play",
      speaking: false,
      prompted: -1,
      praiseLine: "",
      praiseSaid: false,
      award: null
    };
  }

  function tryPlace(slotIdx, cardStepIdx) {
    var s = bag.session;
    if (!s || s.phase !== "play") return;
    var round = s.rounds[s.index];
    if (!round || round.solved || round.placed[slotIdx]) return;
    if (cardStepIdx < 0) return;

    if (slotIdx === cardStepIdx) {
      round.placed[slotIdx] = true;
      s.wiggleSlot = -1;
      s.sparkleSlot = slotIdx;
      if (HV.audio && HV.audio.ting) HV.audio.ting();

      var nextCard = firstUnplaced(round);
      if (nextCard >= 0) {
        s.selectedCard = nextCard;
        renderIf();
        later(function () {
          if (bag.session === s) { s.sparkleSlot = -1; renderIf(); }
        }, 450);
      } else {
        round.solved = true;
        s.selectedCard = -1;
        if (round.mistakes === 0) s.firsts += 1;
        var shouldPraise = (s.index === 2 || s.index === 5 || s.index === 8);
        s.speaking = true;
        renderIf();
        later(function () {
          if (shouldPraise) {
            var praise = PRAISES_MON[Math.floor(s.index / 3) % PRAISES_MON.length];
            sayVi(praise, function () {
              sayVi(round.data.explain, function () {
                if (bag.session === s) { s.speaking = false; renderIf(); }
              });
            });
          } else {
            sayVi(round.data.explain, function () {
              if (bag.session === s) { s.speaking = false; renderIf(); }
            });
          }
        }, 320);
      }
      return;
    }

    /* Wrong slot: gentle wiggle ONLY, never a buzzer */
    round.mistakes += 1;
    s.wiggleSlot = slotIdx;
    renderIf();
    later(function () {
      if (bag.session === s) { s.wiggleSlot = -1; renderIf(); }
    }, 420);
  }

  function advance() {
    var s = bag.session;
    if (!s) return;
    if (HV.speech && HV.speech.cancel) HV.speech.cancel();
    if (s.index >= s.total - 1) {
      s.phase = "done";
      s.award = roundStars(s.firsts, s.total);
      s.praiseLine = FINISH_MON[Math.floor(Math.random() * FINISH_MON.length)];
      if (HV.fresh && HV.fresh.mark) HV.fresh.mark("mon", "vong-doi");
      renderIf();
      return;
    }
    s.index += 1;
    s.selectedCard = firstUnplaced(s.rounds[s.index]);
    s.wiggleSlot = -1;
    s.sparkleSlot = -1;
    s.speaking = false;
    renderIf();
  }

  function card(child) {
    if (child !== "mon") return null;
    return el("button", {
      class: "play-card is-vongdoi",
      "data-go": "#/vong-doi/mon"
    }, [
      el("span", { class: "play-ico", text: "🦋" }),
      el("span", { class: "play-name", text: "Vòng đời kỳ diệu" }),
      el("span", { class: "play-sub", text: "Xếp 3–4 bước vòng đời thiên nhiên · 10 vòng" })
    ]);
  }

  function lesson(child) {
    if (child !== "mon") return null;
    var played = HV.fresh && HV.fresh.done ? HV.fresh.done("mon", "vong-doi") : false;
    return el("button", {
      class: "ex-card is-rich" + (played ? " is-played" : " is-new"),
      "data-go": "#/vong-doi/mon",
      "data-state": played ? "played" : "new"
    }, [
      el("span", { class: "ex-ico", text: "🦋" }),
      el("div", { class: "ex-body" }, [
        el("div", { class: "ex-title" }, [
          document.createTextNode("Vòng đời kỳ diệu"),
          el("span", { class: "lv-chip is-plus", text: "×2 sao" })
        ]),
        el("div", { class: "ex-sub", text: "Kéo hoặc chạm xếp đúng thứ tự hạt → mầm → cây → hoa, sâu → bướm…" })
      ])
    ]);
  }

  function view(child) {
    if (child !== "mon") {
      location.hash = "#/c/" + (child || "mon");
      return el("div");
    }
    if (!bag.session) begin();
    var s = bag.session;
    var root = el("section", { class: "screen vongdoi-screen" });

    root.appendChild(el("div", { class: "topbar" }, [
      el("button", {
        class: "btn btn-ghost",
        text: "← Về",
        onclick: function () { bag.leave("#/c/mon"); }
      }),
      el("span", { class: "top-title", text: "Vòng đời kỳ diệu" }),
      el("span", { class: "top-pill", text: s.phase === "done" ? "Xong!" : (s.index + 1) + "/" + s.total })
    ]));

    if (s.phase === "done") {
      if (!s.praiseSaid) {
        s.praiseSaid = true;
        later(function () {
          if (HV.audio && HV.audio.fanfare) HV.audio.fanfare();
          later(function () { sayVi(s.praiseLine); }, 420);
        }, 120);
      }
      var award = s.award || { stars: 0, note: "" };
      var doneCard = el("div", { class: "done-card" }, [
        el("div", { class: "done-emoji", text: "🦋🌸" }),
        el("h2", { text: s.praiseLine }),
        el("p", { class: "done-score", text: "Đúng ngay lần đầu: " + s.firsts + "/" + s.total + " vòng" }),
        el("div", { class: "done-stars", text: award.stars > 0 ? ("⭐".repeat(Math.min(6, award.stars)) + " (+" + award.stars + " sao)") : "Tiếp tục cố gắng nhé!" }),
        el("p", { class: "done-note", text: award.note }),
        el("div", { class: "done-actions" }, [
          el("button", { class: "btn btn-primary", text: "Chơi lại", onclick: function () { begin(); renderIf(); } }),
          el("button", { class: "btn btn-ghost", text: "Về trang Mon", onclick: function () { bag.leave("#/c/mon"); } })
        ])
      ]);
      root.appendChild(doneCard);
      return root;
    }

    var round = s.rounds[s.index];
    if (s.prompted !== s.index) {
      s.prompted = s.index;
      later(function () { sayVi(PROMPT_BASE); }, 200);
    }

    var head = el("div", { class: "vd-head" }, [
      el("div", { class: "vd-title-row" }, [
        el("h2", { class: "vd-title", text: round.data.title }),
        el("span", { class: "vd-badge", text: round.data.steps.length === 4 ? "4 bước · ×2" : "3 bước" })
      ]),
      el("button", {
        class: "btn btn-ghost vd-say",
        text: "🔊 Nghe lại",
        onclick: function () { sayVi(round.solved ? round.data.explain : PROMPT_BASE); }
      })
    ]);
    root.appendChild(head);

    /* Slots row (1 -> 2 -> 3 [-> 4]) */
    var slotsWrap = el("div", {
      class: "vd-slots is-n" + round.data.steps.length + (round.solved ? " is-solved " + round.data.anim : "")
    });
    round.data.steps.forEach(function (step, idx) {
      var placed = round.placed[idx];
      var cls = "vd-slot" +
        (placed ? " is-filled" : "") +
        (s.wiggleSlot === idx ? " is-wiggle" : "") +
        (s.sparkleSlot === idx ? " is-sparkle" : "");
      var slotBtn = el("button", {
        class: cls,
        "data-slot": String(idx),
        "aria-label": "Bước " + (idx + 1),
        onclick: function () {
          if (placed || round.solved) return;
          if (s.selectedCard >= 0) tryPlace(idx, s.selectedCard);
        }
      });
      slotBtn.addEventListener("dragover", function (ev) { ev.preventDefault(); });
      slotBtn.addEventListener("drop", function (ev) {
        ev.preventDefault();
        if (bag.dragIdx >= 0) tryPlace(idx, bag.dragIdx);
        bag.dragIdx = -1;
      });

      slotBtn.appendChild(el("span", { class: "vd-num", text: String(idx + 1) }));
      if (placed) {
        var art = el("div", { class: "vd-art" });
        art.innerHTML = step.svg;
        slotBtn.appendChild(art);
        slotBtn.appendChild(el("span", { class: "vd-lbl", text: step.label }));
      } else {
        slotBtn.appendChild(el("span", { class: "vd-q", text: "?" }));
      }
      slotsWrap.appendChild(slotBtn);
    });
    root.appendChild(slotsWrap);

    if (round.solved) {
      var explainBox = el("div", { class: "vd-explain" }, [
        el("p", { class: "vd-explain-text", text: round.data.explain }),
        el("button", {
          class: "btn btn-primary vd-next",
          text: s.index < s.total - 1 ? "Vòng tiếp theo →" : "Xem kết quả ⭐",
          onclick: advance
        })
      ]);
      root.appendChild(explainBox);
    } else {
      root.appendChild(el("p", { class: "vd-hint", text: "Chạm chọn thẻ rồi chạm vào ô số, hoặc kéo thẻ vào đúng ô nhé!" }));
      var tray = el("div", { class: "vd-tray" });
      round.tray.forEach(function (stepIdx) {
        if (round.placed[stepIdx]) return;
        var step = round.data.steps[stepIdx];
        var isSel = s.selectedCard === stepIdx;
        var cardBtn = el("button", {
          class: "vd-card" + (isSel ? " is-selected" : ""),
          draggable: "true",
          "data-step": String(stepIdx),
          onclick: function () {
            s.selectedCard = stepIdx;
            renderIf();
          }
        });
        cardBtn.addEventListener("dragstart", function () {
          bag.dragIdx = stepIdx;
          s.selectedCard = stepIdx;
        });
        var art = el("div", { class: "vd-art" });
        art.innerHTML = step.svg;
        cardBtn.appendChild(art);
        cardBtn.appendChild(el("span", { class: "vd-lbl", text: step.label }));
        tray.appendChild(cardBtn);
      });
      root.appendChild(tray);
    }

    return root;
  }

  HV.vongDoi = {
    id: "vong-doi",
    card: card,
    lesson: lesson,
    view: view
  };
})(globalThis.HV = globalThis.HV || {});
