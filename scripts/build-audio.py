#!/usr/bin/env python3
"""Build Vietnamese speech clips for Học vui.

Uses Microsoft edge-tts voice vi-VN-HoaiMyNeural. Re-run from the repo root:

  node scripts/collect-speech.mjs > /tmp/speech-lines.json
  python3 scripts/build-audio.py /tmp/speech-lines.json

TIMO prompts and explanations are read with their sentence punctuation kept,
so HoaiMy pauses and lifts questions. The manifest key stays normalized.
Rebuild only those clips:

  python3 scripts/build-audio.py --refresh-prosody
"""
import array
import asyncio
import hashlib
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "audio"
VOICE = "vi-VN-HoaiMyNeural"
RATE = "-10%"
PITCH = "+28Hz"

NAMES = {
    "mon": "Mon",
    "gin": "Gin",
    "vy": "Vy",
    "hà": "Hà",
    "pom": "Pom",
    "elsa": "Elsa",
    "rapunzel": "Rapunzel",
}


def read_number(n):
    n = int(round(float(n)))
    d = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"]
    if n < 0:
        return "âm " + read_number(-n)
    if n < 10:
        return d[n]
    if n == 10:
        return "mười"
    if n < 20:
        o = n - 10
        if o == 5:
            return "mười lăm"
        return "mười " + d[o]
    if n == 100:
        return "một trăm"
    if n > 100:
        return str(n)
    tens = n // 10
    ones = n % 10
    s = d[tens] + " mươi"
    if ones == 0:
        return s
    if ones == 1:
        return s + " mốt"
    if ones == 4:
        return s + " tư"
    if ones == 5:
        return s + " lăm"
    return s + " " + d[ones]


def normalize(text):
    s = str(text or "")
    s = re.sub(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\U0001F1E6-\U0001F1FF\uFE0F\u200D]", " ", s)
    s = s.replace("+", " cộng ").replace("＋", " cộng ")
    s = s.replace("−", " trừ ").replace("–", " trừ ").replace("—", " trừ ").replace("-", " trừ ")
    s = s.replace("=", " bằng ")
    s = s.replace("×", " nhân ").replace("✕", " nhân ").replace("÷", " chia ")
    s = re.sub(r"\d+", lambda m: " " + read_number(m.group(0)) + " ", s)
    s = re.sub(r"[?？!！.,;:…\"'“”‘’()\[\]{}]", " ", s)
    s = re.sub(r"\s+", " ", s).strip().lower()
    return s


def say_for(key, original=None):
    raw = key
    for src, dst in NAMES.items():
        raw = re.sub(rf"\b{src}\b", dst, raw)
    if original and re.search(r"\bX\b", original):
        raw = re.sub(r"\bx\b", "X", raw)
    if original and re.search(r"[?？]", original):
        raw += "?"
    return raw


# Spoken only. The displayed sentence and the manifest key stay as written.
# HoaiMy reads "Kevil" and "Bo" like letter soup and the animal "bò".
PHONETIC_NAMES = (
    (re.compile(r"\b[Kk]evil\b"), "Kê-vil"),
    (re.compile(r"\b[Aa]lex\b"), "A-lếch"),
    (re.compile(r"\bBo\b"), "Bô"),
)


def lesson_say(original):
    """What HoaiMy reads for a TIMO prompt or explanation.

    Numbers and operators become Vietnamese words. Sentence punctuation stays
    so each fact is its own breath and a question rises at the end. A colon
    after "Bước một" is already a short pause; a period is longer and is
    shortened later so the clip does not drag.
    """
    s = str(original or "")
    s = re.sub(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\U0001F1E6-\U0001F1FF\uFE0F\u200D]", " ", s)
    s = s.replace("+", " cộng ").replace("＋", " cộng ")
    s = s.replace("−", " trừ ").replace("–", " trừ ").replace("—", " trừ ")
    s = s.replace("=", " bằng ")
    s = s.replace("×", " nhân ").replace("✕", " nhân ").replace("÷", " chia ")
    s = re.sub(r"\d+", lambda m: " " + read_number(m.group(0)) + " ", s)
    for pattern, spoken in PHONETIC_NAMES:
        s = pattern.sub(spoken, s)
    s = re.sub(r"\s+", " ", s).strip()
    s = re.sub(r"\s+([.,:;?!…])", r"\1", s)
    s = re.sub(r"([.,:;?!…])(?=[^\s])", r"\1 ", s)
    return s


