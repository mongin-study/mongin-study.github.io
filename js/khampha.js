(function (HV) {
  "use strict";

  function Q(prompt, explain, scene, options, answer, speak) {
    var wide = options.some(function (text) { return String(text).length > 16; });
    return {
      kind: "choice",
      prompt: prompt,
      speak: speak || prompt,
      explain: explain,
      scene: scene,
      columns: wide ? 1 : 2,
      choices: options.map(function (text) {
        return { text: text, correct: text === answer };
      })
    };
  }

  function D(fig, extra) {
    var scene = { layout: "diagram", fig: fig };
    if (extra) Object.keys(extra).forEach(function (k) { scene[k] = extra[k]; });
    return scene;
  }

  var board = [
    Q(
      "Bàn cờ vua có bao nhiêu ô?",
      "Bước 1: Bàn cờ có 8 hàng và 8 cột. Bước 2: 8 nhân 8 bằng 64. Bước 3: Bàn cờ có 64 ô.",
      D("board"),
      ["32", "48", "64", "100"],
      "64"
    ),
    Q(
      "Hai ô chung một cạnh có màu thế nào?",
      "Bước 1: Ô sáng nằm cạnh ô tối. Bước 2: Hai ô chung một cạnh không cùng màu. Bước 3: Màu sáng và màu tối xen kẽ khắp bàn cờ.",
      D("colors"),
      ["Cùng màu sáng", "Cùng màu tối", "Một sáng một tối", "Cả bàn một màu"],
      "Một sáng một tối"
    ),
    Q(
      "Bên nào đi nước đầu tiên?",
      "Bước 1: Trong cờ vua có bên Trắng và bên Đen. Bước 2: Bên Trắng luôn đi nước đầu tiên.",
      D("first"),
      ["Bên Đen", "Bên Trắng", "Bên nào cũng được", "Bên Đỏ"],
      "Bên Trắng"
    ),
    Q(
      "Khi bắt đầu, mỗi bên có bao nhiêu quân Tốt?",
      "Bước 1: Quân Tốt là quân nhỏ đứng hàng trước. Bước 2: Mỗi bên có 8 quân Tốt. Bước 3: Bên Trắng có 8, bên Đen cũng có 8.",
      D("pawns", { n: 8 }),
      ["4", "6", "8", "16"],
      "8"
    ),
    Q(
      "Đây là quân gì?",
      "Bước 1: Quân này là Vua. Bước 2: Vua là quân quan trọng nhất. Bước 3: Mình phải bảo vệ Vua của mình.",
      D("piece", { piece: "king" }),
      ["Vua", "Hậu", "Xe", "Tốt"],
      "Vua"
    ),
    Q(
      "Đây là quân mạnh nhất. Tên quân này là gì?",
      "Bước 1: Quân này là Hậu. Bước 2: Hậu là quân mạnh nhất trên bàn cờ.",
      D("piece", { piece: "queen" }),
      ["Hậu", "Vua", "Xe", "Mã"],
      "Hậu"
    ),
    Q(
      "Đây là quân gì?",
      "Bước 1: Quân này là Xe. Bước 2: Xe có hình tháp, đứng ở góc bàn khi bắt đầu.",
      D("piece", { piece: "rook" }),
      ["Xe", "Tượng", "Mã", "Tốt"],
      "Xe"
    ),
    Q(
      "Đây là quân gì?",
      "Bước 1: Quân này là Tượng. Bước 2: Tượng đội mũ nhọn.",
      D("piece", { piece: "bishop" }),
      ["Tượng", "Xe", "Hậu", "Mã"],
      "Tượng"
    ),
    Q(
      "Đây là quân gì?",
      "Bước 1: Quân này là Mã. Bước 2: Mã có hình đầu ngựa.",
      D("piece", { piece: "knight" }),
      ["Mã", "Tượng", "Tốt", "Vua"],
      "Mã"
    ),
    Q(
      "Mình thắng ván cờ khi nào?",
      "Bước 1: Mục tiêu của cờ vua là chiếu bí Vua đối phương. Bước 2: Vua của mình phải được bảo vệ. Bước 3: Ăn quân khác chưa chắc đã thắng.",
      D("goal"),
      ["Ăn hết quân Tốt", "Chiếu bí Vua đối phương", "Đi hết các ô", "Ăn quân Hậu"],
      "Chiếu bí Vua đối phương"
    )
  ];

  var moves = [
    Q(
      "Quân Xe đi như thế nào?",
      "Bước 1: Xe đi thẳng theo hàng ngang. Bước 2: Xe cũng đi thẳng theo hàng dọc. Bước 3: Xe không đi chéo và không nhảy qua quân khác.",
      D("move", { mode: "rook", at: "d4" }),
      ["Đi thẳng ngang hoặc dọc", "Đi chéo", "Đi chữ L", "Chỉ đi một ô"],
      "Đi thẳng ngang hoặc dọc"
    ),
    Q(
      "Quân Tượng đi như thế nào?",
      "Bước 1: Tượng đi chéo. Bước 2: Tượng đứng ô màu nào thì chỉ đi trên các ô cùng màu đó. Bước 3: Tượng không nhảy qua quân khác.",
      D("move", { mode: "bishop", at: "d4" }),
      ["Đi chéo", "Đi ngang", "Đi chữ L", "Chỉ đi một ô"],
      "Đi chéo"
    ),
    Q(
      "Quân Hậu đi như thế nào?",
      "Bước 1: Hậu đi thẳng như Xe. Bước 2: Hậu đi chéo như Tượng. Bước 3: Vì đi được cả hai cách nên Hậu là quân mạnh nhất.",
      D("move", { mode: "queen", at: "d4" }),
      ["Chỉ đi ngang", "Chỉ đi chéo", "Đi thẳng và đi chéo", "Đi chữ L"],
      "Đi thẳng và đi chéo"
    ),
    Q(
      "Quân Mã đi theo hình gì?",
      "Bước 1: Mã đi hai ô thẳng rồi một ô sang bên. Bước 2: Đường đó giống chữ L.",
      D("move", { mode: "knight", at: "d4" }),
      ["Hình tròn", "Chữ L", "Hàng thẳng", "Hình vuông"],
      "Chữ L"
    ),
    Q(
      "Quân nào nhảy qua quân khác được?",
      "Bước 1: Mã là quân duy nhất nhảy qua quân khác. Bước 2: Xe, Tượng, Hậu và Vua không nhảy qua quân đứng chắn.",
      D("jump", { at: "d4", blockers: ["d5", "e5", "c4", "e4"] }),
      ["Xe", "Tượng", "Mã", "Tốt"],
      "Mã"
    ),
    Q(
      "Mỗi nước, Vua đi được mấy ô?",
      "Bước 1: Vua đi một ô mỗi nước. Bước 2: Vua đi được mọi hướng, nhưng chỉ một ô.",
      D("move", { mode: "king", at: "e4" }),
      ["1 ô", "2 ô", "3 ô", "Cả hàng"],
      "1 ô"
    ),
    Q(
      "Quân Tốt đi và ăn quân như thế nào?",
      "Bước 1: Tốt đi thẳng về phía trước. Bước 2: Tốt ăn quân ở ô chéo phía trước. Bước 3: Tốt không đi lùi. Lúc còn ở hàng xuất phát, Tốt được đi một hoặc hai ô thẳng.",
      D("move", { mode: "pawn", at: "e4", units: [
        { piece: "pawn", color: "b", at: "d5" },
        { piece: "pawn", color: "b", at: "f5" }
      ] }),
      ["Đi thẳng, ăn chéo", "Đi chéo, ăn thẳng", "Đi chữ L", "Đi ngang"],
      "Đi thẳng, ăn chéo"
    ),
    Q(
      "Dãy điểm nào đúng?",
      "Bước 1: Tốt được 1 điểm. Bước 2: Mã được 3 điểm, Tượng cũng được 3 điểm. Bước 3: Xe được 5 điểm. Bước 4: Hậu được 9 điểm. Vua không tính điểm, vì mình phải bảo vệ Vua.",
      D("lineup"),
      ["Tốt 1, Mã 3, Xe 5, Hậu 9", "Tốt 5, Mã 1, Xe 3, Hậu 8", "Tốt 1, Mã 5, Xe 9, Hậu 3", "Tốt 3, Mã 9, Xe 1, Hậu 5"],
      "Tốt 1, Mã 3, Xe 5, Hậu 9"
    ),
    Q(
      "Quân Xe trắng có thể ăn quân nào?",
      "Bước 1: Xe đi thẳng ngang hoặc dọc. Bước 2: Tượng đen đứng trên hàng dọc phía trước Xe, đường không bị chặn. Bước 3: Xe ăn được Tượng đen. Tốt đen và Mã đen không nằm trên đường thẳng của Xe.",
      D("capture", { attacker: "rook", at: "d4", units: [
        { piece: "bishop", color: "b", at: "d8" },
        { piece: "pawn", color: "b", at: "e5" },
        { piece: "knight", color: "b", at: "f6" }
      ] }),
      ["Tượng đen", "Tốt đen", "Mã đen", "Không ăn được"],
      "Tượng đen"
    ),
    Q(
      "Quân Mã trắng có thể ăn quân nào?",
      "Bước 1: Mã đi theo chữ L. Bước 2: Tốt đen nằm đúng ô chữ L của Mã. Bước 3: Xe đen đứng thẳng phía trước, không phải chữ L. Tượng đen cũng không nằm ở ô chữ L. Mã ăn được Tốt đen.",
      D("capture", { attacker: "knight", at: "d4", units: [
        { piece: "pawn", color: "b", at: "c6" },
        { piece: "rook", color: "b", at: "d6" },
        { piece: "bishop", color: "b", at: "e5" }
      ] }),
      ["Tốt đen", "Xe đen", "Tượng đen", "Không ăn được"],
      "Tốt đen"
    )
  ];

  var life = [
    Q(
      "Đèn đỏ thì mình làm gì?",
      "Bước 1: Đèn đỏ nghĩa là dừng. Bước 2: Mình đứng lại, chưa đi tiếp.",
      D("light", { lamp: "red" }),
      ["Dừng lại", "Chạy nhanh", "Đi tiếp", "Nhảy lên"],
      "Dừng lại"
    ),
    Q(
      "Đèn xanh thì mình được làm gì?",
      "Bước 1: Đèn xanh nghĩa là được đi. Bước 2: Mình vẫn nhìn quanh rồi mới đi.",
      D("light", { lamp: "green" }),
      ["Dừng mãi", "Đi", "Ngồi xuống", "Quay lại"],
      "Đi"
    ),
    Q(
      "Sang đường ở chỗ nào cho an toàn?",
      "Bước 1: Tìm vạch kẻ trắng. Bước 2: Nhìn bên trái, nhìn bên phải. Bước 3: Khi đường an toàn thì đi qua.",
      D("crosswalk"),
      ["Vạch kẻ trắng", "Giữa đường", "Chỗ khuất", "Đằng sau xe"],
      "Vạch kẻ trắng"
    ),
    Q(
      "Ngồi trên xe máy, mình đội gì?",
      "Bước 1: Xe máy chạy nhanh. Bước 2: Mình đội mũ bảo hiểm để bảo vệ đầu.",
      D("helmet"),
      ["Mũ bảo hiểm", "Mũ len", "Kính râm", "Không đội gì"],
      "Mũ bảo hiểm"
    ),
    Q(
      "Số 113 là số của ai?",
      "Bước 1: Số một một ba là số Công an. Bước 2: Khi cần chú công an giúp, mình gọi số này.",
      D("badge", { kind: "police" }),
      ["Công an", "Cứu hỏa", "Cấp cứu", "Giáo viên"],
      "Công an",
      "Số một một ba là số của ai?"
    ),
    Q(
      "Có cháy, mình gọi số nào?",
      "Bước 1: Có cháy thì gọi cứu hỏa. Bước 2: Số cứu hỏa là một một bốn. Bước 3: Lính cứu hỏa sẽ đến dập lửa.",
      D("badge", { kind: "fire" }),
      ["113", "114", "115", "110"],
      "114"
    ),
    Q(
      "Bạn bị thương, cần xe cấp cứu, mình gọi số nào?",
      "Bước 1: Người bị thương cần được cấp cứu. Bước 2: Số cấp cứu là một một năm. Bước 3: Bác sĩ sẽ giúp.",
      D("badge", { kind: "medic" }),
      ["113", "114", "115", "116"],
      "115"
    ),
    Q(
      "Giáo viên dạy học. Phi công lái máy bay. Nông dân trồng lúa. Ai chữa bệnh?",
      "Bước 1: Bác sĩ chữa bệnh cho mọi người. Bước 2: Giáo viên dạy học, phi công lái máy bay, nông dân trồng lúa. Bước 3: Lính cứu hỏa dập lửa.",
      D("helper"),
      ["Bác sĩ", "Phi công", "Nông dân", "Giáo viên"],
      "Bác sĩ"
    ),
    Q(
      "Trước khi ăn mình nên rửa tay. Rác thừa thì bỏ vào đâu?",
      "Bước 1: Rửa tay sạch trước khi ăn. Bước 2: Rác bỏ vào thùng, đúng nơi quy định. Bước 3: Ra khỏi phòng thì tắt đèn. Không dùng nước thì khóa vòi, để tiết kiệm điện và nước.",
      D("wash"),
      ["Thùng rác", "Dưới gầm giường", "Ra giữa đường", "Trong bát cơm"],
      "Thùng rác"
    ),
    Q(
      "Khi làm sai mình nói xin lỗi. Khi được giúp, mình nói gì?",
      "Bước 1: Khi được giúp, mình nói cảm ơn. Bước 2: Khi làm phiền hoặc làm sai, mình nói xin lỗi.",
      D("thanks"),
      ["Cảm ơn", "Im lặng", "Chạy đi", "Không nói"],
      "Cảm ơn"
    )
  ];

  var world = [
    Q(
      "Thủ đô của Việt Nam là thành phố nào?",
      "Bước 1: Thủ đô của Việt Nam là Hà Nội. Bước 2: Hà Nội ở phía Bắc.",
      D("capital"),
      ["Hà Nội", "Thành phố Hồ Chí Minh", "Đà Nẵng", "Huế"],
      "Hà Nội"
    ),
    Q(
      "Thành phố rất lớn ở phía Nam tên là gì?",
      "Bước 1: Thành phố Hồ Chí Minh ở phía Nam. Bước 2: Đó là thành phố rất lớn. Bước 3: Thủ đô vẫn là Hà Nội.",
      D("city"),
      ["Hà Nội", "Thành phố Hồ Chí Minh", "Huế", "Hội An"],
      "Thành phố Hồ Chí Minh"
    ),
    Q(
      "Tết Nguyên Đán, bánh vuông gói lá dong tên là gì?",
      "Bước 1: Tết Nguyên Đán có bánh chưng. Bước 2: Miền Bắc thường chưng hoa đào màu hồng. Bước 3: Miền Nam thường chưng hoa mai màu vàng.",
      D("tet"),
      ["Bánh chưng", "Bánh mì", "Bánh kem", "Bánh bao"],
      "Bánh chưng"
    ),
    Q(
      "Tết Trung Thu, đèn hình ngôi sao tên là gì?",
      "Bước 1: Tết Trung Thu, các bạn rước đèn ông sao. Bước 2: Trên cung trăng có chị Hằng.",
      D("lantern"),
      ["Đèn ông sao", "Đèn pin", "Đèn đường", "Đèn dầu"],
      "Đèn ông sao"
    ),
    Q(
      "Quốc kỳ Việt Nam trông như thế nào?",
      "Bước 1: Cờ Việt Nam có nền màu đỏ. Bước 2: Ở giữa là ngôi sao vàng 5 cánh.",
      D("flag"),
      ["Nền đỏ, sao vàng 5 cánh", "Nền vàng, sao đỏ", "Nền xanh, sao trắng", "Nền đỏ, sao trắng"],
      "Nền đỏ, sao vàng 5 cánh"
    ),
    Q(
      "Một năm có mấy mùa?",
      "Bước 1: Một năm có 4 mùa. Bước 2: Đó là Xuân, Hạ, Thu và Đông.",
      D("seasons"),
      ["2", "3", "4", "5"],
      "4"
    ),
    Q(
      "Mặt Trời mọc ở hướng nào?",
      "Bước 1: Mặt Trời mọc ở hướng Đông. Bước 2: Mặt Trời lặn ở hướng Tây.",
      D("sunrise"),
      ["Hướng Đông", "Hướng Tây", "Hướng Bắc", "Hướng Nam"],
      "Hướng Đông"
    ),
    Q(
      "Mình đang sống trên hành tinh nào?",
      "Bước 1: Hành tinh của mình là Trái Đất. Bước 2: Mặt Trăng đi quanh Trái Đất. Bước 3: Mặt Trời là ngôi sao soi sáng ban ngày.",
      D("earth"),
      ["Trái Đất", "Mặt Trăng", "Mặt Trời", "Sao Hỏa"],
      "Trái Đất"
    ),
    Q(
      "Một năm có bao nhiêu tháng?",
      "Bước 1: Một năm có 12 tháng. Bước 2: Một tuần có 7 ngày, từ thứ Hai đến Chủ nhật.",
      D("months"),
      ["7", "10", "12", "24"],
      "12"
    ),
    Q(
      "Nước rất lạnh thì đông thành gì?",
      "Bước 1: Khi trời rất lạnh, nước đông lại. Bước 2: Nước đông thành đá.",
      D("ice"),
      ["Đá", "Cát", "Gỗ", "Khói"],
      "Đá"
    )
  ];

  function lesson(partial, questions) {
    HV.catalog.push({
      id: partial.id,
      child: "mon",
      subject: "khampha",
      category: partial.category,
      track: "khampha",
      pay: partial.pay,
      title: partial.title,
      subtitle: partial.subtitle,
      icon: partial.icon,
      questions: questions
    });
  }

  lesson({
    id: "mon-chess-board",
    category: "chess",
    title: "Cờ vua cơ bản",
    subtitle: "10 câu · Cơ bản đến trung bình",
    icon: "♟️"
  }, board);
  lesson({
    id: "mon-chess-moves",
    category: "chess",
    pay: 2,
    title: "Cờ vua: cách đi",
    subtitle: "10 câu · Nâng cao ×2 sao",
    icon: "♞"
  }, moves);
  lesson({
    id: "mon-life-safe",
    category: "world",
    title: "Đời sống và an toàn",
    subtitle: "10 câu · Cơ bản đến trung bình",
    icon: "🚦"
  }, life);
  lesson({
    id: "mon-world-look",
    category: "world",
    pay: 2,
    title: "Việt Nam và thế giới",
    subtitle: "10 câu · Nâng cao ×2 sao",
    icon: "🌏"
  }, world);

  function C(emoji, sub, bg, accent) {
    return D("card", { emoji: emoji, sub: sub || "", bg: bg || "#e0f2fe", accent: accent || "#38bdf8" });
  }

  function QG(prompt, explain, scene, options, answer, speak) {
    return {
      kind: "choice",
      prompt: prompt,
      speak: speak || prompt,
      explain: explain,
      scene: scene,
      columns: 1,
      choices: options.map(function (opt) {
        return { text: opt.text, emoji: opt.emoji || "", correct: opt.text === answer };
      })
    };
  }

  /* ===== MON: 64 NEW SOCIAL & NATURE QUESTIONS (4 banks x 16) ===== */

  var monNatureBio = [
    Q(
      "Con vật nào sống dưới nước và thở bằng mang?",
      "Cá sống dưới nước và thở bằng mang.",
      C("🐟", "Động vật dưới nước", "#e0f2fe", "#0284c7"),
      ["Con cá", "Con mèo", "Con gà", "Con thỏ"],
      "Con cá"
    ),
    Q(
      "Gấu Bắc Cực sống ở nơi nào?",
      "Gấu Bắc Cực có bộ lông dày để sống ở vùng băng tuyết lạnh giá.",
      C("🐻‍❄️", "Môi trường sống", "#ecfeff", "#06b6d4"),
      ["Vùng băng tuyết", "Sa mạc nóng", "Rừng rậm nhiệt đới", "Đáy đại dương"],
      "Vùng băng tuyết"
    ),
    Q(
      "Lạc đà có cái bướu trên lưng và sống nhiều ở đâu?",
      "Lạc đà thích nghi tốt với sa mạc khô nóng.",
      C("🐪", "Động vật sa mạc", "#fef3c7", "#d97706"),
      ["Sa mạc", "Bắc Cực", "Dưới biển sâu", "Trên đỉnh núi tuyết"],
      "Sa mạc"
    ),
    Q(
      "Con vật nào biết bay và đẻ trứng trong tổ trên cây?",
      "Chim có cánh để bay và thường làm tổ đẻ trứng.",
      C("🐦", "Loài chim", "#dcfce7", "#16a34a"),
      ["Con chim", "Con chó", "Con voi", "Con rùa biển"],
      "Con chim"
    ),
    Q(
      "Sâu bướm lớn lên sẽ biến thành con gì?",
      "Sâu bướm hóa thành kén rồi nở ra thành con bướm xinh đẹp.",
      C("🦋", "Vòng đời", "#fdf2f8", "#ec4899"),
      ["Con bướm", "Con kiến", "Con cá", "Con ếch"],
      "Con bướm"
    ),
    Q(
      "Nòng nọc sống dưới nước lớn lên thành con gì?",
      "Nòng nọc mọc chân rồi lớn lên thành con ếch.",
      C("🐸", "Vòng đời", "#dcfce7", "#22c55e"),
      ["Con ếch", "Con cá vàng", "Con cua", "Con vịt"],
      "Con ếch"
    ),
    Q(
      "Con ong đi hút mật hoa để làm ra gì?",
      "Ong chăm chỉ hút mật hoa và làm ra mật ong ngọt.",
      C("🐝", "Côn trùng có ích", "#fef9c3", "#eab308"),
      ["Mật ong", "Sữa tươi", "Nước biển", "Cát trắng"],
      "Mật ong"
    ),
    Q(
      "Con vật nào trên cạn có chiếc cổ dài nhất?",
      "Hươu cao cổ có chiếc cổ rất dài để ăn lá trên cao.",
      C("🦒", "Động vật hoang dã", "#ffedd5", "#f97316"),
      ["Hươu cao cổ", "Con thỏ", "Con mèo", "Con rùa"],
      "Hươu cao cổ"
    ),
    Q(
      "Bộ phận nào của cây hút nước từ dưới đất lên?",
      "Rễ cây bám vào đất để giữ cây đứng vững và hút nước.",
      C("🌱", "Các bộ phận của cây", "#dcfce7", "#15803d"),
      ["Rễ cây", "Cánh hoa", "Quả chín", "Hạt giống"],
      "Rễ cây"
    ),
    Q(
      "Cây xanh cần gì để lớn lên khỏe mạnh?",
      "Cây xanh cần nước, ánh nắng mặt trời, đất và không khí để phát triển.",
      C("☀️", "Sự sống của cây", "#fefce8", "#ca8a04"),
      ["Nước và ánh nắng", "Chỉ cần kẹo ngọt", "Chỉ cần bóng tối", "Nước đá lạnh"],
      "Nước và ánh nắng"
    ),
    Q(
      "Lá cây thường có màu gì giúp cây đón ánh nắng?",
      "Lá cây thường có màu xanh lục nhờ chất diệp lục.",
      C("🍃", "Lá cây", "#dcfce7", "#16a34a"),
      ["Màu xanh lá", "Màu đen", "Màu xám", "Màu tím than"],
      "Màu xanh lá"
    ),
    Q(
      "Quả cam, quả táo mọc ra từ bộ phận nào của cây?",
      "Hoa được thụ phấn rồi phát triển thành quả.",
      C("🍎", "Cây ăn quả", "#fee2e2", "#ef4444"),
      ["Từ bông hoa", "Từ viên đá", "Từ rễ đất", "Từ hạt cát"],
      "Từ bông hoa"
    ),
    Q(
      "Gấu trúc thích ăn loại cây nào nhất?",
      "Thức ăn yêu thích của gấu trúc là lá và măng tre.",
      C("🐼", "Thức ăn của động vật", "#f0fdf4", "#22c55e"),
      ["Cây tre", "Xương rồng", "Rong biển", "Cỏ khô sa mạc"],
      "Cây tre"
    ),
    Q(
      "Loài cây nào có gai và sống giỏi ở sa mạc khô hạn?",
      "Cây xương rồng tích trữ nước trong thân nên sống tốt ở sa mạc.",
      C("🌵", "Thực vật đặc biệt", "#dcfce7", "#16a34a"),
      ["Cây xương rồng", "Cây hoa sen", "Cây bèo tây", "Cây rong biển"],
      "Cây xương rồng"
    ),
    Q(
      "Hoa sen thường mọc ở đâu?",
      "Hoa sen mọc dưới ao, hồ và tỏa hương thơm dịu.",
      C("🪷", "Thực vật nước", "#fdf2f8", "#db2777"),
      ["Dưới ao hồ", "Trên sa mạc", "Trên mái nhà", "Trên đỉnh núi băng"],
      "Dưới ao hồ"
    ),
    Q(
      "Động vật nào ăn cỏ và cho chúng ta sữa tươi?",
      "Bò sữa ăn cỏ và cung cấp sữa tươi bổ dưỡng.",
      C("🐄", "Động vật nuôi", "#f8fafc", "#64748b"),
      ["Bò sữa", "Sư tử", "Cá mập", "Đại bàng"],
      "Bò sữa"
    )
  ];

  var monNatureEarth = [
    Q(
      "Khi trời có mưa và có nắng chiếu qua, trên trời thường xuất hiện gì?",
      "Ánh nắng chiếu qua giọt mưa tạo thành cầu vồng bảy sắc.",
      C("🌈", "Hiện tượng thời tiết", "#e0f2fe", "#38bdf8"),
      ["Cầu vồng", "Tuyết rơi", "Sao băng", "Sương muối"],
      "Cầu vồng"
    ),
    Q(
      "Mùa nào ở miền Bắc Việt Nam thời tiết lạnh nhất?",
      "Mùa đông thời tiết lạnh nhất, mình cần mặc áo ấm.",
      C("❄️", "Bốn mùa", "#e0f2fe", "#0284c7"),
      ["Mùa đông", "Mùa hè", "Mùa xuân", "Mùa thu"],
      "Mùa đông"
    ),
    Q(
      "Mùa nào cây cối đâm chồi nảy lộc và có Tết Nguyên Đán?",
      "Mùa xuân ấm áp, hoa nở rộ và là mùa đón Tết Nguyên Đán.",
      C("🌸", "Bốn mùa", "#fdf2f8", "#ec4899"),
      ["Mùa xuân", "Mùa đông", "Mùa hè", "Mùa thu"],
      "Mùa xuân"
    ),
    Q(
      "Nước mưa rơi từ đâu xuống?",
      "Hơi nước bay lên tạo thành mây, khi nặng hạt sẽ rơi xuống thành mưa.",
      C("🌧️", "Vòng tuần hoàn nước", "#dbeafe", "#2563eb"),
      ["Từ những đám mây", "Từ lòng đất", "Từ mặt trăng", "Từ ngọn cây"],
      "Từ những đám mây"
    ),
    Q(
      "Bộ phận nào trên cơ thể giúp chúng ta nhìn thấy mọi vật?",
      "Đôi mắt giúp chúng ta quan sát màu sắc và hình dáng xung quanh.",
      C("👀", "Cơ thể người", "#fef3c7", "#f59e0b"),
      ["Đôi mắt", "Đôi tai", "Đôi bàn chân", "Cái mũi"],
      "Đôi mắt"
    ),
    Q(
      "Bộ phận nào trong ngực đập thình thịch để bơm máu đi khắp cơ thể?",
      "Trái tim đập liên tục để bơm máu nuôi cơ thể.",
      C("❤️", "Cơ thể người", "#fee2e2", "#ef4444"),
      ["Trái tim", "Dạ dày", "Bàn tay", "Đôi tai"],
      "Trái tim"
    ),
    Q(
      "Bộ phận nào giúp chúng ta hít thở không khí?",
      "Hai lá phổi giúp chúng ta hít không khí vào và thở ra.",
      C("🫁", "Cơ thể người", "#fce7f3", "#ec4899"),
      ["Phổi", "Xương chân", "Tóc", "Móng tay"],
      "Phổi"
    ),
    Q(
      "Chúng ta nên đánh răng ít nhất mấy lần mỗi ngày để răng sạch khỏe?",
      "Nên đánh răng ít nhất 2 lần mỗi ngày: buổi sáng và buổi tối trước khi ngủ.",
      C("🪥", "Giữ gìn sức khỏe", "#ecfeff", "#06b6d4"),
      ["2 lần mỗi ngày", "1 lần mỗi tuần", "1 lần mỗi tháng", "Không cần đánh"],
      "2 lần mỗi ngày"
    ),
    Q(
      "Ngôi sao nào ở gần Trái Đất nhất, tỏa ánh sáng và hơi ấm ban ngày?",
      "Mặt Trời là ngôi sao chiếu sáng và sưởi ấm cho Trái Đất.",
      C("☀️", "Hệ Mặt Trời", "#fef9c3", "#eab308"),
      ["Mặt Trời", "Mặt Trăng", "Sao Hỏa", "Sao Thổ"],
      "Mặt Trời"
    ),
    Q(
      "Vào ban đêm, vệ tinh tự nhiên nào quay quanh Trái Đất và phát sáng dịu nhẹ?",
      "Mặt Trăng quay quanh Trái Đất và phản chiếu ánh sáng Mặt Trời.",
      C("🌙", "Vũ trụ", "#ede9fe", "#7c3aed"),
      ["Mặt Trăng", "Mặt Trời", "Đám mây", "Cầu vồng"],
      "Mặt Trăng"
    ),
    Q(
      "Hành tinh nào nổi tiếng có các vành đai lớn tuyệt đẹp bao quanh?",
      "Sao Thổ có hệ thống vành đai sáng rộng rất dễ nhận ra.",
      C("🪐", "Các hành tinh", "#fef3c7", "#d97706"),
      ["Sao Thổ", "Trái Đất", "Sao Thủy", "Mặt Trăng"],
      "Sao Thổ"
    ),
    Q(
      "Hành tinh nào được gọi là Hành tinh Đỏ?",
      "Sao Hỏa có bề mặt nhiều bụi sắt màu đỏ cam nên gọi là Hành tinh Đỏ.",
      C("🔴", "Các hành tinh", "#fee2e2", "#dc2626"),
      ["Sao Hỏa", "Trái Đất", "Sao Hải Vương", "Sao Mộc"],
      "Sao Hỏa"
    ),
    Q(
      "Khi đun nước thật sôi, nước sẽ bốc lên thành gì?",
      "Nước sôi ở nhiệt độ cao sẽ bay hơi thành hơi nước.",
      C("♨️", "Khoa học vui", "#f1f5f9", "#64748b"),
      ["Hơi nước", "Viên đá", "Cát mịn", "Lá cây"],
      "Hơi nước"
    ),
    Q(
      "Nam châm hút mạnh vật làm bằng chất liệu nào?",
      "Nam châm hút các vật làm bằng sắt hoặc thép.",
      C("🧲", "Khoa học vui", "#fee2e2", "#ef4444"),
      ["Sắt", "Giấy", "Gỗ", "Nhựa mềm"],
      "Sắt"
    ),
    Q(
      "Để bảo vệ Trái Đất xanh sạch, chúng ta nên làm gì?",
      "Trồng thêm cây xanh, bỏ rác đúng chỗ và tiết kiệm điện nước giúp bảo vệ Trái Đất.",
      C("🌍", "Bảo vệ môi trường", "#dcfce7", "#16a34a"),
      ["Trồng cây và bỏ rác đúng nơi", "Vứt rác xuống sông", "Bẻ cành cây", "Mở vòi nước chảy mãi"],
      "Trồng cây và bỏ rác đúng nơi"
    ),
    Q(
      "Chai nhựa và giấy cũ có thể đem đi làm gì để giảm rác thải?",
      "Phân loại chai nhựa và giấy để tái chế giúp giảm rác thải cho môi trường.",
      C("♻️", "Tái chế", "#dcfce7", "#15803d"),
      ["Phân loại để tái chế", "Ném ra công viên", "Vứt xuống biển", "Đốt trong phòng"],
      "Phân loại để tái chế"
    )
  ];

  var monSocietyVn = [
    Q(
      "Việt Nam có hình dáng giống chữ cái nào trên bản đồ?",
      "Bản đồ đất nước Việt Nam có dáng cong cong giống chữ S.",
      C("🗺️", "Địa lý Việt Nam", "#fef2f2", "#dc2626"),
      ["Chữ S", "Chữ O", "Chữ T", "Chữ H"],
      "Chữ S"
    ),
    Q(
      "Hồ Hoàn Kiếm gắn với truyền thuyết Rùa Vàng nằm ở thành phố nào?",
      "Hồ Hoàn Kiếm là biểu tượng nổi tiếng ở trung tâm thủ đô Hà Nội.",
      C("🐢", "Danh thắng Việt Nam", "#dcfce7", "#16a34a"),
      ["Hà Nội", "Cần Thơ", "Nha Trang", "Phú Quốc"],
      "Hà Nội"
    ),
    Q(
      "Vịnh Hạ Long nổi tiếng với hàng nghìn đảo đá nằm ở tỉnh nào?",
      "Vịnh Hạ Long là di sản thiên nhiên thế giới ở tỉnh Quảng Ninh.",
      C("⛵", "Di sản Việt Nam", "#e0f2fe", "#0284c7"),
      ["Quảng Ninh", "Đồng Nai", "Bình Dương", "Đắk Lắk"],
      "Quảng Ninh"
    ),
    Q(
      "Trang phục truyền thống thướt tha của người Việt Nam là gì?",
      "Áo dài là trang phục truyền thống duyên dáng của Việt Nam.",
      C("👘", "Văn hóa Việt Nam", "#fdf2f8", "#db2777"),
      ["Áo dài", "Áo mưa", "Áo khoác phi hành gia", "Áo bơi"],
      "Áo dài"
    ),
    Q(
      "Chiếc nón hình chóp làm từ lá cọ rất quen thuộc ở Việt Nam gọi là gì?",
      "Nón lá giúp che nắng che mưa và là nét đẹp văn hóa Việt Nam.",
      C("👒", "Văn hóa Việt Nam", "#fefce8", "#ca8a04"),
      ["Nón lá", "Mũ bảo hiểm", "Mũ len", "Mũ bơi"],
      "Nón lá"
    ),
    Q(
      "Món ăn nổi tiếng của Việt Nam có bánh phở, nước dùng thơm và thịt bò gọi là gì?",
      "Phở là món ăn truyền thống nổi tiếng của Việt Nam khắp thế giới.",
      C("🍜", "Ẩm thực Việt Nam", "#ffedd5", "#ea580c"),
      ["Phở", "Pizza", "Hamburger", "Sushi"],
      "Phở"
    ),
    Q(
      "Miền Nam Việt Nam thường chưng hoa gì màu vàng vào dịp Tết?",
      "Dịp Tết, miền Bắc thường chưng hoa đào hồng, còn miền Nam chưng hoa mai vàng.",
      C("🌼", "Tết Việt Nam", "#fef9c3", "#eab308"),
      ["Hoa mai vàng", "Hoa tuyết", "Hoa xương rồng", "Hoa súng tím"],
      "Hoa mai vàng"
    ),
    Q(
      "Ai là người dập tắt đám cháy và cứu người khi có hỏa hoạn?",
      "Chú lính cứu hỏa rất dũng cảm, luôn dập lửa và cứu người.",
      C("🚒", "Nghề nghiệp", "#fee2e2", "#dc2626"),
      ["Lính cứu hỏa", "Đầu bếp", "Họa sĩ", "Nhạc sĩ"],
      "Lính cứu hỏa"
    ),
    Q(
      "Ai là người lái máy bay đưa hành khách bay trên bầu trời?",
      "Phi công là người điều khiển máy bay an toàn.",
      C("✈️", "Nghề nghiệp", "#e0f2fe", "#0284c7"),
      ["Phi công", "Nông dân", "Thợ làm bánh", "Thủ thư"],
      "Phi công"
    ),
    Q(
      "Ai là người thiết kế bản vẽ những ngôi nhà và tòa tháp đẹp?",
      "Kiến trúc sư vẽ thiết kế nhà cửa, trường học và công trình đẹp.",
      C("🏗️", "Nghề nghiệp", "#fef3c7", "#d97706"),
      ["Kiến trúc sư", "Bác sĩ nha khoa", "Ngư dân", "Ca sĩ"],
      "Kiến trúc sư"
    ),
    Q(
      "Ai là người nấu những món ăn ngon trong nhà hàng?",
      "Đầu bếp chế biến các món ăn thơm ngon và sạch sẽ.",
      C("👨‍🍳", "Nghề nghiệp", "#ffedd5", "#f97316"),
      ["Đầu bếp", "Phi công", "Thợ lặn", "Cảnh sát giao thông"],
      "Đầu bếp"
    ),
    Q(
      "Ai là người chăm sóc và chữa bệnh cho thú cưng như cún Pom?",
      "Bác sĩ thú y khám và chữa bệnh cho chó, mèo và các con vật.",
      C("🐶", "Nghề nghiệp", "#fef3c7", "#f59e0b"),
      ["Bác sĩ thú y", "Tài xế xe buýt", "Họa sĩ", "Thợ mộc"],
      "Bác sĩ thú y"
    ),
    Q(
      "Ngồi trong ô tô, mình cần làm gì để giữ an toàn?",
      "Ngồi trong ô tô luôn thắt dây an toàn và không thò tay ra ngoài cửa sổ.",
      C("🚗", "An toàn giao thông", "#dbeafe", "#2563eb"),
      ["Thắt dây an toàn", "Thò đầu ra cửa sổ", "Đứng nhảy trên ghế", "Mở cửa khi xe chạy"],
      "Thắt dây an toàn"
    ),
    Q(
      "Đèn giao thông có màu vàng báo hiệu điều gì?",
      "Đèn vàng báo hiệu đi chậm lại và chuẩn bị dừng trước vạch.",
      C("🚦", "An toàn giao thông", "#fef9c3", "#eab308"),
      ["Đi chậm lại, chuẩn bị dừng", "Chạy thật nhanh", "Quay đầu ngay", "Tắt đèn xe"],
      "Đi chậm lại, chuẩn bị dừng"
    ),
    Q(
      "Khi đi bộ trên phố có vỉa hè, mình nên đi ở đâu?",
      "Người đi bộ luôn đi trên vỉa hè để tránh xe cộ dưới lòng đường.",
      C("🚶", "An toàn giao thông", "#dcfce7", "#16a34a"),
      ["Đi trên vỉa hè", "Đi giữa lòng đường", "Chạy quanh ô tô", "Ngồi trên vạch kẻ"],
      "Đi trên vỉa hè"
    ),
    Q(
      "Khi bị lạc ở trung tâm thương mại, mình nên nhờ ai giúp?",
      "Khi bị lạc, đứng yên hoặc nhờ chú bảo vệ, nhân viên mặc đồng phục giúp gọi bố mẹ.",
      C("🛡️", "Kỹ năng an toàn", "#ede9fe", "#7c3aed"),
      ["Chú bảo vệ mặc đồng phục", "Đi theo người lạ ra ngoài", "Chạy trốn vào góc tối", "Không nói với ai"],
      "Chú bảo vệ mặc đồng phục"
    )
  ];

  var monSocietyWorld = [
    Q(
      "Quốc kỳ Nhật Bản có hình tròn màu đỏ trên nền màu gì?",
      "Quốc kỳ Nhật Bản có hình tròn đỏ tượng trưng Mặt Trời trên nền trắng.",
      C("🇯🇵", "Cờ các nước", "#fef2f2", "#dc2626"),
      ["Nền trắng", "Nền xanh lá", "Nền đen", "Nền tím"],
      "Nền trắng"
    ),
    Q(
      "Đất nước nào nổi tiếng với chuột túi Kangaroo và gấu túi Koala?",
      "Nước Úc là quê hương của chuột túi Kangaroo và gấu túi Koala.",
      C("🦘", "Thế giới quanh ta", "#ffedd5", "#ea580c"),
      ["Nước Úc", "Nước Pháp", "Nước Ý", "Nước Ai Cập"],
      "Nước Úc"
    ),
    Q(
      "Tháp Eiffel nổi tiếng thế giới nằm ở thủ đô Paris của nước nào?",
      "Tháp Eiffel là biểu tượng nổi tiếng của thủ đô Paris, nước Pháp.",
      C("🗼", "Kỳ quan thế giới", "#e0f2fe", "#0284c7"),
      ["Nước Pháp", "Nước Nhật", "Nước Thái Lan", "Nước Nga"],
      "Nước Pháp"
    ),
    Q(
      "Những kim tự tháp cổ đại khổng lồ nằm ở đất nước nào?",
      "Kim tự tháp nổi tiếng nằm ở đất nước Ai Cập.",
      C("🏜️", "Kỳ quan thế giới", "#fef3c7", "#d97706"),
      ["Ai Cập", "Hàn Quốc", "Singapore", "Việt Nam"],
      "Ai Cập"
    ),
    Q(
      "Món pizza và mì Ý nổi tiếng có nguồn gốc từ đất nước nào?",
      "Pizza và mì sợi Pasta là những món ăn nổi tiếng của nước Ý.",
      C("🍕", "Ẩm thực thế giới", "#fee2e2", "#ef4444"),
      ["Nước Ý", "Nước Anh", "Nước Úc", "Nước Na Uy"],
      "Nước Ý"
    ),
    Q(
      "Đất nước nào nổi tiếng với món sushi và hoa anh đào nở mùa xuân?",
      "Nhật Bản nổi tiếng với hoa anh đào, núi Phú Sĩ và món sushi.",
      C("🍣", "Văn hóa thế giới", "#fdf2f8", "#ec4899"),
      ["Nhật Bản", "Ai Cập", "Brazil", "Canada"],
      "Nhật Bản"
    ),
    Q(
      "Châu lục nào là nơi có đất nước Việt Nam của chúng ta?",
      "Việt Nam nằm ở khu vực Đông Nam Á, thuộc châu Á.",
      C("🌏", "Các châu lục", "#dcfce7", "#16a34a"),
      ["Châu Á", "Châu Âu", "Châu Phi", "Châu Nam Cực"],
      "Châu Á"
    ),
    Q(
      "Châu lục nào quanh năm phủ băng tuyết và có nhiều chim cánh cụt?",
      "Châu Nam Cực rất lạnh, phủ đầy băng tuyết và có chim cánh cụt sinh sống.",
      C("🐧", "Các châu lục", "#ecfeff", "#06b6d4"),
      ["Châu Nam Cực", "Châu Phi", "Châu Á", "Châu Âu"],
      "Châu Nam Cực"
    ),
    Q(
      "Khi thấy bạn bị ngã, mình nên làm gì?",
      "Hỏi thăm, đỡ bạn dậy hoặc gọi cô giáo, người lớn giúp đỡ là người bạn tốt bụng.",
      C("🤝", "Ứng xử đẹp", "#fdf2f8", "#ec4899"),
      ["Đỡ bạn dậy và hỏi thăm", "Cười chọc bạn", "Chạy bỏ đi", "Đẩy bạn thêm"],
      "Đỡ bạn dậy và hỏi thăm"
    ),
    Q(
      "Khi có nhiều người cùng chờ mua vé hoặc lấy đồ, mình nên làm gì?",
      "Xếp hàng ngay ngắn và chờ đến lượt là phép lịch sự đẹp.",
      C("🧍", "Phép lịch sự", "#e0f2fe", "#0284c7"),
      ["Xếp hàng chờ đến lượt", "Chen lên đầu hàng", "Xô đẩy người trước", "La hét thật to"],
      "Xếp hàng chờ đến lượt"
    ),
    Q(
      "Khi đang cảm thấy tức giận, cách nào giúp mình bình tĩnh lại?",
      "Hít thở sâu và đếm chậm giúp mình bình tĩnh và nói chuyện nhẹ nhàng hơn.",
      C("😌", "Cảm xúc của em", "#ede9fe", "#7c3aed"),
      ["Hít thở sâu để bình tĩnh", "Ném đồ chơi", "Quát mắng mọi người", "Đánh bạn"],
      "Hít thở sâu để bình tĩnh"
    ),
    Q(
      "Khi muốn mượn bút màu của bạn, mình nên làm gì trước?",
      "Luôn hỏi phép lịch sự trước khi mượn đồ của người khác và trả lại cẩn thận.",
      C("🖍️", "Ứng xử đẹp", "#fef9c3", "#eab308"),
      ["Hỏi mượn bạn thật lịch sự", "Tự lấy không nói", "Giấu luôn vào cặp", "Giật từ tay bạn"],
      "Hỏi mượn bạn thật lịch sự"
    ),
    Q(
      "Trong thư viện hoặc rạp chiếu phim, chúng ta nên giữ giọng nói thế nào?",
      "Giữ yên lặng hoặc nói thật nhỏ để không làm phiền mọi người xung quanh.",
      C("📚", "Nơi công cộng", "#dbeafe", "#2563eb"),
      ["Nói nhỏ, giữ trật tự", "Hét thật to", "Chạy nhảy ầm ĩ", "Bật nhạc loa lớn"],
      "Nói nhỏ, giữ trật tự"
    ),
    Q(
      "Khi hắt hơi hoặc ho, mình nên che miệng bằng gì để tránh lây vi khuẩn?",
      "Che miệng bằng khuỷu tay áo hoặc khăn giấy rồi rửa tay sạch.",
      C("🤧", "Giữ vệ sinh", "#dcfce7", "#16a34a"),
      ["Khuỷu tay hoặc khăn giấy", "Không cần che", "Quay thẳng vào mặt bạn", "Lau vào ghế"],
      "Khuỷu tay hoặc khăn giấy"
    ),
    Q(
      "Gặp ông bà, thầy cô hoặc người lớn, mình nên làm gì?",
      "Khoanh tay lễ phép chào hỏi thể hiện sự tôn trọng với người lớn.",
      C("🙏", "Lễ phép", "#ffedd5", "#ea580c"),
      ["Lễ phép chào hỏi", "Quay mặt đi chỗ khác", "Chạy vụt qua", "Lè lưỡi trêu"],
      "Lễ phép chào hỏi"
    ),
    Q(
      "Ra khỏi phòng không còn ai ở trong, mình nhớ làm gì để tiết kiệm điện?",
      "Tắt đèn và quạt khi ra khỏi phòng giúp tiết kiệm điện và bảo vệ môi trường.",
      C("💡", "Tiết kiệm năng lượng", "#fefce8", "#ca8a04"),
      ["Tắt đèn và quạt", "Bật thêm tất cả đèn", "Mở cửa tủ lạnh", "Để tivi chạy cả ngày"],
      "Tắt đèn và quạt"
    )
  ];

  /* ===== GIN: 32 PICTURE-BASED SOCIAL & NATURE QUESTIONS (2 banks x 16, NO ARITHMETIC) ===== */

  var ginNature = [
    QG(
      "Con nào kêu gâu gâu?",
      "Cún Pom kêu gâu gâu đó!",
      C("🐶", "Tiếng kêu con vật", "#fef3c7", "#f59e0b"),
      [{ text: "Con chó", emoji: "🐶" }, { text: "Con mèo", emoji: "🐱" }, { text: "Con vịt", emoji: "🦆" }],
      "Con chó"
    ),
    QG(
      "Con nào kêu meo meo?",
      "Mèo con kêu meo meo rất dễ thương!",
      C("🐱", "Tiếng kêu con vật", "#fff1f2", "#fb7185"),
      [{ text: "Con mèo", emoji: "🐱" }, { text: "Con bò", emoji: "🐄" }, { text: "Con gà", emoji: "🐓" }],
      "Con mèo"
    ),
    QG(
      "Con nào kêu cạp cạp và biết bơi?",
      "Vịt kêu cạp cạp và bơi dưới ao!",
      C("🦆", "Tiếng kêu con vật", "#e0f2fe", "#0284c7"),
      [{ text: "Con vịt", emoji: "🦆" }, { text: "Con chó", emoji: "🐶" }, { text: "Con voi", emoji: "🐘" }],
      "Con vịt"
    ),
    QG(
      "Con nào kêu ụm bò và ăn cỏ?",
      "Con bò kêu ụm bò và thích ăn cỏ xanh!",
      C("🐄", "Tiếng kêu con vật", "#dcfce7", "#16a34a"),
      [{ text: "Con bò", emoji: "🐄" }, { text: "Con cá", emoji: "🐟" }, { text: "Con chim", emoji: "🐦" }],
      "Con bò"
    ),
    QG(
      "Con nào gáy ò ó o mỗi buổi sáng?",
      "Gà trống gáy ò ó o gọi mọi người thức dậy!",
      C("🐓", "Buổi sáng", "#fef9c3", "#eab308"),
      [{ text: "Gà trống", emoji: "🐓" }, { text: "Con mèo", emoji: "🐱" }, { text: "Con thỏ", emoji: "🐰" }],
      "Gà trống"
    ),
    QG(
      "Con cá sống ở đâu?",
      "Con cá bơi lội dưới nước!",
      C("🐟", "Nhà của con vật", "#e0f2fe", "#0284c7"),
      [{ text: "Dưới nước", emoji: "🌊" }, { text: "Trên đám mây", emoji: "☁️" }, { text: "Trong tủ quần áo", emoji: "👕" }],
      "Dưới nước"
    ),
    QG(
      "Con chim làm tổ ở đâu?",
      "Chim làm tổ trên cành cây cao!",
      C("🐦", "Nhà của con vật", "#dcfce7", "#22c55e"),
      [{ text: "Trên cây", emoji: "🌳" }, { text: "Dưới đáy biển", emoji: "🌊" }, { text: "Trong bát cơm", emoji: "🍚" }],
      "Trên cây"
    ),
    QG(
      "Con thỏ thích ăn củ gì?",
      "Thỏ con rất thích gặm củ cà rốt!",
      C("🐰", "Thức ăn con vật", "#ffedd5", "#f97316"),
      [{ text: "Cà rốt", emoji: "🥕" }, { text: "Viên đá", emoji: "🪨" }, { text: "Chiếc giày", emoji: "👟" }],
      "Cà rốt"
    ),
    QG(
      "Con khỉ thích ăn quả gì?",
      "Khỉ con rất thích ăn quả chuối vàng!",
      C("🐒", "Thức ăn con vật", "#fef9c3", "#eab308"),
      [{ text: "Quả chuối", emoji: "🍌" }, { text: "Cái mũ", emoji: "🧢" }, { text: "Quyển sách", emoji: "📘" }],
      "Quả chuối"
    ),
    QG(
      "Bộ phận nào giúp Gin nhìn thấy đồ chơi?",
      "Đôi mắt giúp Gin nhìn thấy mọi thứ!",
      C("👀", "Cơ thể bé", "#fef3c7", "#f59e0b"),
      [{ text: "Đôi mắt", emoji: "👀" }, { text: "Đôi tai", emoji: "👂" }, { text: "Bàn chân", emoji: "🦶" }],
      "Đôi mắt"
    ),
    QG(
      "Bộ phận nào giúp Gin nghe nhạc?",
      "Đôi tai giúp Gin lắng nghe âm thanh!",
      C("👂", "Cơ thể bé", "#fce7f3", "#ec4899"),
      [{ text: "Đôi tai", emoji: "👂" }, { text: "Cái mũi", emoji: "👃" }, { text: "Đầu gối", emoji: "🦵" }],
      "Đôi tai"
    ),
    QG(
      "Bộ phận nào giúp Gin ngửi mùi hoa thơm?",
      "Cái mũi giúp Gin ngửi mùi thơm!",
      C("👃", "Cơ thể bé", "#fdf2f8", "#db2777"),
      [{ text: "Cái mũi", emoji: "👃" }, { text: "Đôi mắt", emoji: "👀" }, { text: "Bàn chân", emoji: "🦶" }],
      "Cái mũi"
    ),
    QG(
      "Trời mưa rồi, ra ngoài mình cần mang gì?",
      "Trời mưa mình che ô hoặc mặc áo mưa để không bị ướt!",
      C("🌧️", "Thời tiết", "#dbeafe", "#2563eb"),
      [{ text: "Cái ô", emoji: "☂️" }, { text: "Kính bơi", emoji: "🥽" }, { text: "Quả bóng", emoji: "⚽" }],
      "Cái ô"
    ),
    QG(
      "Ông mặt trời chiếu sáng vào lúc nào?",
      "Ông mặt trời chiếu sáng rực rỡ vào ban ngày!",
      C("☀️", "Ngày và đêm", "#fef9c3", "#eab308"),
      [{ text: "Ban ngày", emoji: "☀️" }, { text: "Ban đêm", emoji: "🌙" }, { text: "Lúc tắt đèn", emoji: "💤" }],
      "Ban ngày"
    ),
    QG(
      "Mặt trăng và ngôi sao xuất hiện khi nào?",
      "Ban đêm có mặt trăng và nhiều ngôi sao lấp lánh!",
      C("🌙", "Ngày và đêm", "#ede9fe", "#7c3aed"),
      [{ text: "Ban đêm", emoji: "🌙" }, { text: "Buổi trưa", emoji: "☀️" }, { text: "Lúc trời nắng", emoji: "🌤️" }],
      "Ban đêm"
    ),
    QG(
      "Trời lạnh thì Gin mặc gì cho ấm?",
      "Trời lạnh mình mặc áo ấm nhé!",
      C("🧥", "Thời tiết", "#e0f2fe", "#0284c7"),
      [{ text: "Áo khoác ấm", emoji: "🧥" }, { text: "Đồ bơi", emoji: "🩳" }, { text: "Dép lê", emoji: "🩴" }],
      "Áo khoác ấm"
    )
  ];

  var ginLife = [
    QG(
      "Xe nào màu đỏ chạy đi dập lửa?",
      "Xe cứu hỏa màu đỏ đi dập đám cháy!",
      C("🚒", "Xe cộ", "#fee2e2", "#ef4444"),
      [{ text: "Xe cứu hỏa", emoji: "🚒" }, { text: "Xe đạp", emoji: "🚲" }, { text: "Thuyền buồm", emoji: "⛵" }],
      "Xe cứu hỏa"
    ),
    QG(
      "Phương tiện nào bay cao trên bầu trời?",
      "Máy bay bay vút trên bầu trời xanh!",
      C("✈️", "Xe cộ", "#e0f2fe", "#0284c7"),
      [{ text: "Máy bay", emoji: "✈️" }, { text: "Xe buýt", emoji: "🚌" }, { text: "Tàu thủy", emoji: "🚢" }],
      "Máy bay"
    ),
    QG(
      "Phương tiện nào chạy trên mặt nước?",
      "Tàu thuyền chạy trên sông và biển!",
      C("⛵", "Xe cộ", "#cffafe", "#06b6d4"),
      [{ text: "Tàu thuyền", emoji: "⛵" }, { text: "Ô tô", emoji: "🚗" }, { text: "Xe máy", emoji: "🛵" }],
      "Tàu thuyền"
    ),
    QG(
      "Xe nào có còi hú đưa người ốm đến bệnh viện?",
      "Xe cấp cứu đưa người bị ốm đi gặp bác sĩ!",
      C("🚑", "Xe cộ", "#fef2f2", "#dc2626"),
      [{ text: "Xe cấp cứu", emoji: "🚑" }, { text: "Xe kem", emoji: "🍦" }, { text: "Xe đạp", emoji: "🚲" }],
      "Xe cấp cứu"
    ),
    QG(
      "Phương tiện nào chạy dài trên đường ray?",
      "Tàu hỏa chạy xình xịch trên đường ray!",
      C("🚂", "Xe cộ", "#dcfce7", "#16a34a"),
      [{ text: "Tàu hỏa", emoji: "🚂" }, { text: "Máy bay", emoji: "✈️" }, { text: "Ca nô", emoji: "🚤" }],
      "Tàu hỏa"
    ),
    QG(
      "Xe nào của chú công an đi bắt kẻ xấu?",
      "Xe cảnh sát giúp chú công an giữ an toàn!",
      C("🚓", "Xe cộ", "#dbeafe", "#2563eb"),
      [{ text: "Xe cảnh sát", emoji: "🚓" }, { text: "Xe xúc cát", emoji: "🚜" }, { text: "Xe đạp", emoji: "🚲" }],
      "Xe cảnh sát"
    ),
    QG(
      "Ai khám bệnh giúp Gin mau khỏe?",
      "Bác sĩ khám bệnh giúp mọi người mau khỏe!",
      C("🩺", "Nghề nghiệp", "#e0f2fe", "#0284c7"),
      [{ text: "Bác sĩ", emoji: "👩‍⚕️" }, { text: "Chú hề", emoji: "🤡" }, { text: "Phi hành gia", emoji: "🧑‍🚀" }],
      "Bác sĩ"
    ),
    QG(
      "Ai dạy Gin hát và học ở trường?",
      "Cô giáo dạy bé học và chơi vui ở trường!",
      C("🏫", "Nghề nghiệp", "#fef3c7", "#f59e0b"),
      [{ text: "Cô giáo", emoji: "👩‍🏫" }, { text: "Lính cứu hỏa", emoji: "🧑‍🚒" }, { text: "Thợ lặn", emoji: "🤿" }],
      "Cô giáo"
    ),
    QG(
      "Ai nấu những món ăn thật ngon?",
      "Đầu bếp nấu rất nhiều món ngon!",
      C("👨‍🍳", "Nghề nghiệp", "#ffedd5", "#f97316"),
      [{ text: "Đầu bếp", emoji: "👨‍🍳" }, { text: "Phi công", emoji: "🧑‍✈️" }, { text: "Cảnh sát", emoji: "👮" }],
      "Đầu bếp"
    ),
    QG(
      "Ai dập tắt đám cháy bằng vòi nước lớn?",
      "Chú lính cứu hỏa rất dũng cảm dập lửa!",
      C("🧑‍🚒", "Nghề nghiệp", "#fee2e2", "#ef4444"),
      [{ text: "Lính cứu hỏa", emoji: "🧑‍🚒" }, { text: "Bác sĩ", emoji: "👩‍⚕️" }, { text: "Ca sĩ", emoji: "🎤" }],
      "Lính cứu hỏa"
    ),
    QG(
      "Đèn đỏ sáng thì xe phải làm gì?",
      "Đèn đỏ thì dừng lại để giữ an toàn!",
      C("🔴", "An toàn", "#fee2e2", "#dc2626"),
      [{ text: "Dừng lại", emoji: "🛑" }, { text: "Chạy thật nhanh", emoji: "💨" }, { text: "Nhắm mắt", emoji: "🙈" }],
      "Dừng lại"
    ),
    QG(
      "Đèn xanh sáng thì xe được làm gì?",
      "Đèn xanh thì xe được đi tiếp!",
      C("🟢", "An toàn", "#dcfce7", "#16a34a"),
      [{ text: "Được đi", emoji: "✅" }, { text: "Ngủ quên", emoji: "😴" }, { text: "Quay lại", emoji: "↩️" }],
      "Được đi"
    ),
    QG(
      "Đi xe máy với bố mẹ, Gin đội gì trên đầu?",
      "Đội mũ bảo hiểm giúp bảo vệ đầu thật an toàn!",
      C("⛑️", "An toàn", "#dbeafe", "#2563eb"),
      [{ text: "Mũ bảo hiểm", emoji: "⛑️" }, { text: "Cái gối", emoji: "🛏️" }, { text: "Chiếc tất", emoji: "🧦" }],
      "Mũ bảo hiểm"
    ),
    QG(
      "Trước khi ăn cơm, Gin nhớ làm gì?",
      "Rửa tay bằng xà phòng sạch sẽ trước khi ăn nhé!",
      C("🧼", "Giữ sạch", "#ecfeff", "#06b6d4"),
      [{ text: "Rửa tay sạch", emoji: "🧼" }, { text: "Nghịch bùn", emoji: "🥾" }, { text: "Đi ngủ", emoji: "😴" }],
      "Rửa tay sạch"
    ),
    QG(
      "Ăn kẹo xong, vỏ kẹo bỏ vào đâu?",
      "Vỏ kẹo bỏ gọn vào thùng rác nhé!",
      C("🗑️", "Giữ sạch", "#dcfce7", "#15803d"),
      [{ text: "Thùng rác", emoji: "🗑️" }, { text: "Trên giường", emoji: "🛏️" }, { text: "Giữa sân", emoji: "🏞️" }],
      "Thùng rác"
    ),
    QG(
      "Ổ điện có nguy hiểm không, Gin có nên sờ vào không?",
      "Ổ điện rất nguy hiểm, tuyệt đối không sờ tay vào nhé!",
      C("⚡", "An toàn ở nhà", "#fef3c7", "#d97706"),
      [{ text: "Không sờ vào", emoji: "🙅" }, { text: "Chọc ngón tay vào", emoji: "👆" }, { text: "Đổ nước vào", emoji: "💧" }],
      "Không sờ vào"
    )
  ];

  var BANKS = {
    "mon-nature-bio": monNatureBio,
    "mon-nature-earth": monNatureEarth,
    "mon-society-vn": monSocietyVn,
    "mon-society-world": monSocietyWorld,
    "gin-khampha-nature": ginNature,
    "gin-khampha-life": ginLife
  };

  HV.khamphaBanks = BANKS;

  HV.generators = HV.generators || {};
  HV.generators.khamphaBank = function (cfg) {
    var bank = BANKS[cfg && cfg.bank] || [];
    var count = (cfg && cfg.count) || 10;
    var U = HV.util;
    var pool = U && U.shuffle ? U.shuffle(bank.slice()) : bank.slice();
    return pool.slice(0, Math.min(count, pool.length));
  };

  function bankLesson(partial) {
    HV.catalog.push({
      id: partial.id,
      child: partial.child,
      subject: "khampha",
      category: partial.category,
      track: "khampha",
      pay: partial.pay,
      title: partial.title,
      subtitle: partial.subtitle,
      icon: partial.icon,
      generator: "khamphaBank",
      config: { bank: partial.id, count: 10 }
    });
  }

  bankLesson({
    id: "mon-nature-bio",
    child: "mon",
    category: "world",
    title: "Động vật & Thực vật",
    subtitle: "10 câu ngẫu nhiên · 16 câu tự nhiên",
    icon: "🦋"
  });
  bankLesson({
    id: "mon-nature-earth",
    child: "mon",
    category: "world",
    pay: 2,
    title: "Thời tiết, Cơ thể & Vũ trụ",
    subtitle: "10 câu ngẫu nhiên · Nâng cao ×2 sao",
    icon: "🪐"
  });
  bankLesson({
    id: "mon-society-vn",
    child: "mon",
    category: "world",
    title: "Việt Nam & Nghề nghiệp",
    subtitle: "10 câu ngẫu nhiên · Địa lý, nghề, giao thông",
    icon: "🇻🇳"
  });
  bankLesson({
    id: "mon-society-world",
    child: "mon",
    category: "world",
    pay: 2,
    title: "Thế giới & Ứng xử",
    subtitle: "10 câu ngẫu nhiên · Nâng cao ×2 sao",
    icon: "🌍"
  });
  bankLesson({
    id: "gin-khampha-nature",
    child: "gin",
    category: "world",
    title: "Con vật & Thiên nhiên",
    subtitle: "10 câu tranh · Tiếng kêu, cơ thể, thời tiết",
    icon: "🐶"
  });
  bankLesson({
    id: "gin-khampha-life",
    child: "gin",
    category: "world",
    title: "Xe cộ, Nghề & An toàn",
    subtitle: "10 câu tranh · Xe cộ, nghề nghiệp, an toàn",
    icon: "🚒"
  });
})(globalThis.HV = globalThis.HV || {});
