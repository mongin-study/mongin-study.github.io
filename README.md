# Học vui

Learning practice for two children on a shared pair of iPads. After a child is chosen, the app offers three subjects: **Toán**, **Tiếng Anh**, and **Tiếng Việt** (đánh vần). The whole site is static HTML, CSS, and JavaScript: open `index.html` with any static server, or host it on GitHub Pages. There is no build step. Regenerating spoken clips is optional (`scripts/build-audio.py`, `scripts/build-en-audio.py`).

- **Mon** (6, tiền tiểu học) — ice, snow, and Pom. Balanced math, English, and Vietnamese grade-1 phonics (chữ cái, dấu thanh, vần, đánh vần).
- **Gin** (3) — cars and animals. Counting and shapes, plus very simple letters, colors, and animals. Gin gets no addition, no subtraction, and no arithmetic word problems. Counting uses pictures, mostly 1–5, and sometimes up to 10.

Live site: [https://mongin-study.github.io](https://mongin-study.github.io)

## Run locally

```bash
python3 -m http.server 8743
```

Open `http://127.0.0.1:8743`. A plain file open (`file://`) will not load the daily JSON, the service worker, or Firebase.

On an iPad, use Safari → Share → Add to Home Screen. The app is a standalone PWA (`manifest.webmanifest` and `sw.js`).

## How a round works

The home screen is two big cards. There is no password. Each child has four categories:

| Category | Vietnamese |
| --- | --- |
| Arithmetic | Số học |
| Logical thinking | Tư duy logic |
| Number theory | Lý thuyết số |
| Geometry | Hình học |

Exercises live in `js/catalog.js`. Each entry points at a generator in `js/generators.js` plus a small `config`, so a new exercise is usually a few lines of data. Questions are objects (`choice`, `keypad`, `maker`, `select`, `order`) drawn by `js/engine.js`.

Stars are saved when a round is finished (not if it is quit halfway):

- 3 stars: every question right on the first try
- 2 stars: at least 60% right on the first try
- 1 star: at least one first-try correct
- 0 stars: finished, but none right on the first try

Gin gets a second try on a question. Only the first try counts toward stars.

## Scores on two iPads

Both tablets sign in with Firebase Anonymous Auth and share one family notebook:

```
families/nguyen/kids/{mon|gin}                         resetEpoch
families/nguyen/kids/{mon|gin}/days/{YYYY-MM-DD}       items[] for that day
families/nguyen/kids/{mon|gin}/weeks/{YYYY-MM-DD}      Monday–Sunday totals
families/nguyen/settings/rewards                       star targets [low, mid, high]
```

`js/firebase-sync.js` loads Firebase JS SDK 10 from `gstatic` (ES modules, no build). Firestore uses a persistent local cache, so a finished round is written locally and syncs when the network is back. `localStorage` key `hoc-vui-v1` is the offline copy. The leaderboard (Bảng xếp hạng) and the parent screen read that copy after it has been merged from Firestore, so either iPad shows both children’s stars.

Week boundaries are Monday through Sunday on the device clock.

Reward names are fixed (ice-tower milestones for Mon, race-track milestones for Gin). The three star targets are editable on the parent screen and stored in `families/nguyen/settings/rewards`.

The parent screen can download or copy a JSON backup and import one. Import **adds** rounds; it does not delete stars already in the notebook.

Security rules are in `firestore.rules` (deploy with the Firebase CLI when you are logged in):

```bash
firebase deploy --only firestore:rules --project mongin-study
```

In Firebase console → Authentication → Settings → Authorized domains, include `mongin-study.github.io` (and `localhost` for local testing). Anonymous sign-in must stay enabled.

## Add today’s exercises

Drop a file at `content/daily/YYYY-MM-DD.json`. The subject picker section **Bài mới hôm nay** loads the file for the device’s local date and shows every subject. Each subject menu shows only that subject’s new items. No code change is required. A daily job can commit that file.

`subject` is `math`, `english`, or `vietnamese`. If it is omitted, the exercise is treated as math. `category` must match a category of that subject (`arithmetic`, `logic`, `number`, `geometry` for math; `letters`, `tones`, `rhymes`, `spell`, `words` for Vietnamese; `letters`, `phonics`, `colors`, `numbers`, `animals`, `family`, `fruits`, `body`, `listen` for starter English, plus `reading`, `spelling`, `words`, and `sentences` for Mon’s higher English). Set `lang` to `en` on English questions so they are spoken with the English clips, not a Vietnamese voice.

For Mon’s English, add `"level": 1` to `4` so the daily card sits at her current step. Level 1 is the starter set. Level 2 is CVC reading, word families, and sight words. Level 3 is blends (`sh`, `ch`, `th`, `bl`…), listen-and-spell, opposites, action verbs, and the 300-word bank. Level 4 is sentence-to-picture reading, grammar (`this/these`, `a/an`, plurals, `is/are`, `in/on/under`, `can/can't`), question-answer listening, and short stories. Gin’s English ignores `level` and stays on the starter categories. Practice levels unlock with English stars (12, 30, 60) or when the previous level is above 85% after at least 8 questions. A daily item is still shown for that day even when its practice level is locked, so a planned lesson can aim at her current level. A spelling question uses `"kind": "spell"` and `"word": "sun"` (letters she taps, 2–7 letters, no repeated letter).

```json
{
  "date": "2026-11-02",
  "exercises": [
    {
      "id": "daily-2026-11-02-mon-snow",
      "child": "mon",
      "subject": "math",
      "category": "arithmetic",
      "title": "Cộng nhanh",
      "icon": "❄️",
      "questions": [
        {
          "kind": "choice",
          "lang": "vi",
          "prompt": "5 + 3 = ?",
          "speak": "Năm cộng ba bằng mấy?",
          "choices": [
            { "text": "8", "correct": true },
            { "text": "7", "correct": false }
          ]
        }
      ]
    },
    {
      "id": "daily-2026-11-02-mon-en",
      "child": "mon",
      "subject": "english",
      "category": "listen",
      "title": "Nghe con mèo",
      "icon": "🐱",
      "questions": [
        {
          "kind": "choice",
          "lang": "en",
          "prompt": "Tap what you hear",
          "speak": "Tap the cat.",
          "choices": [
            { "emoji": "🐱", "correct": true },
            { "emoji": "🐶", "correct": false }
          ]
        }
      ]
    },
    {
      "id": "daily-2026-11-02-mon-seq",
      "child": "mon",
      "category": "logic",
      "title": "Dãy số băng",
      "icon": "➡️",
      "generator": "sequence",
      "config": { "count": 4, "steps": [1, 2], "digits": 1, "max": 9, "input": "choice" }
    }
  ]
}
```

`child` is `mon` or `gin`. Use either a `questions` array or a `generator` name plus `config`. Stars from every subject add into the same weekly total. The leaderboard and the parent view also show Toán, Tiếng Anh, and Tiếng Việt separately. Reward targets use the total.

### Gin, 3 tuổi

Gin (3 tuổi) gets no addition, no subtraction, and no arithmetic word problems. That covers the daily file, the weekly paper, practice cards, the shop, Ngôi nhà số, and any generator fallback. If a card would only be `+` or `−`, it is hidden for Gin or switched to counting. Counting uses pictures, mostly 1–5, and sometimes up to 10. He can also match a number to a group, compare more and fewer with pictures, say the next number up to 10 with pictures beside it, and work on shapes, colors, big/small, and on/under. Do not ask him how many sides a shape has. Mon’s addition, subtraction, and story problems stay as they are. One Gin explanation is a single short sentence, with no “cộng” or “trừ”.

### Bài toán có lời

Story problems are for Mon only. They use the family, not Elsa or a superhero. Elsa and the superhero stay on the pictures and in praise ("Elsa khen Mon giỏi quá!"). Names: **Mẹ Vy**, **Bố Hà**, **Mon**, **Gin**, and sometimes **ông**, **bà**, or **Pom**. Mon's story may include Gin. Objects are everyday things, and the question repeats the same unit noun, then closes with **Vậy**:

`Mẹ Vy có 2 cái kẹo, Gin có 2 cái kẹo. Vậy tổng cộng có bao nhiêu cái kẹo?`

Units: `cái kẹo`, `cái bánh`, `quả táo`, `chiếc ô tô đồ chơi`, `cây bút màu`, `quả bóng bay`. `speak` is that sentence with the digits as words (`hai`, not `2`). A subtraction sounds like: `Mon có 8 quả táo. Mon cho Gin 3 quả táo. Vậy Mon còn bao nhiêu quả táo?` The practice bank is `wordProblem` in `js/generators.js`. `node scripts/daily-content.mjs YYYY-MM-DD` only wires the English listening exercise; write the math stories in the daily JSON by hand in this pattern.

Each question should include `explain`: one or two short Vietnamese sentences, read aloud after a wrong answer and after a correct answer on a hard exercise. For Mon’s adding and subtracting, count on: `Chín cộng tám. Đếm thêm tám từ chín: mười, mười một, ... mười bảy.` Gin’s explanation stays one short sentence and does not teach addition or subtraction. Then run `scripts/build-audio.py` so HoaiMy records the new lines.

### Đánh vần nâng cao (Mon)

Mon's spelling practice has three harder sets in the **Đánh vần** menu, built by the `viSpellPlus` generator in `js/learn.js`:

| Practice | `config.stage` | What it drills |
| --- | --- | --- |
| Đánh vần có vần | `van` | vần with two letters: `an, am, ai, ao, eo, ôi, ơi, ui, ong, at…` (cam, táo, mèo, bàn, bóng) |
| Âm ghép | `ghep` | two-letter onsets: `ch, nh, th, kh, ph, gh, ng, tr, gi, qu` (nhà, chó, thỏ, phở, khỉ) |
| Thử thách đánh vần | `mix` | both together (chim, chân, trăng, nhện, khăn, giỏi) |

Each question is one of `build` (đánh vần → chọn tiếng), `rhyme` (tiếng có vần gì), `onset` (bắt đầu bằng âm gì), `picture` (tranh → chữ đúng) or `hear` (nghe → chữ đúng). Wrong answers differ by one part — the tone, a look-alike onset, or a near rhyme — so a mistake shows which part she missed. A daily file can use it directly, e.g. `"generator": "viSpellPlus", "config": { "stage": "ghep", "count": 8 }`, or write fixed questions in the same style. Spelling earns ×3 stars.

### Lời khen mỗi ngày

Add a top-level `praise` array of a few fresh Vietnamese cheers. They join the built-in bank for that day. Record them with the same audio script (cheerful HoaiMy, a bit slower and higher).

```json
"praise": ["Hôm nay Mon tỏa sáng quá!", "Gin ơi mẹ tự hào lắm!"]
```

### Lật thẻ và album sticker

`content/memory/decks.json` holds the default pairs. A daily file may add more with a top-level `memory` array (`child`, `title`, `pairs` of 3 to 6). Gin’s decks stay at 3–4 pairs (colors, animals, cars). Mon’s can add letter–sound and number–picture pairs, up to 6. Memory is a hard round for Mon (×3 stars).

Sticker purchases do not change saved scores or the 15/30/50 targets. The album spends only this week’s stars that have not been spent yet, stored in `families/nguyen/stickerAlbums/{mon|gin}`.

### Xếp hình và cửa hàng của Pom

Two play activities sit on the child home screen, and again inside Toán (Xếp hình under Hình học, Cửa hàng under Số học). They do not write the star notebook, Firestore, or the sticker album. Stars drawn at the end follow the same harder-work / easy-cap counts as other rounds, and stay on that screen only.

| Activity | Mon | Gin |
| --- | --- | --- |
| Xếp hình vào khung | `#/tangram/mon` — 10 silhouettes (Elsa's castle, Rapunzel's tower, Pom, star, heart, unicorn, and others). Drag triangles, squares, and parallelograms. Tap a piece or **Xoay** to turn it. | `#/tangram/gin` — 4 short puzzles, 2–3 large pieces (shield, house, rocket, superhero). |
| Cửa hàng của Pom | `#/shop/mon` — 10 questions: exact notes, adding prices, paying 5.000đ, and making change. A wrong answer is explained aloud. | `#/shop/gin` — 6 picture taps: coins, notes, and Pom's ice cream. A second try, same as other Gin questions. |

A correct placement or answer plays the ting. Spoken praise (HoaiMy, and only that child's lines) happens on every 5th success. Play money is 1.000, 2.000, and 5.000 đồng. It is not the sticker album.

### Bài kiểm tra tuần

`content/weekly/YYYY-MM-DD.json` is the Saturday (Asia/Bangkok) paper. `mon` is about 25 mixed questions; `gin` is 8 listening taps, with no addition, subtraction, or arithmetic word problems. Each question needs `explain`. If the file is missing, the app builds a fallback from the generators. Gin’s fallback is English listening only. One try on Saturday, or Sunday if it was missed. Results go to `families/nguyen/weeklyTests` and the parent screen.

Generator names: `addition`, `subtraction`, `nextPrev`, `wordProblem`, `numberBond`, `missingPart`, `sequence`, `oddOneOut`, `compareExpr`, `orderNumbers`, `oddEven`, `compareNumbers`, `skipCount`, `placeValue`, `shapeName`, `countSides`, `countVertices`, `symmetry`, `position`, `moreSides`, `countObjects`, `matchNumberGroup`, `maker`, `moreLess`, `sizeCompare`, `patternNext`, `findShape`, `matchShape`, `colorMatch`, `sameColor`.

Question kinds:

- `choice` — `choices[]` with exactly one `correct: true`. Optional `shape`, `color`, `size`, `emojis`, `scene`.
- `keypad` — numeric `answer`.
- `maker` — tap until `answer` icons exist.
- `select` — `mode: "targets"` and `items[]` with `target: true`.
- `order` — `tokens[]` with `order` starting at 0.

`scene.layout` may be `equation`, `digit`, `emojis`, `shapes`, `pattern`, `mirror`, `zones`, `sides`, `blocks`, `pairs`, or `bond`. Text is shown as text, not HTML.

Vietnamese is spoken with recorded HoaiMy clips in `assets/audio/`. English questions (`lang: "en"`) use recorded Ana clips in `assets/audio/en/`. A line is never read with the other language’s voice. If a clip is missing, the app waits for `speechSynthesis` and uses only a `vi` voice (iOS: Linh) or an `en-US` voice (Ana). `+`, `−`, `=`, `?`, emoji, and digits in Vietnamese lines are turned into Vietnamese words before anything is spoken.

## GitHub Pages

The site is the root of [mongin-study/mongin-study.github.io](https://github.com/mongin-study/mongin-study.github.io), branch `main`. `.nojekyll` is present so Pages serves the files as-is.

1. Push `main`.
2. In the repo: Settings → Pages → Deploy from branch `main` / `/ (root)`.
3. Wait until `https://mongin-study.github.io` serves `index.html`.

## Layout

```
index.html              shell
css/app.css             layout, both themes
js/catalog.js           exercise list
js/generators.js        procedural questions
js/engine.js            play UI
js/app.js               screens
js/firebase-sync.js     Anonymous Auth + Firestore
js/storage.js           local cache, weeks, backup
content/daily/          one JSON file per date
firestore.rules         read/write for signed-in users under /families/{fam}/**
sw.js                   offline cache
```

Mon and Gin’s photos are the round avatars on the choose-child screen, in each child’s header, and on the leaderboard (`assets/kids/mon.webp`, `assets/kids/gin.webp`). Pom and the tower stay with Mon, and the toy car stays with Gin. The ice princess and the tiger still show when a round is finished. No studio artwork.

Nunito is under the SIL Open Font License (`fonts/OFL.txt`).

## Thêm bài mỗi ngày

Tạo file `content/daily/năm-tháng-ngày.json` (ví dụ `2026-11-02.json`). Sáng hôm đó, vào **Bài mới hôm nay**. Không cần sửa code.

Phần **Phụ huynh xem sao** có sao từng ngày, tổng tuần (thứ Hai–Chủ nhật), mốc thưởng, và nút tải hoặc dán bản sao JSON. Hai iPad nhìn chung một sổ khi có mạng.