def load_timo_prosody():
    """Normalized key -> lesson_say text. Keys match js/speech.js."""
    path = OUT / "prosody.json"
    try:
        proc = subprocess.run(
            ["node", str(ROOT / "scripts" / "check-timo.mjs"), "--phrases"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=True,
        )
        lines = json.loads(proc.stdout)
        prosody = {}
        for line in lines:
            key = normalize(line)
            if key:
                prosody[key] = lesson_say(line)
        prosody = dict(sorted(prosody.items()))
        path.write_text(json.dumps(prosody, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return prosody
    except Exception as exc:
        print("TIMO prosody fallback", exc, flush=True)
        if path.exists():
            return json.loads(path.read_text(encoding="utf-8"))
        return {}


# Phrase clips with natural prosody. Keys are normalize(say).
PHRASES = [
    "cộng",
    "trừ",
    "bằng",
    "bằng mấy?",
    "Số liền sau của",
    "Số liền trước của",
    "là số nào?",
    "Số tiếp theo là số nào?",
    "Tiếp theo là số nào?",
    "Tìm số còn thiếu.",
    "cộng số còn thiếu bằng",
    "Số nào cộng",
    "cộng số nào bằng",
    "Phép nào lớn hơn?",
    "hay",
    "Số",
    "là số chẵn hay số lẻ?",
    "Đếm cách",
    "có",
    "chục và",
    "đơn vị. Đây là số mấy?",
    "Đây là hình gì?",
    "Đếm các cạnh. Hình này có mấy cạnh?",
    "Đếm các đỉnh, là các mũi nhọn. Có mấy đỉnh?",
    "Nhìn hai bên đường kẻ. Chúng có giống nhau không?",
    "Hình nào có nhiều cạnh hơn?",
    "Nhìn các thanh chục. Có bao nhiêu chục?",
    "Nhìn các chấm đơn vị. Có bao nhiêu đơn vị?",
    "Nhìn quy luật màu, chọn màu tiếp theo",
    "Nhìn quy luật hình, chọn hình tiếp theo",
    "Tìm hình giống hình ở trên",
    "Chạm vào màu giống hình này",
    "Chạm vào cái không giống các bạn",
    "Tìm số không cùng nhóm",
    "Chạm số bé trước, rồi đến số lớn hơn",
    "Trong hai số này, số nào nhỏ hơn?",
    "Trong hai số này, số nào lớn hơn?",
    "Bên nào nhiều hơn?",
    "Bên nào ít hơn?",
    "Cái nào to hơn?",
    "Cái nào nhỏ hơn?",
    "Đếm các",
    "Có bao nhiêu?",
    "Tìm nhóm có",
    "Hãy làm đủ",
    "Chạm vào",
    "Chạm vào tất cả hình màu",
    "rồi bấm Xong",
    "Tìm hai thẻ giống nhau.",
    "mờ e me nặng mẹ",
    "Âm mờ, vần e, dấu nặng, tiếng mẹ.",
    "Đổi được sticker rồi!",
    "Đếm thêm",
    "Đếm lùi",
    "từ",
    "Mon có",
    "Gin có",
    "Mẹ Vy có",
    "Bố Hà có",
    "ông có",
    "bà có",
    "Pom có",
    "cái kẹo",
    "cái bánh",
    "quả táo",
    "chiếc ô tô đồ chơi",
    "cây bút màu",
    "quả bóng bay",
    "Vậy tổng cộng có bao nhiêu cái kẹo?",
    "Vậy tổng cộng có bao nhiêu cái bánh?",
    "Vậy tổng cộng có bao nhiêu quả táo?",
    "Vậy tổng cộng có bao nhiêu chiếc ô tô đồ chơi?",
    "Vậy tổng cộng có bao nhiêu cây bút màu?",
    "Vậy tổng cộng có bao nhiêu quả bóng bay?",
    "Mon cho Gin",
    "Mẹ Vy cho Mon",
    "Bố Hà cho Gin",
    "Gin cho Mon",
    "Vậy Mon còn bao nhiêu quả táo?",
    "Vậy Mẹ Vy còn bao nhiêu cái kẹo?",
    "Vậy Bố Hà còn bao nhiêu cây bút màu?",
    "Vậy Gin còn bao nhiêu quả bóng bay?",
    "Pom ăn",
    "Gin ăn",
    "Vậy còn lại bao nhiêu cái bánh?",
    "Vậy còn lại bao nhiêu cái kẹo?",
    "Vậy có",
    "Vậy còn",
    "bông tuyết",
    "Pom mang thêm",
    "bông",
    "Hỏi có tất cả bao nhiêu bông tuyết?",
    "chiếc xe",
    "Bạn tặng thêm",
    "chiếc",
    "Hỏi Gin có tất cả bao nhiêu chiếc xe?",
    "Đĩa có",
    "chiếc bánh",
    "Mẹ để thêm",
    "Hỏi có tất cả bao nhiêu chiếc bánh?",
    "nhãn dán",
    "Mon cho Gin",
    "nhãn",
    "Hỏi Mon còn lại bao nhiêu nhãn?",
    "quả bóng",
    "Các bạn lấy đi",
    "quả",
    "Hỏi còn lại bao nhiêu quả bóng?",
    "Pom có",
    "Hỏi còn lại bao nhiêu chiếc bánh?",
    "được thêm",
    "Có tất cả bao nhiêu?",
    "quả táo",
    "ngôi sao",
    "Pom",
    "Đếm Pom. Có bao nhiêu?",
    "Có bao nhiêu Pom?",
    "Tìm nhóm có một Pom",
    "Tìm nhóm có hai Pom",
    "Tìm nhóm có ba Pom",
    "Tìm nhóm có bốn Pom",
    "Tìm nhóm có năm Pom",
    "Tìm nhóm có sáu Pom",
    "Tìm nhóm có bảy Pom",
    "Tìm nhóm có tám Pom",
    "Tìm nhóm có chín Pom",
    "Tìm nhóm có mười Pom",
    "Có 1 Pom.",
    "Có 2 Pom.",
    "Có 3 Pom.",
    "Có 4 Pom.",
    "Có 5 Pom.",
    "Có 6 Pom.",
    "Có 7 Pom.",
    "Có 8 Pom.",
    "Có 9 Pom.",
    "Có 10 Pom.",
    "Nhóm đúng có 1 Pom.",
    "Nhóm đúng có 2 Pom.",
    "Nhóm đúng có 3 Pom.",
    "Nhóm đúng có 4 Pom.",
    "Nhóm đúng có 5 Pom.",
    "hát",
    "Chữ h. Âm hát.",
    "Đó là chữ h, âm hát.",
    "bông hoa",
    "quả bóng bay",
    "con cá",
    "hình tròn",
    "hình vuông",
    "hình tam giác",
    "hình chữ nhật",
    "hình ngũ giác",
    "hình lục giác",
    "hình thoi",
    "hình ngôi sao",
    "hình trái tim",
    "đỏ",
    "xanh dương",
    "vàng",
    "xanh lá",
    "cam",
    "tím",
    "hồng",
    "Con chim đang ở đâu?",
    "Đám mây đang ở đâu?",
    "Con bướm đang ở đâu?",
    "Ngôi sao đang ở đâu?",
    "Con mèo đang ở đâu?",
    "Pom đang ở đâu?",
    "Quả bóng đang ở đâu?",
    "Chiếc xe đang ở đâu?",
    "Chiếc xe ở bên nào? Bên trái hay bên phải?",
    "Pom ở bên nào? Bên trái hay bên phải?",
    "Quả táo ở bên nào? Bên trái hay bên phải?",
    "Con mèo ở bên nào? Bên trái hay bên phải?",
    "Ngôi sao ở bên nào? Bên trái hay bên phải?",
    "Quả bóng ở bên nào? Bên trái hay bên phải?",
    "Đúng rồi!",
    "Giỏi quá!",
    "Chính xác!",
    "Tuyệt lắm!",
    "Tuyệt!",
    "Chưa đúng",
    "Thử lại nhé",
    "Chưa đúng, thử lại nhé",
    "Chưa đúng, mình xem đáp án nhé",
    "Chưa đủ, thêm nữa nhé",
    "Hơi nhiều rồi, bớt bớt nhé",
    "Chưa đúng, đếm lại nhé",
    "Chưa đúng thứ tự, thử lại nhé",
    "Đáp án là",
    "Đáp án được tô màu",
    "Cần đúng",
    "Cần chọn đúng",
    "Thứ tự đúng là",
    "Thứ tự đúng đang hiện ở trên.",
    "Số liền sau là",
    "Số liền trước là",
    "Cộng thêm",
    "được",
    "Số tiếp theo là",
    "là số lẻ.",
    "là số chẵn.",
    "Các số kia thì khác.",
    "không thuộc dãy đếm cách",
    "lớn hơn.",
    "nhỏ hơn.",
    "Thêm",
    "chục.",
    "Số là",
    "đơn vị là",
    "Đây là",
    "cạnh.",
    "đỉnh.",
    "Hai bên giống nhau. Đây là đối xứng.",
    "Hai bên không giống nhau.",
    "ở phía trên.",
    "ở phía dưới.",
    "ở bên trái.",
    "ở bên phải.",
    "nhiều hơn.",
    "Nhóm đúng có",
    "Đủ",
    "rồi.",
    "Một bên có",
    "bên kia có",
    "Cái to hơn là cái lớn.",
    "Cái nhỏ hơn là cái bé.",
    "Màu tiếp theo là màu",
    "Hình tiếp theo lặp theo quy luật.",
    "Đó là",
    "Hình giống là",
    "Đây là màu",
    "Những hình màu",
    "được chọn.",
    "Hình khác là",
    "Màu khác là màu",
    "Chạm vào hình tròn",
    "Chạm vào hình vuông",
    "Chạm vào hình tam giác",
    "Chạm vào hình ngôi sao",
    "Chạm vào hình trái tim",
    "Chạm vào tất cả hình màu đỏ, rồi bấm Xong",
    "Chạm vào tất cả hình màu xanh dương, rồi bấm Xong",
    "Chạm vào tất cả hình màu vàng, rồi bấm Xong",
    "Chạm vào tất cả hình màu xanh lá, rồi bấm Xong",
    "Chạm vào tất cả hình màu cam, rồi bấm Xong",
    "Chạm vào tất cả hình màu tím, rồi bấm Xong",
    "Chạm vào tất cả hình màu hồng, rồi bấm Xong",
    "Mon có năm bông tuyết, được thêm ba bông. Có tất cả bao nhiêu?",
    "Pom mang sáu bông, Mon mang sáu bông. Có tất cả bao nhiêu?",
    "Bảy cộng tám bằng mấy?",
    "Mười bốn trừ năm bằng mấy?",
    "Số tám là số chẵn hay số lẻ?",
    "Số mười một là số chẵn hay số lẻ?",
    "Đếm các chiếc xe. Có bao nhiêu?",
    "Đếm Pom. Có bao nhiêu?",
    "Hãy làm đủ ba ngôi sao",
    "Elsa có chín bông tuyết, Rapunzel tặng thêm tám bông. Có tất cả bao nhiêu?",
    "Mẹ Vy có chín cái kẹo, Gin có tám cái kẹo. Vậy tổng cộng có bao nhiêu cái kẹo?",
    "Chín cộng tám bằng mười bảy. Vậy có mười bảy cái kẹo.",
    "Bố Hà có mười lăm quả táo, Pom ăn bảy quả táo. Vậy còn lại bao nhiêu quả táo?",
    "Mười lăm trừ bảy bằng tám. Vậy còn tám quả táo.",
    "Mẹ Vy có năm cái bánh, Mon có ba cái bánh. Vậy tổng cộng có bao nhiêu cái bánh?",
    "Năm cộng ba bằng tám. Vậy có tám cái bánh.",
    "Gin có sáu quả bóng bay, ông có sáu quả bóng bay. Vậy tổng cộng có bao nhiêu quả bóng bay?",
    "Sáu cộng sáu bằng mười hai. Vậy có mười hai quả bóng bay.",
    "Gin có những cái kẹo này. Vậy có bao nhiêu cái kẹo?",
    "Có năm cái kẹo.",
    "Mon có những quả bóng bay này. Vậy có bao nhiêu quả bóng bay?",
    "Có bốn quả bóng bay.",
    "Quả bóng bay của Gin đang ở đâu?",
    "Quả bóng bay ở phía trên.",
    "Quả bóng bay của Mon đang ở trên hay ở dưới?",
    "Gin có những chiếc ô tô đồ chơi này. Vậy có bao nhiêu chiếc ô tô đồ chơi?",
    "Có ba chiếc ô tô đồ chơi.",
    "Chiếc ô tô đồ chơi khác với các quả táo.",
    "Nhóm quả táo có năm quả táo, nhiều hơn nhóm cái kẹo.",
    "Chín cộng tám bằng mười bảy.",
    "Pom có mười lăm chiếc xương, ăn bảy chiếc. Còn lại bao nhiêu?",
    "Mười lăm trừ bảy bằng tám.",
    "Mười sáu cộng tám bằng mấy?",
    "Mười sáu cộng tám bằng hai mươi tư.",
    "Đáp án là 24. Mười sáu cộng tám bằng hai mươi tư.",
    "Hai mươi hai trừ năm bằng mấy?",
    "Hai mươi hai trừ năm bằng mười bảy.",
    "Đáp án là 17. Hai mươi hai trừ năm bằng mười bảy.",
    "Chín cộng mấy bằng mười bốn?",
    "Chín cộng năm bằng mười bốn.",
    "Phép nào lớn nhất? Mười hai cộng bảy, chín cộng tám, mười một cộng năm, hay mười cộng sáu?",
    "Mười hai cộng bảy bằng mười chín, lớn nhất.",
    "Sáu, mười, mười bốn, mười tám. Số tiếp theo là số nào?",
    "Dãy tăng thêm bốn. Số tiếp theo là hai mươi hai.",
    "Bốn, tám, mười hai, mười lăm. Số nào không cùng nhóm?",
    "Mười lăm không tăng đều thêm bốn.",
    "Số mười tám là số chẵn hay số lẻ?",
    "Mười tám chia hết thành từng cặp, nên là số chẵn.",
    "Số hai mươi mốt là số chẵn hay số lẻ?",
    "Hai mươi mốt còn thừa một, nên là số lẻ.",
    "Ba mươi lăm có mấy chục?",
    "Ba mươi lăm có ba chục.",
    "Mười lăm, hai mươi, hai mươi lăm. Số tiếp theo là số nào?",
    "Đếm cách năm. Số tiếp theo là ba mươi.",
    "Đây là hình chữ nhật.",
    "Hình ngũ giác có năm cạnh.",
    "Hình lục giác có sáu cạnh, nhiều hơn hình tam giác.",
    "Ngôi sao của Elsa đang ở đâu?",
    "Ngôi sao ở phía trên.",
    "tờ a ta",
    "tờ a ta sắc tá",
    "tờ a ta huyền tà",
    "tờ o to",
    "Đếm các siêu anh hùng. Có bao nhiêu?",
    "Có năm siêu anh hùng.",
    "Đếm các tia sét. Có bao nhiêu?",
    "Có bốn tia sét.",
    "Hãy làm đủ bốn ngôi sao",
    "Đủ bốn ngôi sao rồi.",
    "Cần đúng 4. Đủ bốn ngôi sao rồi.",
    "Hình tiếp theo là ngôi sao.",
    "Chiếc xe khác với các siêu anh hùng.",
    "Nhóm nào nhiều hơn?",
    "Nhóm ngôi sao có năm, nhiều hơn nhóm siêu anh hùng.",
    "Tám và năm. Số nào lớn hơn?",
    "Tám lớn hơn năm.",
    "Hai và bảy. Số nào nhỏ hơn?",
    "Hai nhỏ hơn bảy.",
    "Bốn, năm, sáu. Số tiếp theo là số nào?",
    "Số tiếp theo là bảy.",
    "Đó là hình ngôi sao.",
    "Đó là hình vuông.",
    "Siêu anh hùng đang ở trên hay ở dưới?",
    "Siêu anh hùng ở phía trên.",
    "Chạm vào chữ bờ",
    "Xếp các miếng vào khung.",
    "Xoay miếng cho khớp khung nhé.",
    "Ngôi sao.",
    "Vương miện.",
    "Lâu đài của Elsa.",
    "Trái tim.",
    "Bông tuyết.",
    "Tháp của Rapunzel.",
    "Thuyền băng.",
    "Xếp hình Pom.",
    "Con bướm.",
    "Kỳ lân.",
    "Cái khiên.",
    "Cái nhà.",
    "Tên lửa.",
    "Siêu anh hùng.",
    "Cửa hàng của Pom.",
    "Kem giá hai nghìn. Chạm tờ vừa đủ.",
    "Kem giá hai nghìn. Tờ hai nghìn là vừa đủ.",
    "Bánh giá năm nghìn. Chạm tờ vừa đủ.",
    "Bánh giá năm nghìn. Tờ năm nghìn là vừa đủ.",
    "Nhãn dán giá một nghìn. Chạm tờ vừa đủ.",
    "Nhãn dán giá một nghìn. Tờ một nghìn là vừa đủ.",
    "Kem hai nghìn và nhãn dán một nghìn. Hết bao nhiêu?",
    "Hai nghìn cộng một nghìn. Đếm thêm một: ba nghìn.",
    "Hai que kem, mỗi que hai nghìn. Hết bao nhiêu?",
    "Hai nghìn cộng hai nghìn bằng bốn nghìn.",
    "Que kem giá năm nghìn. Trả đủ năm nghìn.",
    "Cần đủ năm nghìn. Một tờ năm nghìn là vừa đủ.",
    "Kem giá hai nghìn. Con đưa tờ năm nghìn. Pom trả lại bao nhiêu?",
    "Năm nghìn trừ hai nghìn. Đếm lùi: bốn nghìn, ba nghìn. Pom trả lại ba nghìn.",
    "Bánh giá năm nghìn. Con đưa tờ năm nghìn và tờ hai nghìn. Pom trả lại bao nhiêu?",
    "Năm nghìn cộng hai nghìn là bảy nghìn. Bảy nghìn trừ năm nghìn còn hai nghìn.",
    "Kem năm nghìn và nhãn dán một nghìn. Món nào đắt hơn?",
    "Năm nghìn lớn hơn một nghìn. Kem đắt hơn.",
    "Hai nhãn dán, mỗi nhãn một nghìn, và một que kem hai nghìn. Hết bao nhiêu?",
    "Một nghìn cộng một nghìn bằng hai nghìn. Hai nghìn cộng hai nghìn bằng bốn nghìn.",
    "Chạm số hai.",
    "Có hai đồng xu.",
    "Chạm tờ một nghìn.",
    "Đây là tờ một nghìn.",
    "Chạm số một.",
    "Có một đồng xu.",
    "Chạm tờ hai nghìn.",
    "Đây là tờ hai nghìn.",
    "Chạm số ba.",
    "Có ba đồng xu.",
    "Chạm que kem.",
    "Que kem đây.",
    "Chọn tờ tiền đã nhé.",
    "Điền số thích hợp vào mỗi ngôi nhà.",
    "Vẽ hình theo mã.",
    "Nối các số theo thứ tự.",
    "Đếm và điền số thích hợp.",
    "Đếm trong vườn.",
    "Đếm trong phòng.",
    "cây",
    "bông sen",
    "bọ rùa",
    "chiếc đèn",
    "con chuồn chuồn",
    "gấu bông",
    "mặt trời",
    "quyển sách",
    "dấu X",
    "hình ô van",
    "mặt trăng",
    "Chạm ô bên phải cho giống gương.",
    "Elsa rắc tuyết lấp lánh.",
    "Nối các chấm theo thứ tự.",
    "Bắt đầu từ số một.",
    "Đếm cách hai. Bắt đầu từ hai.",
    "Bắt đầu từ mười một.",
    "Chú Pom.",
    "Lâu đài Elsa.",
    "Tháp của Rapunzel.",
    "Cầu vồng.",
    "Lâu đài băng.",
    "Số tiếp theo là 1.",
    "Số tiếp theo là 2.",
    "Số tiếp theo là 3.",
    "Số tiếp theo là 4.",
    "Số tiếp theo là 5.",
    "Số tiếp theo là 6.",
    "Số tiếp theo là 7.",
    "Số tiếp theo là 8.",
    "Số tiếp theo là 9.",
    "Số tiếp theo là 10.",
    "Số tiếp theo là 11.",
    "Số tiếp theo là 12.",
    "Số tiếp theo là 13.",
    "Số tiếp theo là 14.",
    "Số tiếp theo là 15.",
    "Số tiếp theo là 16.",
    "Số tiếp theo là 17.",
    "Số tiếp theo là 18.",
    "Số tiếp theo là 19.",
    "Số tiếp theo là 20.",
    "Nghe tiếng kêu rồi chạm con vật.",
    "Con gì kêu thế?",
    "Người tuyết.",
    "Cây đũa phép.",
    # Biểu đồ tranh và trời hôm nay.
    'Chạm hoặc kéo mỗi cái vào cột của nó.',
    'Xếp xong rồi.',
    'Nhiều sao ×2 vì bài này khó hơn.',
    'Đúng lần đầu không trên mười câu.',
    'Cột nào nhiều nhất?',
    'Xương có 5. Xương nhiều nhất.',
    'Cột nào ít nhất?',
    'Bông tuyết có 2. Bông tuyết ít nhất.',
    'Xương nhiều hơn Bông tuyết mấy cái?',
    'Xương có 5. Bông tuyết có 2. 5 trừ 2 bằng 3.',
    'Xương và Bông hoa có tất cả bao nhiêu?',
    'Xương có 5. Bông hoa có 3. 5 cộng 3 bằng 8.',
    'Xương và Bông tuyết có tất cả bao nhiêu?',
    'Xương có 5. Bông tuyết có 2. 5 cộng 2 bằng 7.',
    'Ngôi sao có 6. Ngôi sao nhiều nhất.',
    'Vương miện có 2. Vương miện ít nhất.',
    'Ngôi sao nhiều hơn Vương miện mấy cái?',
    'Ngôi sao có 6. Vương miện có 2. 6 trừ 2 bằng 4.',
    'Ngôi sao và Kỳ lân có tất cả bao nhiêu?',
    'Ngôi sao có 6. Kỳ lân có 4. 6 cộng 4 bằng 10.',
    'Kỳ lân nhiều hơn Vương miện mấy cái?',
    'Kỳ lân có 4. Vương miện có 2. 4 trừ 2 bằng 2.',
    'Bông hoa có 5. Bông hoa nhiều nhất.',
    'Vương miện có 3. Vương miện ít nhất.',
    'Bông hoa nhiều hơn Vương miện mấy cái?',
    'Bông hoa có 5. Vương miện có 3. 5 trừ 3 bằng 2.',
    'Bông hoa và Bông tuyết có tất cả bao nhiêu?',
    'Bông hoa có 5. Bông tuyết có 4. 5 cộng 4 bằng 9.',
    'Bông hoa và Vương miện có tất cả bao nhiêu?',
    'Bông hoa có 5. Vương miện có 3. 5 cộng 3 bằng 8.',
    'Kỳ lân có 2. Kỳ lân ít nhất.',
    'Ngôi sao nhiều hơn Kỳ lân mấy cái?',
    'Ngôi sao có 6. Kỳ lân có 2. 6 trừ 2 bằng 4.',
    'Ngôi sao và Xương có tất cả bao nhiêu?',
    'Ngôi sao có 6. Xương có 3. 6 cộng 3 bằng 9.',
    'Xương nhiều hơn Kỳ lân mấy cái?',
    'Xương có 3. Kỳ lân có 2. 3 trừ 2 bằng 1.',
    'Bông tuyết có 5. Bông tuyết nhiều nhất.',
    'Xương có 2. Xương ít nhất.',
    'Bông tuyết nhiều hơn Xương mấy cái?',
    'Bông tuyết có 5. Xương có 2. 5 trừ 2 bằng 3.',
    'Bông tuyết và Kỳ lân có tất cả bao nhiêu?',
    'Bông tuyết có 5. Kỳ lân có 4. 5 cộng 4 bằng 9.',
    'Bông tuyết và Xương có tất cả bao nhiêu?',
    'Bông tuyết có 5. Xương có 2. 5 cộng 2 bằng 7.',
    'Ngôi sao có 5. Ngôi sao nhiều nhất.',
    'Ngôi sao có 5. Vương miện có 2. 5 trừ 2 bằng 3.',
    'Ngôi sao và Bông hoa có tất cả bao nhiêu?',
    'Ngôi sao có 5. Bông hoa có 3. 5 cộng 3 bằng 8.',
    'Bông hoa có 3. Vương miện có 2. 3 trừ 2 bằng 1.',
    'Bông tuyết nhiều hơn Kỳ lân mấy cái?',
    'Bông tuyết có 5. Kỳ lân có 2. 5 trừ 2 bằng 3.',
    'Bông tuyết và Vương miện có tất cả bao nhiêu?',
    'Bông tuyết có 5. Vương miện có 3. 5 cộng 3 bằng 8.',
    'Bông tuyết có 5. Kỳ lân có 2. 5 cộng 2 bằng 7.',
    'Bông hoa có 6. Bông hoa nhiều nhất.',
    'Bông hoa nhiều hơn Xương mấy cái?',
    'Bông hoa có 6. Xương có 2. 6 trừ 2 bằng 4.',
    'Bông hoa và Ngôi sao có tất cả bao nhiêu?',
    'Bông hoa có 6. Ngôi sao có 4. 6 cộng 4 bằng 10.',
    'Ngôi sao nhiều hơn Xương mấy cái?',
    'Ngôi sao có 4. Xương có 2. 4 trừ 2 bằng 2.',
    'Bông tuyết có 9. Bông tuyết nhiều nhất.',
    'Ngôi sao có 2. Ngôi sao ít nhất.',
    'Bông tuyết nhiều hơn Ngôi sao mấy cái?',
    'Bông tuyết có 9. Ngôi sao có 2. 9 trừ 2 bằng 7.',
    'Bông tuyết có 9. Kỳ lân có 3. 9 cộng 3 bằng 12.',
    'Bông tuyết và Ngôi sao có tất cả bao nhiêu?',
    'Bông tuyết có 9. Ngôi sao có 2. 9 cộng 2 bằng 11.',
    'Xương có 8. Xương nhiều nhất.',
    'Bông hoa có 2. Bông hoa ít nhất.',
    'Xương nhiều hơn Bông hoa mấy cái?',
    'Xương có 8. Bông hoa có 2. 8 trừ 2 bằng 6.',
    'Xương và Vương miện có tất cả bao nhiêu?',
    'Xương có 8. Vương miện có 3. 8 cộng 3 bằng 11.',
    'Vương miện nhiều hơn Bông hoa mấy cái?',
    'Vương miện có 3. Bông hoa có 2. 3 trừ 2 bằng 1.',
    'Kỳ lân có 3. Kỳ lân ít nhất.',
    'Bông tuyết có 5. Kỳ lân có 3. 5 trừ 3 bằng 2.',
    'Bông tuyết có 5. Ngôi sao có 4. 5 cộng 4 bằng 9.',
    'Bông tuyết có 5. Kỳ lân có 3. 5 cộng 3 bằng 8.',
    'Bông hoa có 5. Vương miện có 2. 5 trừ 2 bằng 3.',
    'Bông hoa và Xương có tất cả bao nhiêu?',
    'Bông hoa có 5. Xương có 4. 5 cộng 4 bằng 9.',
    'Xương nhiều hơn Vương miện mấy cái?',
    'Xương có 4. Vương miện có 2. 4 trừ 2 bằng 2.',
    'Nghe trời rồi chạm tranh.',
    'Thử lại nhé',
    'Bài dễ chỉ được 1 sao khi đúng hết cả bài.',
    'Bài dễ cần đúng hết mới có 1 sao.',
    'Chạm quân của mình, rồi chạm ô muốn đi.',
    'Chạm quân cờ trước đã.',
    'Xe chỉ đi thẳng, ngang hoặc dọc.',
    'Tượng chỉ đi chéo.',
    'Hậu đi thẳng và đi chéo.',
    'Mã nhảy hai ô, rồi rẽ một ô.',
    'Xe đi thẳng. Hãy lấy ngôi sao.',
    'Xe đi thẳng đến ngôi sao.',
    'Xe đi ngang. Hãy lấy bông tuyết.',
    'Xe đi ngang đến bông tuyết.',
    'Tượng đi chéo. Hãy lấy ngôi sao.',
    'Tượng đi chéo đến ngôi sao.',
    'Tượng đi chéo. Hãy lấy bông tuyết.',
    'Tượng đi chéo đến bông tuyết.',
    'Hậu đi thẳng hoặc đi chéo. Hãy lấy bông tuyết và ngôi sao.',
    'Hậu đi được cả thẳng và chéo.',
    'Hậu ơi, hãy lấy ngôi sao và đến chỗ Pom.',
    'Hậu đi thẳng đến ngôi sao, rồi đến chỗ Pom.',
    'Mã nhảy hai ô rồi rẽ một ô. Hãy lấy ngôi sao và bông tuyết.',
    'Mã nhảy tiếp vài lần. Hãy lấy ngôi sao và bông tuyết.',
    'Mã nhảy hai ô rồi rẽ một ô để lấy hết.',
    'Mã nhảy hai ô rồi rẽ một ô. Hãy đến chỗ Pom.',
    'Mã nhảy hai ô rồi rẽ một ô đến chỗ Pom.',
    'Mã nhảy hai ô rồi rẽ một ô. Hãy lấy ngôi sao, bông tuyết và đến chỗ Pom.',
    'Mã nhảy hai ô rồi rẽ một ô, lấy hết đồ trên bàn.',
]


def fid(key):
    return hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]


def trim(path: Path):
    tmp = path.with_suffix(".trim.mp3")
    cmd = [
        "ffmpeg", "-y", "-i", str(path),
        "-af",
        "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-38dB:detection=peak,"
        "areverse,"
        "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-38dB:detection=peak,"
        "areverse",
        "-ar", "24000", "-ac", "1", "-b:a", "40k",
        str(tmp),
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    dur = probe(tmp)
    if dur < 0.18:
        tmp.unlink(missing_ok=True)
        return
    tmp.replace(path)


# A period makes HoaiMy rest for about a second. Keep a child's breath
# instead, and leave the shorter pauses after colons and commas.
LESSON_PAUSE_TARGET = 0.40
LESSON_PAUSE_TRIGGER = 0.58
LESSON_PAUSE_DB = -40.0


def cap_internal_silence(path: Path, target=LESSON_PAUSE_TARGET, trigger=LESSON_PAUSE_TRIGGER, thresh_db=LESSON_PAUSE_DB):
    """Shorten only the long silences inside a clip. Edges stay for trim()."""
    wav = path.with_suffix(".shape.wav")
    out_wav = path.with_suffix(".shaped.wav")
    tmp = path.with_suffix(".shaped.mp3")
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(path), "-ar", "24000", "-ac", "1", "-f", "wav", str(wav)],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True,
        )
        with wave.open(str(wav), "rb") as wf:
            sr = wf.getframerate()
            frames = wf.readframes(wf.getnframes())
        samples = array.array("h")
        samples.frombytes(frames)
        if not samples or sr < 8000:
            return
        thr = int(32768 * (10 ** (thresh_db / 20.0)))
        n = len(samples)
        target_n = int(round(target * sr))
        trigger_n = int(round(trigger * sr))
        runs = []
        i = 0
        while i < n:
            if abs(samples[i]) > thr:
                i += 1
                continue
            j = i + 1
            while j < n and abs(samples[j]) <= thr:
                j += 1
            runs.append((i, j))
            i = j
        pieces = []
        cursor = 0
        changed = False
        for start, end in runs:
            if start == 0 or end == n or end - start <= trigger_n:
                continue
            keep_to = start + target_n
            if keep_to >= end:
                continue
            pieces.append(samples[cursor:keep_to])
            cursor = end
            changed = True
        if not changed:
            return
        pieces.append(samples[cursor:])
        shaped = array.array("h")
        for piece in pieces:
            shaped.extend(piece)
        with wave.open(str(out_wav), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(shaped.tobytes())
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(out_wav), "-ar", "24000", "-ac", "1", "-b:a", "40k", str(tmp)],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True,
        )
        if probe(tmp) < 0.18:
            return
        tmp.replace(path)
    finally:
        wav.unlink(missing_ok=True)
        out_wav.unlink(missing_ok=True)
        tmp.unlink(missing_ok=True)


