(function (HV) {
  "use strict";

  function Q(prompt, explain, en, scene, options, answer, columns) {
    return {
      kind: "choice",
      prompt: prompt,
      speak: prompt,
      explain: explain,
      en: en,
      scene: scene,
      columns: columns || 2,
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

  function eq(text) {
    return { layout: "equation", text: text };
  }

  var RED = "#ef4444";
  var BLUE = "#2563eb";
  var GREEN = "#16a34a";
  var BLACK = "#111827";
  var BROWN = "#92400e";
  var PINK = "#db2777";

  var logicVl = [
    Q(
      "Đĩa thấp hơn là đĩa nặng hơn. Cốc nước nặng hơn khoai tây. Khoai tây nặng hơn bánh mì. Món nào nhẹ nhất?",
      "Bước 1: Cốc nước nặng hơn khoai tây. Bước 2: Khoai tây nặng hơn bánh mì. Bước 3: Bánh mì nhẹ hơn cả khoai và cốc, nên bánh mì nhẹ nhất.",
      "Lightest",
      D("balance", { scales: [
        { low: "left", left: ["cup"], right: ["fries"] },
        { low: "left", left: ["fries"], right: ["burger"] }
      ] }),
      ["Cốc nước", "Khoai tây", "Bánh mì", "Nặng bằng nhau"],
      "Bánh mì",
      1
    ),
    Q(
      "Đĩa thấp hơn là đĩa nặng hơn. Quả táo nặng hơn quả chuối. Quả chuối nặng hơn quả cam. Món nào nặng nhất?",
      "Bước 1: Táo nặng hơn chuối. Bước 2: Chuối nặng hơn cam. Bước 3: Táo nặng hơn cả hai món kia, nên táo nặng nhất.",
      "Heaviest",
      D("balance", { scales: [
        { low: "left", left: ["apple"], right: ["banana"] },
        { low: "left", left: ["banana"], right: ["orange"] }
      ] }),
      ["Quả táo", "Quả chuối", "Quả cam", "Nhẹ bằng nhau"],
      "Quả táo",
      1
    ),
    Q(
      "Hôm qua là thứ tư. Hỏi 5 ngày nữa, tính từ hôm nay, là thứ mấy?",
      "Bước 1: Hôm qua là thứ tư, nên hôm nay là thứ năm. Bước 2: Đếm thêm 5 ngày từ thứ năm: thứ sáu, thứ bảy, chủ nhật, thứ hai, thứ ba. Vậy là thứ ba.",
      "Calendar",
      D("week", { steps: [
        { label: "Hôm qua", day: "Thứ tư" },
        { label: "Hôm nay", day: "Thứ năm" },
        { label: "5 ngày nữa", day: "?" }
      ] }),
      ["Thứ hai", "Thứ ba", "Thứ sáu", "Thứ bảy"],
      "Thứ ba"
    ),
    Q(
      "Hôm nay là thứ hai. Hỏi 3 ngày nữa là thứ mấy?",
      "Bước 1: Bắt đầu từ thứ hai. Bước 2: Đếm 3 ngày: thứ ba, thứ tư, thứ năm. Vậy là thứ năm.",
      "Calendar",
      D("week", { steps: [
        { label: "Hôm nay", day: "Thứ hai" },
        { label: "3 ngày nữa", day: "?" }
      ] }),
      ["Thứ tư", "Thứ năm", "Thứ sáu", "Chủ nhật"],
      "Thứ năm"
    ),
    Q(
      "Hiện nay Kevil 13 tuổi. Alex ít hơn Kevil 4 tuổi. Hỏi hiện tại Alex bao nhiêu tuổi?",
      "Bước 1: Alex ít hơn nên lấy tuổi của Kevil trừ đi. Bước 2: 13 − 4 = 9. Alex 9 tuổi.",
      "Age",
      eq("13 − 4 = ?"),
      ["17", "10", "9", "8"],
      "9"
    ),
    Q(
      "Hiện nay Gin 3 tuổi. Mon nhiều hơn Gin 3 tuổi. Hỏi hiện tại Mon bao nhiêu tuổi?",
      "Bước 1: Mon nhiều hơn nên cộng thêm. Bước 2: 3 + 3 = 6. Mon 6 tuổi.",
      "Age",
      eq("3 + 3 = ?"),
      ["3", "5", "6", "9"],
      "6"
    ),
    Q(
      "Alex đứng sau 6 bạn và thấy có 7 bạn đứng sau mình. Hỏi có bao nhiêu học sinh xếp hàng?",
      "Bước 1: 6 bạn đứng trước Alex. Bước 2: 7 bạn đứng sau Alex. Bước 3: Cộng thêm chính Alex. 6 + 7 + 1 = 14 học sinh.",
      "Queue",
      D("queue", { before: 6, after: 7, name: "Alex" }),
      ["13", "12", "15", "14"],
      "14"
    ),
    Q(
      "Mon đứng thứ 4 trong hàng. Sau Mon còn 5 bạn. Hỏi có bao nhiêu học sinh xếp hàng?",
      "Bước 1: Thứ 4 nghĩa là trước Mon có 3 bạn. Bước 2: Sau Mon có 5 bạn. Bước 3: 3 + 1 + 5 = 9 học sinh.",
      "Queue",
      D("queue", { before: 3, after: 5, name: "Mon" }),
      ["8", "9", "10", "5"],
      "9"
    ),
    Q(
      "Nhóm 1 có 1 con ong, nhóm 2 có 3, nhóm 3 có 6, nhóm 4 có 10. Hỏi nhóm 5 có bao nhiêu con ong?",
      "Bước 1: Nhìn phần thêm: thêm 2, thêm 3, thêm 4. Bước 2: Nhóm 5 thêm 5 con. Bước 3: 10 + 5 = 15 con ong.",
      "Pattern",
      D("bees", { counts: [1, 3, 6, 10], sizes: [1, 2, 3, 4], fill: "some" }),
      ["13", "14", "15", "16"],
      "15"
    ),
    Q(
      "Dãy số: 4, 7, 10, 13. Số tiếp theo là số nào?",
      "Bước 1: Mỗi số lớn hơn số trước 3. Bước 2: 4 + 3 = 7, 7 + 3 = 10, 10 + 3 = 13. Bước 3: 13 + 3 = 16.",
      "Pattern",
      D("seq", { terms: ["4", "7", "10", "13", "?"] }),
      ["14", "15", "16", "17"],
      "16"
    )
  ];

  var arithVl = [
    Q(
      "Tính giá trị của 3 + 9 + 7 + 5 + 1. Ghép cặp thành 10 cho nhanh.",
      "Bước 1: 3 + 7 = 10. Bước 2: 9 + 1 = 10. Bước 3: Còn 5. Bước 4: 10 + 10 + 5 = 25.",
      "Smart sum",
      D("sum", { terms: [3, 9, 7, 5, 1] }),
      ["24", "21", "25", "27"],
      "25"
    ),
    Q(
      "Tính 2 + 8 + 4 + 6 + 5. Ghép cặp thành 10 cho nhanh.",
      "Bước 1: 2 + 8 = 10. Bước 2: 4 + 6 = 10. Bước 3: Còn 5. Bước 4: 10 + 10 + 5 = 25.",
      "Smart sum",
      D("sum", { terms: [2, 8, 4, 6, 5] }),
      ["23", "25", "26", "30"],
      "25"
    ),
    Q(
      "Tính 9 + 1 + 8 + 2 + 7.",
      "Bước 1: 9 + 1 = 10. Bước 2: 8 + 2 = 10. Bước 3: Còn 7. Bước 4: 10 + 10 + 7 = 27.",
      "Smart sum",
      D("sum", { terms: [9, 1, 8, 2, 7] }),
      ["25", "26", "27", "28"],
      "27"
    ),
    Q(
      "Hai quả táo giống nhau cộng lại bằng 12. Một quả táo cộng 4 bằng mấy?",
      "Bước 1: Hai quả táo bằng 12 nên một quả táo bằng 12 chia 2, là 6. Bước 2: 6 + 4 = 10.",
      "Picture equation",
      D("symbols", { rows: [
        { icon: "apple", count: 2, result: 12 },
        { icon: "apple", count: 1, plus: 4 }
      ] }),
      ["8", "10", "12", "16"],
      "10"
    ),
    Q(
      "Ba ngôi sao giống nhau cộng lại bằng 15. Hai ngôi sao cộng lại bằng mấy?",
      "Bước 1: Một ngôi sao bằng 15 chia 3, là 5. Bước 2: Hai ngôi sao là 5 + 5 = 10.",
      "Picture equation",
      D("symbols", { rows: [
        { icon: "star", count: 3, result: 15 },
        { icon: "star", count: 2 }
      ] }),
      ["5", "8", "10", "15"],
      "10"
    ),
    Q(
      "Điền số còn thiếu: 6 + ? = 13.",
      "Bước 1: Tìm số cộng với 6 được 13. Bước 2: 13 − 6 = 7. Số còn thiếu là 7.",
      "Missing number",
      eq("6 + ? = 13"),
      ["5", "6", "7", "8"],
      "7"
    ),
    Q(
      "Điền số còn thiếu: ? − 4 = 9.",
      "Bước 1: Số bị trừ, trừ 4 còn 9. Bước 2: Lấy 9 + 4 = 13. Số còn thiếu là 13.",
      "Missing number",
      eq("? − 4 = 9"),
      ["11", "12", "13", "14"],
      "13"
    ),
    Q(
      "Mẹ Vy có 8 cái kẹo. Mẹ Vy cho Gin 3 cái kẹo. Vậy Mẹ Vy còn bao nhiêu cái kẹo?",
      "Bước 1: Mẹ Vy cho bớt đi nên làm phép trừ. Bước 2: 8 − 3 = 5. Còn 5 cái kẹo.",
      "Story",
      D("items", { icon: "candy", n: 8 }),
      ["4", "5", "6", "11"],
      "5"
    ),
    Q(
      "Mon có 6 quả táo. Bố Hà cho Mon thêm 5 quả táo. Vậy Mon có bao nhiêu quả táo?",
      "Bước 1: Được cho thêm nên cộng. Bước 2: 6 + 5 = 11. Mon có 11 quả táo.",
      "Story",
      D("items", { groups: [{ icon: "apple", n: 6 }, { icon: "apple", n: 5 }] }),
      ["9", "10", "11", "12"],
      "11"
    ),
    Q(
      "Pom có 4 chiếc bánh. Mon có 3 chiếc bánh. Hai bạn ăn mất 2 chiếc bánh. Vậy còn bao nhiêu chiếc bánh?",
      "Bước 1: Gộp bánh lại, 4 + 3 = 7. Bước 2: Ăn mất 2 chiếc, 7 − 2 = 5. Còn 5 chiếc bánh.",
      "Story",
      D("items", { groups: [{ icon: "cake", n: 4 }, { icon: "cake", n: 3 }] }),
      ["3", "5", "7", "9"],
      "5"
    )
  ];

  var numberVl = [
    Q(
      "Số 8 là số chẵn hay số lẻ? Nhìn các chấm xếp thành cặp.",
      "Bước 1: Số chẵn xếp hết thành từng cặp, không dư. Bước 2: 8 chấm thành 4 cặp, không dư chấm nào. Vậy 8 là số chẵn.",
      "Odd and even",
      D("parity", { n: 8 }),
      ["Chẵn", "Lẻ", "Cả hai", "Chưa biết"],
      "Chẵn"
    ),
    Q(
      "Số 15 là số chẵn hay số lẻ?",
      "Bước 1: 14 là số chẵn vì xếp hết cặp. Bước 2: 15 hơn 14 đúng 1, nên dư 1. Vậy 15 là số lẻ.",
      "Odd and even",
      D("parity", { n: 15 }),
      ["Chẵn", "Lẻ", "Cả hai", "Chưa biết"],
      "Lẻ"
    ),
    Q(
      "Số chẵn liền sau của số 7 là số nào?",
      "Bước 1: 7 là số lẻ. Bước 2: Số đứng ngay sau 7 là 8. Bước 3: 8 xếp hết cặp, nên 8 là số chẵn liền sau.",
      "Odd and even",
      D("parity", { n: 7 }),
      ["6", "8", "9", "10"],
      "8"
    ),
    Q(
      "Từ hai chữ số 2 và 7, mỗi chữ số dùng một lần. Số có 2 chữ số lớn nhất là số nào?",
      "Bước 1: Hai cách ghép là 27 và 72. Bước 2: So sánh hàng chục. 7 chục lớn hơn 2 chục. Bước 3: Số lớn nhất là 72.",
      "Largest",
      D("digits", { cards: [2, 7], note: "Ghép số lớn nhất" }),
      ["27", "72", "22", "77"],
      "72"
    ),
    Q(
      "Từ hai chữ số 4 và 9, mỗi chữ số dùng một lần. Số có 2 chữ số bé nhất là số nào?",
      "Bước 1: Hai cách ghép là 49 và 94. Bước 2: Hàng chục bé hơn thì số bé hơn. 4 chục bé hơn 9 chục. Bước 3: Số bé nhất là 49.",
      "Smallest",
      D("digits", { cards: [4, 9], note: "Ghép số bé nhất" }),
      ["49", "94", "44", "99"],
      "49"
    ),
    Q(
      "Từ 1 đến 10 có bao nhiêu số lẻ? Các số lẻ là 1, 3, 5, 7, 9.",
      "Bước 1: Số lẻ là số dư 1 khi xếp cặp. Bước 2: Đếm 1, 3, 5, 7, 9. Bước 3: Có 5 số lẻ.",
      "Odd and even",
      D("seq", { terms: ["1", "3", "5", "7", "9"] }),
      ["4", "5", "6", "10"],
      "5"
    ),
    Q(
      "Đếm cách 5 từ 1 đến 20: 5, 10, 15, 20. Có bao nhiêu số?",
      "Bước 1: Nhặt các số cách 5. Bước 2: 5, rồi 10, rồi 15, rồi 20. Bước 3: Đếm được 4 số.",
      "Counting",
      D("seq", { terms: ["5", "10", "15", "20"] }),
      ["3", "4", "5", "20"],
      "4"
    ),
    Q(
      "Mẹ Vy có 12 cái kẹo, chia đều cho 3 bạn. Mỗi bạn được mấy cái kẹo?",
      "Bước 1: Chia đều nghĩa là mỗi bạn được bằng nhau. Bước 2: 12 chia 3. Bước 3: 3 + 3 + 3 + 3 = 12, nên mỗi bạn 4 cái.",
      "Share",
      D("items", { icon: "candy", n: 12 }),
      ["3", "4", "5", "6"],
      "4"
    ),
    Q(
      "Có 10 quả táo, xếp thành các nhóm, mỗi nhóm 2 quả. Hỏi có mấy nhóm?",
      "Bước 1: Cứ 2 quả là một nhóm. Bước 2: Đếm cặp: 2, 4, 6, 8, 10 là 5 cặp. Có 5 nhóm.",
      "Share",
      D("items", { icon: "apple", n: 10 }),
      ["4", "5", "8", "10"],
      "5"
    ),
    Q(
      "Số nào là số chẵn? 11, 14, 17, 19.",
      "Bước 1: Số chẵn tận cùng bằng 0, 2, 4, 6 hoặc 8. Bước 2: 11, 17, 19 đều lẻ. Bước 3: 14 tận cùng bằng 4, nên 14 là số chẵn.",
      "Odd and even",
      D("seq", { terms: ["11", "14", "17", "19"] }),
      ["11", "14", "17", "19"],
      "14"
    )
  ];

  var geoVl = [
    Q(
      "Hình tam giác lớn được kẻ một nét từ đỉnh xuống giữa đáy. Có bao nhiêu hình tam giác?",
      "Bước 1: Có 2 hình tam giác nhỏ, bên trái và bên phải. Bước 2: Cả hình lớn cũng là 1 hình tam giác. Bước 3: 2 + 1 = 3 hình tam giác.",
      "Triangles",
      D("triangles", { kind: "half" }),
      ["2", "3", "4", "5"],
      "3"
    ),
    Q(
      "Nối 3 điểm giữa của một hình tam giác. Có bao nhiêu hình tam giác?",
      "Bước 1: Có 4 hình tam giác nhỏ, 3 hình ở góc và 1 hình ở giữa. Bước 2: Cả hình lớn là 1 hình tam giác nữa. Bước 3: 4 + 1 = 5.",
      "Triangles",
      D("triangles", { kind: "mid" }),
      ["3", "4", "5", "6"],
      "5"
    ),
    Q(
      "Lưới 2 hàng và 2 cột các ô vuông. Có bao nhiêu hình vuông?",
      "Bước 1: Có 4 hình vuông nhỏ. Bước 2: 4 ô nhỏ ghép lại thành 1 hình vuông to. Bước 3: 4 + 1 = 5 hình vuông.",
      "Squares",
      D("grid", { cols: 2, rows: 2 }),
      ["4", "5", "6", "8"],
      "5"
    ),
    Q(
      "Hai hình vuông dính cạnh nhau. Hình vuông cũng là hình chữ nhật. Có bao nhiêu hình chữ nhật?",
      "Bước 1: Mỗi hình vuông nhỏ là 1 hình chữ nhật, có 2 hình. Bước 2: Ghép 2 hình vuông được 1 hình chữ nhật to. Bước 3: 2 + 1 = 3.",
      "Rectangles",
      D("grid", { cols: 2, rows: 1 }),
      ["2", "3", "4", "5"],
      "3"
    ),
    Q(
      "Ba cột khối lập phương cao 1, 2 và 1. Có tất cả bao nhiêu khối?",
      "Bước 1: Cột một có 1 khối, cột hai có 2 khối, cột ba có 1 khối. Bước 2: 1 + 2 + 1 = 4 khối.",
      "Cubes",
      D("cubes", { front: [1, 2, 1] }),
      ["3", "4", "5", "6"],
      "4"
    ),
    Q(
      "Ba cột khối lập phương cao 1, 2 và 3. Có tất cả bao nhiêu khối?",
      "Bước 1: Cộng từng cột. Bước 2: 1 + 2 + 3 = 6 khối.",
      "Cubes",
      D("cubes", { front: [1, 2, 3] }),
      ["5", "6", "7", "9"],
      "6"
    ),
    Q(
      "Ngôi nhà có mái tam giác và thân hình chữ nhật, đường đứt giữa nhà. Hai bên có giống nhau không?",
      "Bước 1: Gấp theo đường giữa. Bước 2: Mái và thân hai bên trùng nhau. Vậy hình đối xứng.",
      "Symmetry",
      D("mirror", { kind: "house" }),
      ["Đối xứng", "Không đối xứng"],
      "Đối xứng",
      1
    ),
    Q(
      "Ngôi nhà có cánh cửa chỉ ở bên trái đường giữa. Hai bên có giống nhau không?",
      "Bước 1: Bên trái có cửa, bên phải không có. Bước 2: Hai bên khác nhau. Vậy không đối xứng.",
      "Symmetry",
      D("mirror", { kind: "door" }),
      ["Đối xứng", "Không đối xứng"],
      "Không đối xứng",
      1
    ),
    Q(
      "Quy luật hình: tròn, vuông, tròn, vuông. Hình tiếp theo là hình gì?",
      "Bước 1: Hình lặp lại từng cặp tròn rồi vuông. Bước 2: Sau hình vuông đến lượt hình tròn.",
      "Pattern",
      D("shapepat", { items: ["circle", "square", "circle", "square", "?"] }),
      ["Hình tròn", "Hình vuông", "Hình tam giác", "Hình chữ nhật"],
      "Hình tròn",
      1
    ),
    Q(
      "Hai hình vuông bằng nhau chồng một phần, chỗ chồng là một hình vuông nhỏ. Có bao nhiêu hình vuông?",
      "Bước 1: Có 2 hình vuông to. Bước 2: Chỗ chồng lên nhau là 1 hình vuông nhỏ nữa. Bước 3: 2 + 1 = 3 hình vuông.",
      "Squares",
      D("overlap"),
      ["2", "3", "4", "5"],
      "3"
    )
  ];

  var comboVl = [
    Q(
      "Mon có 2 cái áo và 2 cái quần. Mỗi áo ghép với mỗi quần. Có mấy bộ?",
      "Bước 1: Mỗi áo có 2 cách chọn quần. Bước 2: 2 áo thì 2 × 2 = 4 bộ.",
      "Combinations",
      D("outfits", { tops: [RED, BLUE], bottoms: [BLACK, BROWN] }),
      ["2", "3", "4", "6"],
      "4"
    ),
    Q(
      "Có 3 cái mũ và 2 cái khăn. Mỗi mũ ghép với mỗi khăn. Có mấy cách?",
      "Bước 1: Mỗi mũ có 2 khăn để chọn. Bước 2: 3 mũ thì 3 × 2 = 6 cách.",
      "Combinations",
      D("outfits", { tops: [RED, BLUE, GREEN], bottoms: [PINK, BROWN] }),
      ["5", "6", "8", "9"],
      "6"
    ),
    Q(
      "Lưới có 2 bước sang phải và 1 bước xuống. Chỉ đi sang phải hoặc xuống. Có mấy đường ngắn nhất?",
      "Bước 1: Đường ngắn nhất có 2 lần sang phải và 1 lần xuống. Bước 2: Chỗ đặt bước xuống có 3 vị trí: đầu, giữa hoặc cuối. Có 3 đường.",
      "Shortest path",
      D("paths", { w: 2, h: 1 }),
      ["2", "3", "4", "6"],
      "3"
    ),
    Q(
      "Từ ô Đi đến ô Đến, chỉ đi sang phải hoặc xuống, lưới một ô. Có mấy đường?",
      "Bước 1: Có thể đi phải rồi xuống. Bước 2: Hoặc đi xuống rồi sang phải. Có 2 đường.",
      "Shortest path",
      D("paths", { w: 1, h: 1 }),
      ["1", "2", "3", "4"],
      "2"
    ),
    Q(
      "Túi có bi đỏ và bi xanh. Lấy ít nhất mấy viên để chắc chắn có 2 viên cùng màu?",
      "Bước 1: Lấy 1 đỏ và 1 xanh thì chưa có 2 viên cùng màu. Bước 2: Viên thứ 3 phải trùng đỏ hoặc xanh. Cần lấy 3 viên.",
      "Pigeonhole",
      D("balls", { colors: [
        { name: "đỏ", n: 3, fill: RED },
        { name: "xanh", n: 3, fill: BLUE }
      ] }),
      ["2", "3", "4", "5"],
      "3"
    ),
    Q(
      "Có nhãn đỏ, nhãn xanh và nhãn vàng. Lấy ít nhất mấy nhãn để chắc chắn có 2 nhãn cùng màu?",
      "Bước 1: Lấy 3 nhãn khác màu thì chưa có cặp cùng màu. Bước 2: Nhãn thứ 4 phải trùng một màu. Cần lấy 4 nhãn.",
      "Pigeonhole",
      D("balls", { colors: [
        { name: "đỏ", n: 2, fill: RED },
        { name: "xanh", n: 2, fill: BLUE },
        { name: "vàng", n: 2, fill: "#eab308" }
      ] }),
      ["3", "4", "5", "6"],
      "4"
    ),
    Q(
      "Mon có 3 cái áo và chỉ có 1 cái quần. Có mấy bộ quần áo?",
      "Bước 1: Quần chỉ có 1 cái. Bước 2: Đổi áo thì được bộ mới. 3 × 1 = 3 bộ.",
      "Combinations",
      D("outfits", { tops: [RED, BLUE, GREEN], bottoms: [BLACK] }),
      ["1", "3", "4", "6"],
      "3"
    ),
    Q(
      "Mon, Gin và Pom đứng thành một hàng. Cả ba đều có thể đổi chỗ. Có mấy cách xếp?",
      "Bước 1: Chỗ đầu có 3 bạn để chọn. Bước 2: Chỗ giữa còn 2 bạn. Chỗ cuối còn 1 bạn. Bước 3: 3 × 2 × 1 = 6 cách.",
      "Order",
      null,
      ["3", "4", "6", "9"],
      "6"
    ),
    Q(
      "Pom có 2 vị kem và 2 loại cốc. Mỗi vị ghép với mỗi cốc. Có mấy cách?",
      "Bước 1: Mỗi vị kem có 2 cốc. Bước 2: 2 × 2 = 4 cách.",
      "Combinations",
      D("outfits", { tops: [PINK, BROWN], bottoms: [BLUE, GREEN] }),
      ["2", "4", "6", "8"],
      "4"
    ),
    Q(
      "Pom luôn đứng đầu hàng. Mon và Gin đứng hai chỗ còn lại. Có mấy cách xếp?",
      "Bước 1: Pom đã cố định ở đầu. Bước 2: Chỗ giữa có thể là Mon hoặc Gin, chỗ cuối là bạn còn lại. Có 2 cách.",
      "Order",
      D("queue", { before: 0, after: 2, name: "Pom" }),
      ["1", "2", "3", "6"],
      "2"
    )
  ];

  var prelim = [
    Q(
      "Đĩa thấp hơn là đĩa nặng hơn. Hộp sữa nặng hơn cốc nước. Cốc nước nặng hơn khoai tây. Món nào nhẹ nhất?",
      "Bước 1: Sữa nặng hơn cốc. Bước 2: Cốc nặng hơn khoai. Bước 3: Khoai nhẹ hơn cả hai, nên khoai tây nhẹ nhất.",
      "Lightest",
      D("balance", { scales: [
        { low: "left", left: ["milk"], right: ["cup"] },
        { low: "left", left: ["cup"], right: ["fries"] }
      ] }),
      ["Hộp sữa", "Cốc nước", "Khoai tây", "Nặng bằng nhau"],
      "Khoai tây",
      1
    ),
    Q(
      "Hôm nay là thứ sáu. Hỏi 4 ngày nữa là thứ mấy?",
      "Bước 1: Bắt đầu từ thứ sáu. Bước 2: Đếm 4 ngày: thứ bảy, chủ nhật, thứ hai, thứ ba. Vậy là thứ ba.",
      "Calendar",
      D("week", { steps: [
        { label: "Hôm nay", day: "Thứ sáu" },
        { label: "4 ngày nữa", day: "?" }
      ] }),
      ["Thứ hai", "Thứ ba", "Thứ năm", "Chủ nhật"],
      "Thứ ba"
    ),
    Q(
      "Tính 1 + 9 + 2 + 8 + 6. Ghép cặp thành 10 cho nhanh.",
      "Bước 1: 1 + 9 = 10. Bước 2: 2 + 8 = 10. Bước 3: Còn 6. Bước 4: 10 + 10 + 6 = 26.",
      "Smart sum",
      D("sum", { terms: [1, 9, 2, 8, 6] }),
      ["24", "25", "26", "28"],
      "26"
    ),
    Q(
      "Mon có 7 cái kẹo. Gin có 2 cái kẹo. Vậy tổng cộng có bao nhiêu cái kẹo?",
      "Bước 1: Gộp hai bạn lại nên cộng. Bước 2: 7 + 2 = 9. Có 9 cái kẹo.",
      "Story",
      D("items", { groups: [{ icon: "candy", n: 7 }, { icon: "candy", n: 2 }] }),
      ["8", "9", "10", "5"],
      "9"
    ),
    Q(
      "Từ hai chữ số 3 và 8, mỗi chữ số dùng một lần. Số có 2 chữ số lớn nhất là số nào?",
      "Bước 1: Hai số ghép được là 38 và 83. Bước 2: 8 chục lớn hơn 3 chục. Số lớn nhất là 83.",
      "Largest",
      D("digits", { cards: [3, 8], note: "Ghép số lớn nhất" }),
      ["38", "83", "33", "88"],
      "83"
    ),
    Q(
      "Số 11 là số chẵn hay số lẻ?",
      "Bước 1: 10 là số chẵn. Bước 2: 11 hơn 10 đúng 1 nên dư 1. Vậy 11 là số lẻ.",
      "Odd and even",
      D("parity", { n: 11 }),
      ["Chẵn", "Lẻ", "Cả hai", "Chưa biết"],
      "Lẻ"
    ),
    Q(
      "Hai cột khối lập phương, mỗi cột cao 2 khối. Có tất cả bao nhiêu khối?",
      "Bước 1: Mỗi cột có 2 khối. Bước 2: 2 + 2 = 4 khối.",
      "Cubes",
      D("cubes", { front: [2, 2] }),
      ["2", "3", "4", "6"],
      "4"
    ),
    Q(
      "Quy luật hình: tam giác, tròn, tam giác, tròn. Hình tiếp theo là hình gì?",
      "Bước 1: Tam giác và tròn thay phiên nhau. Bước 2: Sau hình tròn đến lượt hình tam giác.",
      "Pattern",
      D("shapepat", { items: ["triangle", "circle", "triangle", "circle", "?"] }),
      ["Hình tròn", "Hình vuông", "Hình tam giác", "Hình chữ nhật"],
      "Hình tam giác",
      1
    ),
    Q(
      "Mon có 2 cái áo và 3 cái quần. Mỗi áo ghép với mỗi quần. Có mấy bộ?",
      "Bước 1: Mỗi áo có 3 quần để chọn. Bước 2: 2 áo thì 2 × 3 = 6 bộ.",
      "Combinations",
      D("outfits", { tops: [RED, BLUE], bottoms: [BLACK, BROWN, GREEN] }),
      ["5", "6", "8", "9"],
      "6"
    ),
    Q(
      "Có bi đỏ, bi xanh và bi vàng. Lấy ít nhất mấy viên để chắc chắn có 2 viên cùng màu?",
      "Bước 1: 3 viên khác màu thì chưa có cặp. Bước 2: Viên thứ 4 phải trùng một màu. Cần lấy 4 viên.",
      "Pigeonhole",
      D("balls", { colors: [
        { name: "đỏ", n: 2, fill: RED },
        { name: "xanh", n: 2, fill: BLUE },
        { name: "vàng", n: 2, fill: "#eab308" }
      ] }),
      ["2", "3", "4", "6"],
      "4"
    )
  ];

  var logicQg = [
    Q(
      "Hiện nay Mon 6 tuổi. Mẹ Vy nhiều hơn Mon 26 tuổi. Gin ít hơn Mon 3 tuổi. Hỏi Mẹ Vy hơn Gin bao nhiêu tuổi?",
      "Bước 1: Mẹ Vy 6 + 26 = 32 tuổi. Bước 2: Gin 6 − 3 = 3 tuổi. Bước 3: Mẹ Vy hơn Gin 32 − 3 = 29 tuổi.",
      "Age",
      eq("26 + 3 = ?"),
      ["23", "26", "29", "32"],
      "29"
    ),
    Q(
      "Kevil 13 tuổi. Alex ít hơn Kevil 4 tuổi. Bo nhiều hơn Alex 2 tuổi. Hỏi Bo bao nhiêu tuổi?",
      "Bước 1: Alex 13 − 4 = 9 tuổi. Bước 2: Bo nhiều hơn Alex 2 tuổi, 9 + 2 = 11. Bo 11 tuổi.",
      "Age",
      eq("13 − 4 + 2 = ?"),
      ["9", "11", "15", "17"],
      "11"
    ),
    Q(
      "Hôm nay là thứ sáu. Ngày cách hôm nay 3 ngày nữa, hôm qua của ngày đó là thứ mấy?",
      "Bước 1: 3 ngày sau thứ sáu là thứ hai. Bước 2: Hôm qua của thứ hai là chủ nhật. Vậy là chủ nhật.",
      "Calendar",
      D("week", { steps: [
        { label: "Hôm nay", day: "Thứ sáu" },
        { label: "+ 3 ngày", day: "?" },
        { label: "Rồi lùi 1", day: "?" }
      ] }),
      ["Thứ bảy", "Chủ nhật", "Thứ hai", "Thứ ba"],
      "Chủ nhật"
    ),
    Q(
      "Hôm nay là thứ ba. Hỏi 10 ngày nữa là thứ mấy? Một tuần có 7 ngày.",
      "Bước 1: 10 ngày = 1 tuần và 3 ngày, vì 7 + 3 = 10. Bước 2: Thêm đúng 1 tuần thì vẫn thứ ba. Bước 3: Thêm 3 ngày nữa: thứ tư, thứ năm, thứ sáu.",
      "Calendar",
      D("week", { steps: [
        { label: "Hôm nay", day: "Thứ ba" },
        { label: "10 ngày nữa", day: "?" }
      ] }),
      ["Thứ năm", "Thứ sáu", "Thứ bảy", "Chủ nhật"],
      "Thứ sáu"
    ),
    Q(
      "Hàng có 15 học sinh. Mon đứng thứ 6 tính từ đầu hàng. Tính từ cuối hàng, Mon đứng thứ mấy?",
      "Bước 1: Trước Mon có 5 bạn, sau Mon có 15 − 6 = 9 bạn. Bước 2: Từ cuối hàng đếm 9 bạn rồi đến Mon. Bước 3: 9 + 1 = 10. Mon đứng thứ 10 từ cuối.",
      "Queue",
      D("queue", { before: 5, after: 9, name: "Mon" }),
      ["6", "9", "10", "11"],
      "10"
    ),
    Q(
      "An đứng sau 4 bạn và đứng trước 5 bạn. Hỏi có bao nhiêu học sinh xếp hàng?",
      "Bước 1: 4 bạn phía trước, 5 bạn phía sau. Bước 2: Cộng thêm An. Bước 3: 4 + 5 + 1 = 10 học sinh.",
      "Queue",
      D("queue", { before: 4, after: 5, name: "An" }),
      ["8", "9", "10", "11"],
      "10"
    ),
    Q(
      "Hai đĩa ngang nhau là nặng bằng nhau. Cốc nước nặng bằng khoai tây. Bánh mì nặng hơn cốc nước. Món nào nặng nhất?",
      "Bước 1: Cốc và khoai nặng bằng nhau. Bước 2: Bánh mì nặng hơn cốc, nên cũng nặng hơn khoai. Bánh mì nặng nhất.",
      "Heaviest",
      D("balance", { scales: [
        { low: "level", left: ["cup"], right: ["fries"] },
        { low: "left", left: ["burger"], right: ["cup"] }
      ] }),
      ["Cốc nước", "Khoai tây", "Bánh mì", "Nặng bằng nhau"],
      "Bánh mì",
      1
    ),
    Q(
      "Nhóm 1 có 1 con ong, nhóm 2 có 4, nhóm 3 có 9, nhóm 4 có 16. Nhóm 5 có bao nhiêu con ong?",
      "Bước 1: 1 = 1 × 1, 4 = 2 × 2, 9 = 3 × 3, 16 = 4 × 4. Bước 2: Nhóm 5 là 5 × 5. Bước 3: 5 × 5 = 25.",
      "Pattern",
      D("bees", { counts: [1, 4, 9, 16], sizes: [1, 2, 3, 4], fill: "all" }),
      ["20", "24", "25", "36"],
      "25"
    ),
    Q(
      "Dãy số: 2, 5, 9, 14. Số tiếp theo là số nào?",
      "Bước 1: Phần thêm là 3, rồi 4, rồi 5. Bước 2: Lần sau thêm 6. Bước 3: 14 + 6 = 20.",
      "Pattern",
      D("seq", { terms: ["2", "5", "9", "14", "?"] }),
      ["18", "19", "20", "21"],
      "20"
    ),
    Q(
      "Dãy số: 1, 4, 3, 6, 5, 8. Số tiếp theo là số nào?",
      "Bước 1: Cứ cộng 3 rồi trừ 1. Bước 2: 1 + 3 = 4, 4 − 1 = 3, 3 + 3 = 6, 6 − 1 = 5, 5 + 3 = 8. Bước 3: 8 − 1 = 7.",
      "Pattern",
      D("seq", { terms: ["1", "4", "3", "6", "5", "8", "?"] }),
      ["6", "7", "9", "11"],
      "7"
    )
  ];

  var arithQg = [
    Q(
      "Tính 6 + 7 + 4 + 3 + 8 + 2. Ghép cặp thành 10.",
      "Bước 1: 6 + 4 = 10. Bước 2: 7 + 3 = 10. Bước 3: 8 + 2 = 10. Bước 4: 10 + 10 + 10 = 30.",
      "Smart sum",
      D("sum", { terms: [6, 7, 4, 3, 8, 2] }),
      ["28", "30", "32", "36"],
      "30"
    ),
    Q(
      "Tính từ trái sang phải: 19 − 9 + 4.",
      "Bước 1: 19 − 9 = 10. Bước 2: 10 + 4 = 14.",
      "Smart sum",
      eq("19 − 9 + 4"),
      ["6", "14", "15", "24"],
      "14"
    ),
    Q(
      "Ba quả táo giống nhau bằng 18. Hai quả chuối giống nhau bằng 8. Một quả táo cộng một quả chuối bằng mấy?",
      "Bước 1: Một táo bằng 18 chia 3, là 6. Bước 2: Một chuối bằng 8 chia 2, là 4. Bước 3: 6 + 4 = 10.",
      "Picture equation",
      D("symbols", { rows: [
        { icon: "apple", count: 3, result: 18 },
        { icon: "banana", count: 2, result: 8 },
        { icon: "apple", count: 1, icon2: "banana" }
      ] }),
      ["8", "10", "12", "14"],
      "10"
    ),
    Q(
      "Tính từ trái sang phải: 8 + 5 − 4.",
      "Bước 1: 8 + 5 = 13. Bước 2: 13 − 4 = 9.",
      "Smart sum",
      eq("8 + 5 − 4"),
      ["7", "8", "9", "17"],
      "9"
    ),
    Q(
      "Mẹ Vy mua 10 cái kẹo. Mon ăn 3 cái kẹo. Gin ăn 2 cái kẹo. Vậy còn bao nhiêu cái kẹo?",
      "Bước 1: Ăn hết 3 + 2 = 5 cái. Bước 2: 10 − 5 = 5. Còn 5 cái kẹo.",
      "Story",
      D("items", { icon: "candy", n: 10 }),
      ["4", "5", "7", "8"],
      "5"
    ),
    Q(
      "Bố Hà có 15 quả bóng bay. Bố Hà cho Mon 6 quả và cho Gin 4 quả. Vậy Bố Hà còn bao nhiêu quả bóng bay?",
      "Bước 1: Cho đi 6 + 4 = 10 quả. Bước 2: 15 − 10 = 5. Còn 5 quả bóng bay.",
      "Story",
      D("items", { icon: "balloon", n: 15 }),
      ["3", "5", "9", "11"],
      "5"
    ),
    Q(
      "Mon có 9 nhãn dán. Gin có 4 nhãn dán. Vậy Mon hơn Gin bao nhiêu nhãn dán?",
      "Bước 1: Hỏi phần hơn nên lấy số lớn trừ số bé. Bước 2: 9 − 4 = 5. Mon hơn Gin 5 nhãn.",
      "Story",
      D("items", { groups: [{ icon: "sticker", n: 9 }, { icon: "sticker", n: 4 }] }),
      ["4", "5", "6", "13"],
      "5"
    ),
    Q(
      "Tính 4 + 6 + 9 + 1 + 5.",
      "Bước 1: 4 + 6 = 10. Bước 2: 9 + 1 = 10. Bước 3: Còn 5. Bước 4: 10 + 10 + 5 = 25.",
      "Smart sum",
      D("sum", { terms: [4, 6, 9, 1, 5] }),
      ["23", "24", "25", "26"],
      "25"
    ),
    Q(
      "Hai nhãn giống nhau bằng 10. Một nhãn cộng một ngôi sao bằng 7. Hai ngôi sao cộng lại bằng mấy?",
      "Bước 1: Một nhãn bằng 10 chia 2, là 5. Bước 2: Ngôi sao bằng 7 − 5 = 2. Bước 3: Hai ngôi sao là 2 + 2 = 4.",
      "Picture equation",
      D("symbols", { rows: [
        { icon: "sticker", count: 2, result: 10 },
        { icon: "sticker", count: 1, icon2: "star", result: 7 },
        { icon: "star", count: 2 }
      ] }),
      ["2", "4", "5", "7"],
      "4"
    ),
    Q(
      "Tính từ trái sang phải: 20 − 8 − 3.",
      "Bước 1: 20 − 8 = 12. Bước 2: 12 − 3 = 9.",
      "Smart sum",
      eq("20 − 8 − 3"),
      ["9", "11", "12", "15"],
      "9"
    )
  ];

  var numberQg = [
    Q(
      "Từ các chữ số 3, 0 và 8, mỗi chữ số dùng một lần. Số có 2 chữ số lớn nhất là số nào?",
      "Bước 1: Hàng chục lấy chữ số lớn nhất, là 8. Bước 2: Hàng đơn vị lấy số lớn còn lại, là 3, không lấy 0. Bước 3: Số lớn nhất là 83.",
      "Largest",
      D("digits", { cards: [3, 0, 8], note: "Số lớn nhất, dùng một lần" }),
      ["80", "83", "38", "30"],
      "83"
    ),
    Q(
      "Từ các chữ số 5, 1 và 0, mỗi chữ số dùng một lần. Số có 2 chữ số bé nhất là số nào? Số không bắt đầu bằng 0.",
      "Bước 1: Không viết 01 vì số có 2 chữ số không bắt đầu bằng 0. Bước 2: Hàng chục bé nhất khác 0 là 1. Bước 3: Hàng đơn vị lấy 0. Số bé nhất là 10.",
      "Smallest",
      D("digits", { cards: [5, 1, 0], note: "Không bắt đầu bằng 0" }),
      ["01", "10", "15", "51"],
      "10"
    ),
    Q(
      "Từ 10 đến 20, kể cả 10 và 20, có bao nhiêu số chẵn?",
      "Bước 1: Số chẵn là 10, 12, 14, 16, 18, 20. Bước 2: Đếm được 6 số.",
      "Odd and even",
      D("seq", { terms: ["10", "12", "14", "16", "18", "20"] }),
      ["5", "6", "10", "11"],
      "6"
    ),
    Q(
      "Từ 1 đến 15, kể cả 15, có bao nhiêu số lẻ?",
      "Bước 1: Số lẻ là 1, 3, 5, 7, 9, 11, 13, 15. Bước 2: Đếm được 8 số.",
      "Odd and even",
      D("seq", { terms: ["1", "3", "5", "7", "9", "?"] }),
      ["7", "8", "9", "15"],
      "8"
    ),
    Q(
      "Có 18 cái kẹo chia đều cho 3 bạn. Mỗi bạn được mấy cái kẹo?",
      "Bước 1: Chia 18 cho 3 bạn. Bước 2: 6 + 6 + 6 = 18. Mỗi bạn được 6 cái.",
      "Share",
      D("items", { icon: "candy", n: 18 }),
      ["3", "5", "6", "9"],
      "6"
    ),
    Q(
      "Số chẵn lớn nhất mà nhỏ hơn 15 là số nào?",
      "Bước 1: 16 lớn hơn 15 nên loại. Bước 2: 13 là số lẻ. Bước 3: 14 là số chẵn và nhỏ hơn 15. 14 lớn hơn 12. Đáp án là 14.",
      "Odd and even",
      D("seq", { terms: ["12", "13", "14", "16"] }),
      ["12", "13", "14", "16"],
      "14"
    ),
    Q(
      "Tổng các chữ số của số 27 là số chẵn hay số lẻ?",
      "Bước 1: 2 + 7 = 9. Bước 2: 9 là số lẻ. Vậy tổng các chữ số là số lẻ.",
      "Odd and even",
      eq("2 + 7 = ?"),
      ["Chẵn", "Lẻ"],
      "Lẻ",
      1
    ),
    Q(
      "Dùng chữ số 1 và 2, được viết lặp lại. Có bao nhiêu số có 2 chữ số?",
      "Bước 1: Hàng chục có 2 cách, hàng đơn vị có 2 cách. Bước 2: Các số là 11, 12, 21, 22. Bước 3: 2 × 2 = 4 số.",
      "Largest",
      D("digits", { cards: [1, 2], note: "Được dùng lại chữ số" }),
      ["2", "3", "4", "6"],
      "4"
    ),
    Q(
      "Có 15 ngôi sao, xếp mỗi nhóm 5 ngôi sao. Hỏi có mấy nhóm?",
      "Bước 1: Cứ 5 sao là một nhóm. Bước 2: 5 + 5 + 5 = 15. Có 3 nhóm.",
      "Share",
      D("items", { icon: "star", n: 15 }),
      ["2", "3", "4", "5"],
      "3"
    ),
    Q(
      "Số chẵn liền sau của số 19 là số nào?",
      "Bước 1: 19 là số lẻ. Bước 2: Số đứng ngay sau là 20. Bước 3: 20 tận cùng bằng 0 nên là số chẵn.",
      "Odd and even",
      D("seq", { terms: ["18", "19", "?"] }),
      ["18", "20", "21", "22"],
      "20"
    )
  ];

  var geoQg = [
    Q(
      "Hình vuông có hai đường chéo cắt nhau ở giữa. Có bao nhiêu hình tam giác?",
      "Bước 1: Có 4 hình tam giác nhỏ quanh điểm giữa. Bước 2: Ghép 2 hình nhỏ kề nhau được 1 hình tam giác bằng nửa hình vuông, có 4 hình như vậy. Bước 3: 4 + 4 = 8.",
      "Triangles",
      D("triangles", { kind: "diag" }),
      ["4", "6", "8", "10"],
      "8"
    ),
    Q(
      "Một hàng có 3 ô vuông dính nhau. Hình vuông cũng là hình chữ nhật. Có bao nhiêu hình chữ nhật?",
      "Bước 1: 3 hình vuông nhỏ. Bước 2: 2 hình ghép từ 2 ô kề nhau. Bước 3: 1 hình ghép cả 3 ô. Bước 4: 3 + 2 + 1 = 6.",
      "Rectangles",
      D("grid", { cols: 3, rows: 1 }),
      ["3", "4", "5", "6"],
      "6"
    ),
    Q(
      "Một hàng có 3 ô vuông dính nhau. Chỉ đếm hình vuông. Có bao nhiêu hình vuông?",
      "Bước 1: Mỗi ô nhỏ là 1 hình vuông, có 3 hình. Bước 2: Ghép 2 ô được hình chữ nhật dài, không phải hình vuông. Bước 3: Chỉ có 3 hình vuông.",
      "Squares",
      D("grid", { cols: 3, rows: 1 }),
      ["1", "3", "5", "6"],
      "3"
    ),
    Q(
      "Hàng trước có cột 2 khối và cột 1 khối. Hàng sau cũng có cột 2 khối và cột 1 khối. Có tất cả bao nhiêu khối?",
      "Bước 1: Hàng trước 2 + 1 = 3 khối. Bước 2: Hàng sau cũng 3 khối. Bước 3: 3 + 3 = 6 khối.",
      "Cubes",
      D("cubes", { front: [2, 1], back: [2, 1] }),
      ["3", "4", "5", "6"],
      "6"
    ),
    Q(
      "Ba cột khối cao 3, 2 và 1. Có tất cả bao nhiêu khối?",
      "Bước 1: Cộng ba cột. Bước 2: 3 + 2 + 1 = 6 khối.",
      "Cubes",
      D("cubes", { front: [3, 2, 1] }),
      ["5", "6", "7", "8"],
      "6"
    ),
    Q(
      "Tầng dưới là một sàn 2 hàng 2 cột, mỗi ô 1 khối. Trên một góc có thêm 1 khối. Có tất cả bao nhiêu khối?",
      "Bước 1: Sàn dưới có 2 × 2 = 4 khối. Bước 2: Thêm 1 khối ở trên. Bước 3: 4 + 1 = 5 khối.",
      "Cubes",
      D("cubes", { front: [1, 1], back: [2, 1] }),
      ["4", "5", "6", "8"],
      "5"
    ),
    Q(
      "Hình chữ nhật có một đường dọc và một đường ngang đi qua giữa. Hình đối xứng theo đường nào?",
      "Bước 1: Gấp theo đường dọc, hai bên trùng nhau. Bước 2: Gấp theo đường ngang, trên và dưới cũng trùng. Vậy cả hai đường.",
      "Symmetry",
      D("mirror", { kind: "rect" }),
      ["Chỉ đường dọc", "Chỉ đường ngang", "Cả đường dọc và đường ngang", "Không đối xứng"],
      "Cả đường dọc và đường ngang",
      1
    ),
    Q(
      "Quy luật: tam giác, tam giác, tròn, rồi lại tam giác, tam giác, tròn. Hình tiếp theo là hình gì?",
      "Bước 1: Cụm lặp là hai tam giác rồi một tròn. Bước 2: Sau hình tròn, cụm mới bắt đầu bằng tam giác.",
      "Pattern",
      D("shapepat", { items: ["triangle", "triangle", "circle", "triangle", "triangle", "circle", "?"] }),
      ["Hình tròn", "Hình vuông", "Hình tam giác", "Hình chữ nhật"],
      "Hình tam giác",
      1
    ),
    Q(
      "Hình lục giác có các đỉnh được tô vàng. Có bao nhiêu đỉnh?",
      "Bước 1: Đỉnh là mũi nhọn của hình. Bước 2: Lục giác có 6 cạnh và 6 đỉnh. Đếm các chấm vàng được 6.",
      "Shapes",
      D("poly", { sides: 6 }),
      ["4", "5", "6", "8"],
      "6"
    ),
    Q(
      "Lưới 2 hàng và 2 cột. Hình vuông cũng là hình chữ nhật. Có bao nhiêu hình chữ nhật?",
      "Bước 1: 4 hình vuông nhỏ. Bước 2: 2 hình ngang ghép 2 ô, và 2 hình dọc ghép 2 ô. Bước 3: 1 hình to cả lưới. Bước 4: 4 + 2 + 2 + 1 = 9.",
      "Rectangles",
      D("grid", { cols: 2, rows: 2 }),
      ["5", "6", "8", "9"],
      "9"
    )
  ];

  var comboQg = [
    Q(
      "Mon có 3 cái áo và 3 cái quần. Mỗi áo ghép với mỗi quần. Có mấy bộ?",
      "Bước 1: Mỗi áo có 3 quần. Bước 2: 3 áo thì 3 × 3 = 9 bộ.",
      "Combinations",
      D("outfits", { tops: [RED, BLUE, GREEN], bottoms: [BLACK, BROWN, BLUE] }),
      ["6", "8", "9", "12"],
      "9"
    ),
    Q(
      "Lưới 2 bước sang phải và 2 bước xuống. Chỉ đi sang phải hoặc xuống. Có mấy đường ngắn nhất?",
      "Bước 1: Mỗi đường có 4 bước: 2 phải và 2 xuống. Bước 2: Chọn 2 bước trong 4 bước để đi xuống. Bước 3: Có 6 đường.",
      "Shortest path",
      D("paths", { w: 2, h: 2 }),
      ["4", "5", "6", "8"],
      "6"
    ),
    Q(
      "Cùng lưới 2 bước sang phải và 2 bước xuống, nhưng ô giữa bị chặn. Có mấy đường ngắn nhất còn đi được?",
      "Bước 1: Đường nào chạm ô giữa thì bỏ. Bước 2: Còn đường vòng phía trên và đường vòng phía dưới. Có 2 đường.",
      "Shortest path",
      D("paths", { w: 2, h: 2, block: "center" }),
      ["1", "2", "4", "6"],
      "2"
    ),
    Q(
      "Có 4 màu nhãn. Lấy ít nhất mấy nhãn để chắc chắn có 2 nhãn cùng màu?",
      "Bước 1: Lấy 4 nhãn khác màu thì chưa có cặp. Bước 2: Nhãn thứ 5 phải trùng một màu. Cần lấy 5 nhãn.",
      "Pigeonhole",
      D("balls", { colors: [
        { name: "đỏ", n: 1, fill: RED },
        { name: "xanh", n: 1, fill: BLUE },
        { name: "vàng", n: 1, fill: "#eab308" },
        { name: "lá", n: 1, fill: GREEN }
      ] }),
      ["4", "5", "6", "8"],
      "5"
    ),
    Q(
      "Túi chỉ có bi đỏ và bi xanh. Lấy ít nhất mấy viên để chắc chắn có 3 viên cùng màu?",
      "Bước 1: Có thể lấy 2 đỏ và 2 xanh, lúc đó chưa có 3 viên cùng màu. Bước 2: Viên thứ 5 buộc phải làm một màu đủ 3. Cần lấy 5 viên.",
      "Pigeonhole",
      D("balls", { colors: [
        { name: "đỏ", n: 3, fill: RED },
        { name: "xanh", n: 3, fill: BLUE }
      ] }),
      ["3", "4", "5", "6"],
      "5"
    ),
    Q(
      "Bốn bạn Mon, Gin, Pom và Bo xếp hàng. Mon luôn đứng đầu. Có mấy cách xếp?",
      "Bước 1: Mon cố định ở đầu. Bước 2: Ba chỗ còn lại cho Gin, Pom và Bo. Bước 3: 3 × 2 × 1 = 6 cách.",
      "Order",
      D("queue", { before: 0, after: 3, name: "Mon" }),
      ["3", "4", "6", "24"],
      "6"
    ),
    Q(
      "Dùng các chữ số 1, 2 và 3, mỗi chữ số một lần. Có bao nhiêu số có 3 chữ số?",
      "Bước 1: Chỗ trăm có 3 cách chọn. Bước 2: Chỗ chục còn 2 cách, chỗ đơn vị còn 1 cách. Bước 3: 3 × 2 × 1 = 6 số.",
      "Order",
      D("digits", { cards: [1, 2, 3], note: "Mỗi chữ số một lần" }),
      ["3", "6", "9", "12"],
      "6"
    ),
    Q(
      "Túi có 3 bi xanh và nhiều bi đỏ. Lấy ít nhất mấy bi để chắc chắn có ít nhất 1 bi đỏ?",
      "Bước 1: Lấy nhầm 3 bi xanh trước thì vẫn chưa có bi đỏ. Bước 2: Viên tiếp theo phải là bi đỏ. Bước 3: 3 + 1 = 4 viên.",
      "Pigeonhole",
      D("balls", { colors: [
        { name: "xanh", n: 3, fill: BLUE },
        { name: "đỏ", n: 3, fill: RED }
      ] }),
      ["1", "3", "4", "6"],
      "4"
    ),
    Q(
      "Quầy có 3 vị kem nhưng vị sô cô la đã hết. Còn 2 loại cốc. Có mấy cách chọn kem và cốc?",
      "Bước 1: Hết một vị nên còn 3 − 1 = 2 vị. Bước 2: Mỗi vị có 2 cốc. Bước 3: 2 × 2 = 4 cách.",
      "Combinations",
      D("outfits", { tops: [PINK, BROWN], bottoms: [BLUE, GREEN] }),
      ["2", "3", "4", "6"],
      "4"
    ),
    Q(
      "Đường ngắn nhất đi 2 bước sang phải và 1 bước xuống. Đường đó dài mấy bước?",
      "Bước 1: Mỗi lần sang phải là 1 bước, mỗi lần xuống là 1 bước. Bước 2: 2 + 1 = 3 bước. Mọi đường ngắn nhất đều dài 3 bước.",
      "Shortest path",
      D("paths", { w: 2, h: 1 }),
      ["2", "3", "4", "6"],
      "3"
    )
  ];

  var national = [
    Q(
      "Hiện nay Mon 6 tuổi. Bố Hà nhiều hơn Mon 30 tuổi. Gin ít hơn Mon 3 tuổi. Hỏi Bố Hà hơn Gin bao nhiêu tuổi?",
      "Bước 1: Bố Hà 6 + 30 = 36 tuổi. Bước 2: Gin 6 − 3 = 3 tuổi. Bước 3: Bố Hà hơn Gin 36 − 3 = 33 tuổi. Cách nhanh: 30 + 3 = 33.",
      "Age",
      eq("30 + 3 = ?"),
      ["27", "30", "33", "36"],
      "33"
    ),
    Q(
      "Hôm nay là thứ năm. Hỏi 9 ngày nữa là thứ mấy? Một tuần có 7 ngày.",
      "Bước 1: 9 = 7 + 2, tức một tuần và 2 ngày. Bước 2: Thêm một tuần vẫn là thứ năm. Bước 3: Thêm 2 ngày: thứ sáu, thứ bảy.",
      "Calendar",
      D("week", { steps: [
        { label: "Hôm nay", day: "Thứ năm" },
        { label: "9 ngày nữa", day: "?" }
      ] }),
      ["Thứ sáu", "Thứ bảy", "Chủ nhật", "Thứ hai"],
      "Thứ bảy"
    ),
    Q(
      "Tính 7 + 3 + 8 + 2 + 6 + 4.",
      "Bước 1: 7 + 3 = 10. Bước 2: 8 + 2 = 10. Bước 3: 6 + 4 = 10. Bước 4: 10 + 10 + 10 = 30.",
      "Smart sum",
      D("sum", { terms: [7, 3, 8, 2, 6, 4] }),
      ["28", "30", "32", "34"],
      "30"
    ),
    Q(
      "Bố Hà có 12 quả bóng bay. Bố Hà cho Mon 5 quả và cho Gin 3 quả. Vậy Bố Hà còn bao nhiêu quả bóng bay?",
      "Bước 1: Cho đi 5 + 3 = 8 quả. Bước 2: 12 − 8 = 4. Còn 4 quả bóng bay.",
      "Story",
      D("items", { icon: "balloon", n: 12 }),
      ["3", "4", "5", "8"],
      "4"
    ),
    Q(
      "Từ các chữ số 2, 0 và 5, mỗi chữ số dùng một lần. Số có 2 chữ số bé nhất là số nào? Số không bắt đầu bằng 0.",
      "Bước 1: Không viết số bắt đầu bằng 0. Bước 2: Hàng chục bé nhất khác 0 là 2. Bước 3: Hàng đơn vị lấy 0. Số bé nhất là 20.",
      "Smallest",
      D("digits", { cards: [2, 0, 5], note: "Không bắt đầu bằng 0" }),
      ["02", "05", "20", "25"],
      "20"
    ),
    Q(
      "Từ 1 đến 12, kể cả 12, có bao nhiêu số chẵn?",
      "Bước 1: Các số chẵn là 2, 4, 6, 8, 10, 12. Bước 2: Đếm được 6 số. Số 1 không phải số chẵn.",
      "Odd and even",
      D("seq", { terms: ["2", "4", "6", "8", "10", "12"] }),
      ["5", "6", "7", "12"],
      "6"
    ),
    Q(
      "Hình vuông có hai đường chéo. Có bao nhiêu hình tam giác?",
      "Bước 1: 4 hình tam giác nhỏ quanh tâm. Bước 2: 4 hình tam giác lớn, mỗi hình là nửa hình vuông. Bước 3: 4 + 4 = 8.",
      "Triangles",
      D("triangles", { kind: "diag" }),
      ["4", "6", "8", "12"],
      "8"
    ),
    Q(
      "Một hàng 3 ô vuông. Hình vuông cũng là hình chữ nhật. Có bao nhiêu hình chữ nhật?",
      "Bước 1: 3 ô nhỏ. Bước 2: 2 hình ghép 2 ô. Bước 3: 1 hình cả hàng. Bước 4: 3 + 2 + 1 = 6.",
      "Rectangles",
      D("grid", { cols: 3, rows: 1 }),
      ["3", "5", "6", "8"],
      "6"
    ),
    Q(
      "Lưới 2 bước sang phải và 2 bước xuống, ô giữa bị chặn. Có mấy đường ngắn nhất?",
      "Bước 1: Không được đi qua ô có dấu chéo. Bước 2: Còn một đường phía trên và một đường phía dưới. Có 2 đường.",
      "Shortest path",
      D("paths", { w: 2, h: 2, block: "center" }),
      ["2", "4", "6", "8"],
      "2"
    ),
    Q(
      "Có 4 màu bi. Lấy ít nhất mấy viên để chắc chắn có 2 viên cùng màu?",
      "Bước 1: 4 viên khác màu thì chưa trùng. Bước 2: Viên thứ 5 phải trùng màu. Cần lấy 5 viên.",
      "Pigeonhole",
      D("balls", { colors: [
        { name: "đỏ", n: 1, fill: RED },
        { name: "xanh", n: 1, fill: BLUE },
        { name: "vàng", n: 1, fill: "#eab308" },
        { name: "lá", n: 1, fill: GREEN }
      ] }),
      ["4", "5", "6", "8"],
      "5"
    )
  ];

  function lesson(partial, questions) {
    HV.catalog.push({
      id: partial.id,
      child: "mon",
      subject: "math",
      category: "timo",
      track: "timo",
      round: partial.round,
      domain: partial.domain,
      pay: partial.pay,
      title: partial.title,
      subtitle: partial.subtitle,
      en: partial.en,
      icon: partial.icon,
      questions: questions
    });
  }

  lesson({ id: "mon-timo-logic", round: "prelim", domain: "logic", pay: 2, title: "Tư duy logic", subtitle: "Vòng loại · cân, lịch, tuổi, hàng", en: "Logical Thinking", icon: "⚖️" }, logicVl);
  lesson({ id: "mon-timo-arith", round: "prelim", domain: "arith", pay: 2, title: "Số học TIMO", subtitle: "Vòng loại · cộng khéo và bài có lời", en: "Arithmetic", icon: "➕" }, arithVl);
  lesson({ id: "mon-timo-number", round: "prelim", domain: "number", pay: 2, title: "Lý thuyết số", subtitle: "Vòng loại · chẵn lẻ, ghép số, chia đều", en: "Number Theory", icon: "🔢" }, numberVl);
  lesson({ id: "mon-timo-geo", round: "prelim", domain: "geo", pay: 2, title: "Hình học TIMO", subtitle: "Vòng loại · đếm hình, khối, đối xứng", en: "Geometry", icon: "🔷" }, geoVl);
  lesson({ id: "mon-timo-combo", round: "prelim", domain: "combo", pay: 2, title: "Tổ hợp", subtitle: "Vòng loại · bộ đồ, đường đi, bi màu", en: "Combinatorics", icon: "🎲" }, comboVl);
  lesson({ id: "mon-timo-prelim", round: "prelim", domain: "exam", pay: 3, title: "Đề thi thử vòng loại", subtitle: "10 câu · 2 câu mỗi chuyên đề", en: "Preliminary Paper", icon: "📝" }, prelim);
  lesson({ id: "mon-timo-logic-qg", round: "national", domain: "logic", pay: 3, title: "Logic thử thách", subtitle: "Vòng Quốc gia · hai bước, lịch, hàng", en: "Logical Thinking", icon: "⚖️" }, logicQg);
  lesson({ id: "mon-timo-arith-qg", round: "national", domain: "arith", pay: 3, title: "Số học thử thách", subtitle: "Vòng Quốc gia · nhiều bước", en: "Arithmetic", icon: "➕" }, arithQg);
  lesson({ id: "mon-timo-number-qg", round: "national", domain: "number", pay: 3, title: "Số học lý thuyết thử thách", subtitle: "Vòng Quốc gia · ghép số, chẵn lẻ", en: "Number Theory", icon: "🔢" }, numberQg);
  lesson({ id: "mon-timo-geo-qg", round: "national", domain: "geo", pay: 3, title: "Hình thử thách", subtitle: "Vòng Quốc gia · hình chồng, khối sau", en: "Geometry", icon: "🔷" }, geoQg);
  lesson({ id: "mon-timo-combo-qg", round: "national", domain: "combo", pay: 3, title: "Tổ hợp thử thách", subtitle: "Vòng Quốc gia · đường chặn, chắc chắn", en: "Combinatorics", icon: "🎲" }, comboQg);
  lesson({ id: "mon-timo-national", round: "national", domain: "exam", pay: 3, title: "Đề thi thử vòng Quốc gia", subtitle: "10 câu khó · 2 câu mỗi chuyên đề", en: "National Paper", icon: "🏆" }, national);

  HV.levelBands = [
    { id: "basic", title: "Cấp 1 · Cơ bản", short: "Cơ bản", mark: "★", blurb: "Làm quen. Đúng hết được 1 sao.", tone: "basic" },
    { id: "mid", title: "Cấp 2 · Trung bình", short: "Trung bình", mark: "★★", blurb: "Vững hơn. Đến 3 sao.", tone: "mid" },
    { id: "high", title: "Cấp 3 · Nâng cao", short: "Nâng cao", mark: "★★★", blurb: "Khó hơn. Sao nhân 2 hoặc 3.", tone: "high" },
    { id: "timo", title: "TIMO · Ôn thi", short: "TIMO", mark: "🏆", blurb: "Olympic Toán Khối 1. Nhiều sao.", tone: "timo" }
  ];

  HV.bandOf = function (ex) {
    if (!ex || ex.child === "gin") return "";
    if (ex.track === "timo" || ex.category === "timo") return "timo";
    var tier = HV.storage && HV.storage.monTier ? HV.storage.monTier(ex) : 1;
    if (tier <= 0) return "basic";
    if (tier === 1) return "mid";
    return "high";
  };

  HV.levelChip = function (ex) {
    var band = HV.bandOf(ex);
    var tier = HV.storage && HV.storage.monTier ? HV.storage.monTier(ex) : 1;
    if (band === "basic") return "Cấp 1 · Cơ bản";
    if (band === "mid") return "Cấp 2 · ×1";
    if (band === "high") return "Cấp 3 · ×" + tier;
    if (band === "timo") return "TIMO · ×" + tier;
    return "";
  };
})(globalThis.HV = globalThis.HV || {});
