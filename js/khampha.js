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
})(globalThis.HV = globalThis.HV || {});