def probe(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        text=True,
    ).strip()
    try:
        return float(out)
    except ValueError:
        return 0


# Cheerful praise: a little slower, a little higher, one clip per exclamation.
PRAISE = [
    "Yahoooo!",
    "Ui ôi đỉnh thế!",
    "Yahiii giỏi quá!",
    "Woaaa siêu quá!",
    "Tuyệt cú mèo!",
    "Hoan hô bé!",
    "Đỉnh của chóp!",
    "Giỏi xuất sắc luôn!",
    "Hay quá trời!",
    "Úi giỏi quá đi!",
    "Chuẩn luôn!",
    "Xuất sắc!",
    "Ôi đúng rồi!",
    "Quá đỉnh!",
    "Giỏi quá xá!",
    "Bùng nổ luôn!",
    "Ô kê la!",
    "Tuyệt vời ông mặt trời!",
    "Đúng bài quá!",
    "Mê quá đi!",
    "Siêu luôn!",
    "Giỏi dữ vậy!",
    "Trời ơi giỏi!",
    "Đỉnh thật sự!",
    "Hay không chịu được!",
    "A ha đúng rồi!",
    "Quá đã!",
    "Giỏi hết chỗ nói!",
    "Elsa khen Mon giỏi quá!",
    "Pom vẫy đuôi rồi nè!",
    "Mon ơi giỏi quá!",
    "Mon đúng rồi nè!",
    "Mẹ Vy khen Mon giỏi lắm!",
    "Bố Hà vỗ tay cho Mon!",
    "Pom nhảy lên vì Mon!",
    "Mon làm được rồi!",
    "Siêu anh hùng Gin đỉnh quá!",
    "Gin ơi giỏi quá!",
    "Gin đúng rồi!",
    "Mẹ Vy khen Gin giỏi lắm!",
    "Bố Hà cười với Gin!",
    "Ô tô của Gin kêu bíp bíp!",
    "Gin làm được rồi!",
    "Pom vẫy đuôi cho Gin!",
    "Pom chạy vòng quanh!",
]
PRAISE_RATE = "+8%"
PRAISE_PITCH = "+36Hz"


async def synth(text, dest: Path, sem: asyncio.Semaphore, rate=RATE, pitch="+0Hz", force=False, shape=False):
    if dest.exists() and dest.stat().st_size > 800 and not force:
        return "skip"
    # Write beside the clip so a failed retry does not erase the previous take.
    tmp = dest.with_name(dest.stem + ".part.mp3")
    try:
        async with sem:
            comm = edge_tts.Communicate(text, VOICE, rate=rate, pitch=pitch)
            await comm.save(str(tmp))
        trim(tmp)
        if shape:
            cap_internal_silence(tmp)
        if not tmp.exists() or tmp.stat().st_size < 400:
            raise RuntimeError("too small")
        tmp.replace(dest)
        return "ok"
    except Exception as exc:
        print("FAIL", dest.name, text[:60], exc, flush=True)
        tmp.unlink(missing_ok=True)
        return "fail"


async def refresh_lesson_clips():
    """Replace TIMO clip bytes only. Manifest keys and filenames stay put."""
    prosody = load_timo_prosody()
    if len(prosody) < 200:
        raise SystemExit(f"expected the TIMO lessons, got {len(prosody)} lines")
    manifest = json.loads((OUT / "manifest.json").read_text(encoding="utf-8"))
    clips = manifest.get("clips") or {}
    missing = [key for key in prosody if key not in clips]
    if missing:
        raise SystemExit(f"TIMO keys missing from manifest: {len(missing)}")
    sem = asyncio.Semaphore(4)
    done = 0
    failed = []

    async def one(key, say):
        nonlocal done
        dest = ROOT / clips[key]
        status = "fail"
        for attempt in range(3):
            status = await synth(say, dest, sem, rate=RATE, pitch=PITCH, force=True, shape=True)
            if status == "ok":
                break
            await asyncio.sleep(1.2 * (attempt + 1))
        done += 1
        if status != "ok":
            failed.append(key)
            print("FAIL", clips[key], flush=True)
        elif done % 20 == 0:
            print(f"progress {done}/{len(prosody)}", flush=True)
        return status

    print(f"refresh {len(prosody)} TIMO clips", flush=True)
    await asyncio.gather(*(one(key, say) for key, say in prosody.items()))
    print(f"refreshed {done - len(failed)} failed {len(failed)}", flush=True)
    if failed:
        raise SystemExit(1)


async def main():
    if "--refresh-prosody" in sys.argv and "--force" not in sys.argv:
        await refresh_lesson_clips()
        return
    corpus = []
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if args:
        corpus = json.loads(Path(args[0]).read_text(encoding="utf-8"))
    clips = {}

    def add(say):
        key = normalize(say)
        if not key:
            return
        clips[key] = say_for(key, say)

    for n in range(0, 101):
        word = read_number(n)
        clips.setdefault(word, word)
    for phrase in PHRASES:
        add(phrase)
    sticker_js = (ROOT / "js" / "stickers.js").read_text(encoding="utf-8")
    for name in re.findall(r'name:\s*"([^"]+)"', sticker_js):
        add(name)
    praise_says = {}
    for phrase in PRAISE:
        key = normalize(phrase)
        if not key:
            continue
        praise_says[key] = phrase
        clips[key] = phrase
    for path in sorted((ROOT / "content" / "daily").glob("*.json")):
        try:
            daily = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            continue
        for line in daily.get("praise") or []:
            if re.match(r"(?i)^(bingo|hurrah|hurray|hooray|awesome|yay|well done|great job|super|fantastic|nice work|you did it|bravo|splendid|brilliant|superb|terrific|yippee)\b", str(line or "").strip()):
                continue
            key = normalize(line)
            if not key:
                continue
            praise_says[key] = line
            clips[key] = line
        for ex in daily.get("exercises") or []:
            for question in ex.get("questions") or []:
                if not isinstance(question, dict) or question.get("lang") == "en":
                    continue
                add(question.get("speak"))
                add(question.get("explain"))
                add(question.get("prompt"))
    for path in sorted((ROOT / "content" / "weekly").glob("*.json")):
        try:
            paper = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            continue
        groups = []
        if isinstance(paper.get("mon"), list):
            groups.append(paper["mon"])
        if isinstance(paper.get("gin"), list):
            groups.append(paper["gin"])
        if isinstance(paper.get("questions"), list):
            groups.append(paper["questions"])
        for group in groups:
            for question in group:
                add(question.get("speak"))
                add(question.get("explain"))
                add(question.get("prompt"))
    if len(args) > 1:
        for phrase in json.loads(Path(args[1]).read_text(encoding="utf-8")):
            add(phrase)
    # Dynamic lines are composed from number and phrase clips.
    # Keep every word so an unseen sentence can still be spoken from clips.
    for line in corpus:
        for word in normalize(line).split():
            if word and word not in clips:
                clips[word] = say_for(word, word)
    prev_path = OUT / "manifest.json"
    if prev_path.exists():
        prev = json.loads(prev_path.read_text(encoding="utf-8"))
        for key in (prev.get("clips") or {}):
            clips.setdefault(key, say_for(key, key))

    # TIMO lines keep a punctuated reading. This runs after the manifest
    # restore, so --force cannot put the old flat sentence back.
    prosody = load_timo_prosody()
    prosody_keys = set(prosody)
    for key, say in prosody.items():
        clips[key] = say

    OUT.mkdir(parents=True, exist_ok=True)
    jobs = []
    manifest = {}
    for key, say in sorted(clips.items()):
        name = fid(key) + ".mp3"
        manifest[key] = "assets/audio/" + name
        jobs.append((key, say, OUT / name))

    sem = asyncio.Semaphore(8)
    made = 0
    skipped = 0
    failed = 0
    async def run(key, say, dest):
        nonlocal made, skipped, failed
        styled = key in praise_says and key not in prosody_keys
        status = await synth(
            say,
            dest,
            sem,
            rate=PRAISE_RATE if styled else RATE,
            pitch=PRAISE_PITCH if styled else PITCH,
            force=styled or "--force" in sys.argv,
            shape=key in prosody_keys,
        )
        if status == "ok":
            made += 1
        elif status == "fail":
            failed += 1
        else:
            skipped += 1
        done = made + skipped + failed
        if done % 80 == 0:
            print(f"progress {done}/{len(jobs)}", flush=True)

    print(f"jobs {len(jobs)}", flush=True)
    await asyncio.gather(*(run(k, s, d) for k, s, d in jobs))
    print(f"failed {failed}", flush=True)
    manifest = {k: v for k, v in manifest.items() if (OUT / Path(v).name).exists()}
    doc = {"voice": VOICE, "rate": RATE, "pitch": PITCH, "praiseRate": PRAISE_RATE, "praisePitch": PRAISE_PITCH, "clips": manifest}
    (OUT / "manifest.json").write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    keep = {Path(v).name for v in manifest.values()}
    removed = 0
    for old in OUT.glob("*.mp3"):
        if old.name not in keep:
            old.unlink()
            removed += 1
    print(f"clips {len(manifest)} new {made} skipped {skipped} removed {removed}")


if __name__ == "__main__":
    asyncio.run(main())
