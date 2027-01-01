(function (HV) {
  "use strict";

  var U = HV.util;
  var el = U.el;
  var KEY = "hoc-vui-stickers";

  var CATALOG = [
    { id: "elsa-plain", name: "Elsa thường", emoji: "👸", cost: 6, tier: "easy", who: "mon", group: "Elsa" },
    { id: "elsa-smile", name: "Elsa vui", emoji: "😊", cost: 6, tier: "easy", who: "mon", group: "Elsa" },
    { id: "elsa-glitter", name: "Elsa lấp lánh", emoji: "✨", cost: 6, tier: "easy", who: "mon", group: "Elsa" },
    { id: "elsa-ice", name: "Elsa băng", emoji: "🧊", cost: 8, tier: "easy", who: "mon", group: "Elsa" },
    { id: "elsa-snow", name: "Elsa tuyết", emoji: "❄️", cost: 8, tier: "easy", who: "mon", group: "Elsa" },
    { id: "elsa-wand", name: "Elsa đũa phép", emoji: "🪄", cost: 8, tier: "easy", who: "mon", group: "Elsa" },
    { id: "elsa-heart", name: "Elsa trái tim", emoji: "💖", cost: 12, tier: "mid", who: "mon", group: "Elsa" },
    { id: "elsa-blue", name: "Elsa váy xanh", emoji: "👗💙", cost: 12, tier: "mid", who: "mon", group: "Elsa" },
    { id: "elsa-flake", name: "Elsa bông tuyết", emoji: "❄️", cost: 14, tier: "mid", who: "mon", group: "Elsa" },
    { id: "elsa-purple", name: "Elsa váy tím", emoji: "👗💜", cost: 14, tier: "mid", who: "mon", group: "Elsa" },
    { id: "elsa-olaf", name: "Elsa và Olaf", emoji: "⛄", cost: 14, tier: "mid", who: "mon", group: "Elsa" },
    { id: "elsa-dress", name: "Váy Elsa", emoji: "👗", cost: 16, tier: "mid", who: "mon", group: "Elsa" },
    { id: "elsa-pink", name: "Elsa váy hồng", emoji: "👗💗", cost: 16, tier: "mid", who: "mon", group: "Elsa" },
    { id: "elsa-anna", name: "Elsa và Anna", emoji: "👭", cost: 16, tier: "mid", who: "mon", group: "Elsa" },
    { id: "elsa-magic", name: "Elsa phép thuật", emoji: "🪄", cost: 24, tier: "rare", who: "mon", group: "Elsa" },
    { id: "elsa-sven", name: "Elsa và Sven", emoji: "🦌", cost: 24, tier: "rare", who: "mon", group: "Elsa" },
    { id: "elsa-star", name: "Elsa ngôi sao", emoji: "⭐", cost: 24, tier: "rare", who: "mon", group: "Elsa" },
    { id: "elsa-rainbow", name: "Elsa cầu vồng", emoji: "🌈", cost: 26, tier: "rare", who: "mon", group: "Elsa" },
    { id: "elsa-crown", name: "Vương miện Elsa", emoji: "👑", cost: 28, tier: "rare", who: "mon", group: "Elsa" },
    { id: "elsa-castle", name: "Elsa lâu đài", emoji: "🏰", cost: 28, tier: "rare", who: "mon", group: "Elsa" },
    { id: "elsa-princess", name: "Elsa công chúa", emoji: "👸👑", cost: 40, tier: "legend", who: "mon", group: "Elsa" },
    { id: "elsa-trio", name: "Elsa, Anna và Olaf", emoji: "👭", cost: 44, tier: "legend", who: "mon", group: "Elsa" },
    { id: "elsa-queen", name: "Nữ hoàng băng", emoji: "👑❄️", cost: 48, tier: "legend", who: "mon", group: "Elsa" },
    { id: "elsa-sky", name: "Elsa bầu trời sao", emoji: "🌌", cost: 52, tier: "legend", who: "mon", group: "Elsa" },
    { id: "elsa-legend", name: "Elsa huyền thoại", emoji: "🌟", cost: 60, tier: "legend", who: "mon", group: "Elsa" },
    { id: "rapunzel-smile", name: "Rapunzel cười", emoji: "😊", cost: 6, tier: "easy", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-smile.svg" },
    { id: "rapunzel-hair", name: "Tóc vàng dài", emoji: "💇", cost: 6, tier: "easy", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-hair.svg" },
    { id: "rapunzel-flower", name: "Hoa hồng tháp", emoji: "🌸", cost: 6, tier: "easy", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-flower.svg" },
    { id: "rapunzel-sun", name: "Nắng ban mai", emoji: "☀️", cost: 8, tier: "easy", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-sun.svg" },
    { id: "rapunzel-ribbon", name: "Nơ tím oải hương", emoji: "🎀", cost: 8, tier: "easy", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-ribbon.svg" },
    { id: "rapunzel-gown", name: "Váy tím Rapunzel", emoji: "👗", cost: 12, tier: "mid", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-gown.svg" },
    { id: "rapunzel-braid", name: "Bím tóc vàng", emoji: "💛", cost: 14, tier: "mid", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-braid.svg" },
    { id: "rapunzel-lantern", name: "Đèn lồng ấm", emoji: "🏮", cost: 14, tier: "mid", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-lantern.svg" },
    { id: "rapunzel-chameleon", name: "Tắc kè bạn", emoji: "🦎", cost: 14, tier: "mid", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-chameleon.svg" },
    { id: "rapunzel-wreath", name: "Vòng hoa Rapunzel", emoji: "💐", cost: 16, tier: "mid", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-wreath.svg" },
    { id: "rapunzel-friend", name: "Rapunzel và tắc kè", emoji: "🦎", cost: 16, tier: "mid", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-friend.svg" },
    { id: "rapunzel-window", name: "Cửa sổ tháp", emoji: "🪟", cost: 24, tier: "rare", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-window.svg" },
    { id: "rapunzel-crown", name: "Vương miện hoa", emoji: "👑", cost: 24, tier: "rare", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-crown.svg" },
    { id: "rapunzel-magic", name: "Tóc phép thuật", emoji: "✨", cost: 26, tier: "rare", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-magic.svg" },
    { id: "rapunzel-tower", name: "Tháp Rapunzel", emoji: "🏰", cost: 28, tier: "rare", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-tower.svg" },
    { id: "rapunzel-boat", name: "Thuyền hoa", emoji: "⛵", cost: 28, tier: "rare", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-boat.svg" },
    { id: "rapunzel-lanterns", name: "Đêm đèn lồng", emoji: "🏮", cost: 40, tier: "legend", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-lanterns.svg" },
    { id: "rapunzel-princess", name: "Công chúa Rapunzel", emoji: "👸", cost: 48, tier: "legend", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-princess.svg" },
    { id: "rapunzel-kingdom", name: "Vương quốc đèn", emoji: "🌟", cost: 60, tier: "legend", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-kingdom.svg" },
    { id: "uni-white", name: "Kỳ lân trắng", emoji: "🦄", cost: 6, tier: "easy", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-white.svg" },
    { id: "uni-pink", name: "Kỳ lân hồng", emoji: "💗", cost: 6, tier: "easy", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-pink.svg" },
    { id: "star-smile", name: "Ngôi sao cười", emoji: "⭐", cost: 6, tier: "easy", who: "mon", group: "Kỳ lân", src: "assets/stickers/star-smile.svg" },
    { id: "uni-baby", name: "Kỳ lân tí hon", emoji: "🦄", cost: 8, tier: "easy", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-baby.svg" },
    { id: "spark-heart", name: "Tim lấp lánh", emoji: "💖", cost: 8, tier: "easy", who: "mon", group: "Kỳ lân", src: "assets/stickers/spark-heart.svg" },
    { id: "pony-cream", name: "Pony kem", emoji: "🐴", cost: 8, tier: "easy", who: "mon", group: "Kỳ lân", src: "assets/stickers/pony-cream.svg" },
    { id: "uni-pastel", name: "Kỳ lân pastel", emoji: "🦄", cost: 12, tier: "mid", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-pastel.svg" },
    { id: "wand-pink", name: "Đũa phép hồng", emoji: "🪄", cost: 12, tier: "mid", who: "mon", group: "Kỳ lân", src: "assets/stickers/wand-pink.svg" },
    { id: "uni-mane", name: "Bờm cầu vồng", emoji: "🌈", cost: 14, tier: "mid", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-mane.svg" },
    { id: "uni-stars", name: "Kỳ lân ngắm sao", emoji: "⭐", cost: 14, tier: "mid", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-stars.svg" },
    { id: "flower-magic", name: "Hoa phép màu", emoji: "🌷", cost: 14, tier: "mid", who: "mon", group: "Kỳ lân", src: "assets/stickers/flower-magic.svg" },
    { id: "pony-pink", name: "Pony má hồng", emoji: "🐴", cost: 16, tier: "mid", who: "mon", group: "Kỳ lân", src: "assets/stickers/pony-pink.svg" },
    { id: "uni-fly", name: "Kỳ lân bay", emoji: "✨", cost: 24, tier: "rare", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-fly.svg" },
    { id: "rainbow-arch", name: "Cầu vồng kẹo", emoji: "🌈", cost: 24, tier: "rare", who: "mon", group: "Kỳ lân", src: "assets/stickers/rainbow-arch.svg" },
    { id: "uni-rainbow", name: "Kỳ lân cầu vồng", emoji: "🦄", cost: 26, tier: "rare", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-rainbow.svg" },
    { id: "wand-star", name: "Đũa sao vàng", emoji: "🪄", cost: 26, tier: "rare", who: "mon", group: "Kỳ lân", src: "assets/stickers/wand-star.svg" },
    { id: "carriage-flower", name: "Xe ngựa hoa", emoji: "🎠", cost: 28, tier: "rare", who: "mon", group: "Kỳ lân", src: "assets/stickers/carriage-flower.svg" },
    { id: "uni-cloud", name: "Kỳ lân trên mây", emoji: "☁️", cost: 28, tier: "rare", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-cloud.svg" },
    { id: "uni-crown", name: "Kỳ lân vương miện", emoji: "👑", cost: 40, tier: "legend", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-crown.svg" },
    { id: "uni-legend", name: "Kỳ lân huyền thoại", emoji: "🌟", cost: 52, tier: "legend", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-legend.svg" },
    { id: "dream-sky", name: "Bầu trời cổ tích", emoji: "🌙", cost: 60, tier: "legend", who: "mon", group: "Kỳ lân", src: "assets/stickers/dream-sky.svg" },
    { id: "hero-mask", name: "Mặt nạ anh hùng", emoji: "🎭", cost: 8, tier: "easy", who: "gin", group: "Anh hùng" },
    { id: "hero-cape", name: "Áo choàng", emoji: "🦸", cost: 16, tier: "mid", who: "gin", group: "Anh hùng" },
    { id: "hero-bolt", name: "Tia sét vàng", emoji: "⚡", cost: 28, tier: "rare", who: "gin", group: "Anh hùng" },
    { id: "puppy-nap", name: "Pom ngủ", emoji: "🐶", cost: 6, tier: "easy", who: "both", group: "Pom" },
    { id: "puppy-sit", name: "Pom ngồi", emoji: "🐶", cost: 8, tier: "easy", who: "both", group: "Pom" },
    { id: "puppy-heart", name: "Pom và tim", emoji: "💛", cost: 16, tier: "mid", who: "both", group: "Pom" },
    { id: "puppy-gold", name: "Pom hiếm", emoji: "🌟", cost: 28, tier: "rare", who: "both", group: "Pom" },
    { id: "puppy-crown", name: "Pom vương miện", emoji: "🐶👑", cost: 40, tier: "legend", who: "both", group: "Pom" },
    { id: "hero-shield", name: "Khiên anh hùng", emoji: "🛡️", cost: 6, tier: "easy", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-shield.svg" },
    { id: "hero-fly", name: "Anh hùng bay", emoji: "🦸", cost: 8, tier: "easy", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-fly.svg" },
    { id: "hero-fist", name: "Nắm đấm sức mạnh", emoji: "✊", cost: 8, tier: "easy", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-fist.svg" },
    { id: "hero-star", name: "Sao anh hùng", emoji: "⭐", cost: 12, tier: "mid", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-star.svg" },
    { id: "hero-robo", name: "Rô-bốt bạn", emoji: "🤖", cost: 14, tier: "mid", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-robo.svg" },
    { id: "hero-night", name: "Anh hùng đêm", emoji: "🌙", cost: 16, tier: "mid", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-night.svg" },
    { id: "hero-team", name: "Đội anh hùng", emoji: "🦸", cost: 24, tier: "rare", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-team.svg" },
    { id: "hero-gold", name: "Anh hùng vàng", emoji: "✨", cost: 28, tier: "rare", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-gold.svg" },
    { id: "hero-city", name: "Thành phố anh hùng", emoji: "🌃", cost: 40, tier: "legend", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-city.svg" },
    { id: "hero-legend", name: "Anh hùng huyền thoại", emoji: "🌟", cost: 52, tier: "legend", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-legend.svg" },
    { id: "veh-fire", name: "Xe cứu hỏa", emoji: "🚒", cost: 6, tier: "easy", who: "gin", group: "Xe cộ", src: "assets/stickers/veh-fire.svg" },
    { id: "veh-police", name: "Xe cảnh sát", emoji: "🚓", cost: 8, tier: "easy", who: "gin", group: "Xe cộ", src: "assets/stickers/veh-police.svg" },
    { id: "veh-rocket", name: "Tên lửa", emoji: "🚀", cost: 8, tier: "easy", who: "gin", group: "Xe cộ", src: "assets/stickers/veh-rocket.svg" },
    { id: "veh-train", name: "Tàu hỏa", emoji: "🚂", cost: 12, tier: "mid", who: "gin", group: "Xe cộ", src: "assets/stickers/veh-train.svg" },
    { id: "veh-digger", name: "Xe xúc", emoji: "🚜", cost: 12, tier: "mid", who: "gin", group: "Xe cộ", src: "assets/stickers/veh-digger.svg" },
    { id: "veh-plane", name: "Máy bay", emoji: "✈️", cost: 14, tier: "mid", who: "gin", group: "Xe cộ", src: "assets/stickers/veh-plane.svg" },
    { id: "veh-boat", name: "Tàu thủy", emoji: "🚢", cost: 16, tier: "mid", who: "gin", group: "Xe cộ", src: "assets/stickers/veh-boat.svg" },
    { id: "veh-race", name: "Xe đua đỏ", emoji: "🏎️", cost: 16, tier: "mid", who: "gin", group: "Xe cộ", src: "assets/stickers/veh-race.svg" },
    { id: "veh-sub", name: "Tàu ngầm", emoji: "🛳️", cost: 24, tier: "rare", who: "gin", group: "Xe cộ", src: "assets/stickers/veh-sub.svg" },
    { id: "veh-ufo", name: "Đĩa bay", emoji: "🛸", cost: 28, tier: "rare", who: "gin", group: "Xe cộ", src: "assets/stickers/veh-ufo.svg" },
    { id: "dino-egg", name: "Trứng khủng long", emoji: "🥚", cost: 6, tier: "easy", who: "gin", group: "Khủng long", src: "assets/stickers/dino-egg.svg" },
    { id: "dino-long", name: "Cổ dài dễ thương", emoji: "🦕", cost: 6, tier: "easy", who: "gin", group: "Khủng long", src: "assets/stickers/dino-long.svg" },
    { id: "dino-baby", name: "Khủng long con", emoji: "🐣", cost: 8, tier: "easy", who: "gin", group: "Khủng long", src: "assets/stickers/dino-baby.svg" },
    { id: "dino-trex", name: "Khủng long bạo chúa", emoji: "🦖", cost: 8, tier: "easy", who: "gin", group: "Khủng long", src: "assets/stickers/dino-trex.svg" },
    { id: "dino-tri", name: "Ba sừng vui", emoji: "🦕", cost: 12, tier: "mid", who: "gin", group: "Khủng long", src: "assets/stickers/dino-tri.svg" },
    { id: "dino-fly", name: "Khủng long bay", emoji: "🦇", cost: 14, tier: "mid", who: "gin", group: "Khủng long", src: "assets/stickers/dino-fly.svg" },
    { id: "dino-stego", name: "Lưng gai", emoji: "🦕", cost: 16, tier: "mid", who: "gin", group: "Khủng long", src: "assets/stickers/dino-stego.svg" },
    { id: "dino-roar", name: "Khủng long gầm", emoji: "🦖", cost: 24, tier: "rare", who: "gin", group: "Khủng long", src: "assets/stickers/dino-roar.svg" },
    { id: "dino-king", name: "Vua khủng long", emoji: "👑", cost: 40, tier: "legend", who: "gin", group: "Khủng long", src: "assets/stickers/dino-king.svg" },
    { id: "pix-alien", name: "Bạn xanh ba mắt", emoji: "👽", cost: 6, tier: "easy", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-alien.svg" },
    { id: "pix-nemo", name: "Nemo bơi", emoji: "🐠", cost: 8, tier: "easy", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-nemo.svg" },
    { id: "pix-mickey", name: "Mickey vui", emoji: "🐭", cost: 8, tier: "easy", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-mickey.svg" },
    { id: "pix-forky", name: "Forky vui", emoji: "🍴", cost: 8, tier: "easy", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-forky.svg" },
    { id: "pix-woody", name: "Woody cao bồi", emoji: "🤠", cost: 12, tier: "mid", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-woody.svg" },
    { id: "pix-mater", name: "Mater kéo xe", emoji: "🚚", cost: 12, tier: "mid", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-mater.svg" },
    { id: "pix-dory", name: "Dory xanh", emoji: "🐟", cost: 12, tier: "mid", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-dory.svg" },
    { id: "pix-buzz", name: "Buzz phi hành", emoji: "🧑‍🚀", cost: 14, tier: "mid", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-buzz.svg" },
    { id: "pix-simba", name: "Simba sư tử", emoji: "🦁", cost: 14, tier: "mid", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-simba.svg" },
    { id: "pix-mike", name: "Mike một mắt", emoji: "👁️", cost: 14, tier: "mid", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-mike.svg" },
    { id: "pix-stitch", name: "Stitch tinh nghịch", emoji: "💙", cost: 16, tier: "mid", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-stitch.svg" },
    { id: "pix-mcqueen", name: "McQueen đỏ", emoji: "🚗", cost: 16, tier: "mid", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-mcqueen.svg" },
    { id: "pix-walle", name: "Wall-e hộp", emoji: "🤖", cost: 16, tier: "mid", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-walle.svg" },
    { id: "pix-sully", name: "Sully lông xù", emoji: "👹", cost: 24, tier: "rare", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-sully.svg" },
    { id: "pix-baymax", name: "Baymax ôm", emoji: "🤍", cost: 28, tier: "rare", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-baymax.svg" },
    { id: "pix-buzz-fly", name: "Buzz bay cao", emoji: "🚀", cost: 40, tier: "legend", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-buzz-fly.svg" },
    { id: "pix-simba-rock", name: "Simba trên đá", emoji: "🦁", cost: 48, tier: "legend", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-simba-rock.svg" },
    { id: "pix-mickey-star", name: "Mickey ngôi sao", emoji: "⭐", cost: 60, tier: "legend", who: "gin", group: "Phiêu lưu", src: "assets/stickers/pix-mickey-star.svg" },
    { id: "fun-panda", name: "Gấu trúc ăn tre", emoji: "🐼", cost: 6, tier: "easy", who: "gin", group: "Thú vui", src: "assets/stickers/fun-panda.svg" },
    { id: "fun-cat", name: "Mèo đeo kính", emoji: "🐱", cost: 6, tier: "easy", who: "gin", group: "Thú vui", src: "assets/stickers/fun-cat.svg" },
    { id: "fun-frog", name: "Ếch nhảy", emoji: "🐸", cost: 6, tier: "easy", who: "gin", group: "Thú vui", src: "assets/stickers/fun-frog.svg" },
    { id: "fun-monkey", name: "Khỉ đu dây", emoji: "🐵", cost: 8, tier: "easy", who: "gin", group: "Thú vui", src: "assets/stickers/fun-monkey.svg" },
    { id: "fun-penguin", name: "Cánh cụt trượt", emoji: "🐧", cost: 8, tier: "easy", who: "gin", group: "Thú vui", src: "assets/stickers/fun-penguin.svg" },
    { id: "fun-bunny", name: "Thỏ cà rốt", emoji: "🐰", cost: 8, tier: "easy", who: "gin", group: "Thú vui", src: "assets/stickers/fun-bunny.svg" },
    { id: "fun-pig", name: "Heo đội mũ", emoji: "🐷", cost: 8, tier: "easy", who: "gin", group: "Thú vui", src: "assets/stickers/fun-pig.svg" },
    { id: "fun-elephant", name: "Voi phun nước", emoji: "🐘", cost: 12, tier: "mid", who: "gin", group: "Thú vui", src: "assets/stickers/fun-elephant.svg" },
    { id: "fun-bear", name: "Gấu ôm mật", emoji: "🐻", cost: 12, tier: "mid", who: "gin", group: "Thú vui", src: "assets/stickers/fun-bear.svg" },
    { id: "fun-owl", name: "Cú đội mũ", emoji: "🦉", cost: 12, tier: "mid", who: "gin", group: "Thú vui", src: "assets/stickers/fun-owl.svg" },
    { id: "fun-hippo", name: "Hà mã cười", emoji: "🦛", cost: 14, tier: "mid", who: "gin", group: "Thú vui", src: "assets/stickers/fun-hippo.svg" },
    { id: "fun-fox", name: "Cáo tinh nghịch", emoji: "🦊", cost: 14, tier: "mid", who: "gin", group: "Thú vui", src: "assets/stickers/fun-fox.svg" },
    { id: "fun-giraffe", name: "Hươu cao cổ", emoji: "🦒", cost: 14, tier: "mid", who: "gin", group: "Thú vui", src: "assets/stickers/fun-giraffe.svg" },
    { id: "fun-uni", name: "Kỳ lân con Gin", emoji: "🦄", cost: 16, tier: "mid", who: "gin", group: "Thú vui", src: "assets/stickers/fun-uni.svg" },
    { id: "fun-croc", name: "Cá sấu cười", emoji: "🐊", cost: 16, tier: "mid", who: "gin", group: "Thú vui", src: "assets/stickers/fun-croc.svg" },
    { id: "fun-lion", name: "Sư tử ngáp", emoji: "🦁", cost: 24, tier: "rare", who: "gin", group: "Thú vui", src: "assets/stickers/fun-lion.svg" },
    { id: "fun-party", name: "Khỉ liên hoan", emoji: "🎉", cost: 28, tier: "rare", who: "gin", group: "Thú vui", src: "assets/stickers/fun-party.svg" },
    { id: "cute-bird", name: "Chim hồng", emoji: "🐦", cost: 6, tier: "easy", who: "mon", group: "Thú vui", src: "assets/stickers/cute-bird.svg" },
    { id: "cute-bunny", name: "Thỏ nơ hồng", emoji: "🐰", cost: 6, tier: "easy", who: "mon", group: "Thú vui", src: "assets/stickers/cute-bunny.svg" },
    { id: "cute-panda", name: "Gấu trúc má hồng", emoji: "🐼", cost: 6, tier: "easy", who: "mon", group: "Thú vui", src: "assets/stickers/cute-panda.svg" },
    { id: "cute-kitten", name: "Mèo con nơ", emoji: "🐱", cost: 8, tier: "easy", who: "mon", group: "Thú vui", src: "assets/stickers/cute-kitten.svg" },
    { id: "cute-penguin", name: "Cánh cụt nơ", emoji: "🐧", cost: 8, tier: "easy", who: "mon", group: "Thú vui", src: "assets/stickers/cute-penguin.svg" },
    { id: "cute-frog", name: "Ếch vương miện", emoji: "🐸", cost: 8, tier: "easy", who: "mon", group: "Thú vui", src: "assets/stickers/cute-frog.svg" },
    { id: "cute-butterfly", name: "Bướm pastel", emoji: "🦋", cost: 8, tier: "easy", who: "mon", group: "Thú vui", src: "assets/stickers/cute-butterfly.svg" },
    { id: "cute-fox", name: "Cáo pastel", emoji: "🦊", cost: 12, tier: "mid", who: "mon", group: "Thú vui", src: "assets/stickers/cute-fox.svg" },
    { id: "cute-elephant", name: "Voi hoa", emoji: "🐘", cost: 12, tier: "mid", who: "mon", group: "Thú vui", src: "assets/stickers/cute-elephant.svg" },
    { id: "cute-hippo", name: "Hà mã hồng", emoji: "🦛", cost: 12, tier: "mid", who: "mon", group: "Thú vui", src: "assets/stickers/cute-hippo.svg" },
    { id: "cute-bear", name: "Gấu ôm tim", emoji: "🧸", cost: 14, tier: "mid", who: "mon", group: "Thú vui", src: "assets/stickers/cute-bear.svg" },
    { id: "cute-deer", name: "Nai hoa", emoji: "🦌", cost: 14, tier: "mid", who: "mon", group: "Thú vui", src: "assets/stickers/cute-deer.svg" },
    { id: "cute-owl", name: "Cú dễ thương", emoji: "🦉", cost: 14, tier: "mid", who: "mon", group: "Thú vui", src: "assets/stickers/cute-owl.svg" },
    { id: "cute-uni", name: "Kỳ lân con ngủ", emoji: "🦄", cost: 16, tier: "mid", who: "mon", group: "Thú vui", src: "assets/stickers/cute-uni.svg" },
    { id: "cute-swan", name: "Thiên nga", emoji: "🦢", cost: 16, tier: "mid", who: "mon", group: "Thú vui", src: "assets/stickers/cute-swan.svg" },
    { id: "cute-seal", name: "Hải cẩu ôm bóng", emoji: "🦭", cost: 24, tier: "rare", who: "mon", group: "Thú vui", src: "assets/stickers/cute-seal.svg" },
    { id: "cute-panda-heart", name: "Gấu trúc và tim", emoji: "💗", cost: 40, tier: "legend", who: "mon", group: "Thú vui", src: "assets/stickers/cute-panda-heart.svg" },
    { id: "dis-bow", name: "Nơ chấm bi", emoji: "🎀", cost: 6, tier: "easy", who: "mon", group: "Disney", src: "assets/stickers/dis-bow.svg" },
    { id: "dis-apple", name: "Táo đỏ", emoji: "🍎", cost: 6, tier: "easy", who: "mon", group: "Disney", src: "assets/stickers/dis-apple.svg" },
    { id: "dis-minnie", name: "Minnie vui", emoji: "🎀", cost: 8, tier: "easy", who: "mon", group: "Disney", src: "assets/stickers/dis-minnie.svg" },
    { id: "dis-daisy", name: "Daisy vui", emoji: "🌼", cost: 8, tier: "easy", who: "mon", group: "Disney", src: "assets/stickers/dis-daisy.svg" },
    { id: "dis-heihei", name: "Heihei ngốc", emoji: "🐔", cost: 8, tier: "easy", who: "mon", group: "Disney", src: "assets/stickers/dis-heihei.svg" },
    { id: "dis-olaf", name: "Olaf ôm", emoji: "⛄", cost: 8, tier: "easy", who: "mon", group: "Disney", src: "assets/stickers/dis-olaf.svg" },
    { id: "dis-flounder", name: "Cá vàng Flounder", emoji: "🐠", cost: 8, tier: "easy", who: "mon", group: "Disney", src: "assets/stickers/dis-flounder.svg" },
    { id: "dis-marie", name: "Marie mèo trắng", emoji: "🐱", cost: 12, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-marie.svg" },
    { id: "dis-slipper", name: "Hài thủy tinh", emoji: "👠", cost: 12, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-slipper.svg" },
    { id: "dis-anna", name: "Anna áo choàng", emoji: "🧥", cost: 12, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-anna.svg" },
    { id: "dis-belle", name: "Belle váy vàng", emoji: "👗", cost: 14, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-belle.svg" },
    { id: "dis-snow", name: "Bạch Tuyết", emoji: "🍎", cost: 14, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-snow.svg" },
    { id: "dis-ariel", name: "Ariel tóc đỏ", emoji: "🧜‍♀️", cost: 14, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-ariel.svg" },
    { id: "dis-bambi", name: "Bambi nai", emoji: "🦌", cost: 14, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-bambi.svg" },
    { id: "dis-elsa-wave", name: "Elsa vẫy tay", emoji: "❄️", cost: 14, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-elsa-wave.svg" },
    { id: "dis-moana", name: "Moana biển", emoji: "🌊", cost: 16, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-moana.svg" },
    { id: "dis-dumbo", name: "Dumbo tai to", emoji: "🐘", cost: 16, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-dumbo.svg" },
    { id: "dis-stitch-flower", name: "Stitch ôm hoa", emoji: "🌸", cost: 16, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-stitch-flower.svg" },
    { id: "dis-jasmine", name: "Jasmine", emoji: "💎", cost: 16, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-jasmine.svg" },
    { id: "dis-cinderella", name: "Lọ Lem", emoji: "👗", cost: 16, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-cinderella.svg" },
    { id: "dis-rose", name: "Hoa hồng Belle", emoji: "🌹", cost: 16, tier: "mid", who: "mon", group: "Disney", src: "assets/stickers/dis-rose.svg" },
    { id: "dis-pumpkin", name: "Xe bí ngô", emoji: "🎃", cost: 24, tier: "rare", who: "mon", group: "Disney", src: "assets/stickers/dis-pumpkin.svg" },
    { id: "dis-moana-boat", name: "Moana và thuyền", emoji: "⛵", cost: 24, tier: "rare", who: "mon", group: "Disney", src: "assets/stickers/dis-moana-boat.svg" },
    { id: "dis-fairy", name: "Tiên xanh", emoji: "🧚", cost: 28, tier: "rare", who: "mon", group: "Disney", src: "assets/stickers/dis-fairy.svg" },
    { id: "dis-dumbo-fly", name: "Dumbo bay", emoji: "✨", cost: 40, tier: "legend", who: "mon", group: "Disney", src: "assets/stickers/dis-dumbo-fly.svg" },
    { id: "dis-ariel-sing", name: "Ariel hát", emoji: "🎤", cost: 48, tier: "legend", who: "mon", group: "Disney", src: "assets/stickers/dis-ariel-sing.svg" },
    { id: "dis-castle", name: "Lâu đài tim", emoji: "🏰", cost: 60, tier: "legend", who: "mon", group: "Disney", src: "assets/stickers/dis-castle.svg" },
    { id: "olaf-chao", name: "Olaf vẫy tay", emoji: "👋", cost: 6, tier: "easy", who: "both", group: "Olaf", src: "assets/stickers/olaf-chao.svg" },
    { id: "olaf-om", name: "Olaf ôm", emoji: "🤗", cost: 6, tier: "easy", who: "both", group: "Olaf", src: "assets/stickers/olaf-om.svg" },
    { id: "olaf-nhay", name: "Olaf nhảy", emoji: "❄️", cost: 8, tier: "easy", who: "both", group: "Olaf", src: "assets/stickers/olaf-nhay.svg" },
    { id: "olaf-mui", name: "Olaf mũi cà rốt", emoji: "🥕", cost: 8, tier: "easy", who: "both", group: "Olaf", src: "assets/stickers/olaf-mui.svg" },
    { id: "olaf-khan", name: "Olaf khăn đỏ", emoji: "🧣", cost: 12, tier: "mid", who: "both", group: "Olaf", src: "assets/stickers/olaf-khan.svg" },
    { id: "olaf-mua", name: "Olaf múa", emoji: "💃", cost: 14, tier: "mid", who: "both", group: "Olaf", src: "assets/stickers/olaf-mua.svg" },
    { id: "olaf-hoa", name: "Olaf tặng hoa", emoji: "🌸", cost: 14, tier: "mid", who: "both", group: "Olaf", src: "assets/stickers/olaf-hoa.svg" },
    { id: "olaf-ca-rot", name: "Olaf ăn cà rốt", emoji: "🥕", cost: 16, tier: "mid", who: "both", group: "Olaf", src: "assets/stickers/olaf-ca-rot.svg" },
    { id: "olaf-nhaymat", name: "Olaf nháy mắt", emoji: "😉", cost: 16, tier: "mid", who: "both", group: "Olaf", src: "assets/stickers/olaf-nhaymat.svg" },
    { id: "olaf-ngu", name: "Olaf ngủ", emoji: "😴", cost: 24, tier: "rare", who: "both", group: "Olaf", src: "assets/stickers/olaf-ngu.svg" },
    { id: "olaf-tuyet", name: "Olaf giữa tuyết", emoji: "❄️", cost: 26, tier: "rare", who: "both", group: "Olaf", src: "assets/stickers/olaf-tuyet.svg" },
    { id: "olaf-ban", name: "Olaf và bạn tuyết", emoji: "⛄", cost: 28, tier: "rare", who: "both", group: "Olaf", src: "assets/stickers/olaf-ban.svg" },
    { id: "olaf-sao", name: "Olaf ôm sao", emoji: "⭐", cost: 40, tier: "legend", who: "both", group: "Olaf", src: "assets/stickers/olaf-sao.svg" },
    { id: "olaf-vuong", name: "Olaf đội vương miện", emoji: "👑", cost: 48, tier: "legend", who: "both", group: "Olaf", src: "assets/stickers/olaf-vuong.svg" },
    { id: "bach-cuoi", name: "Bạch Tuyết cười", emoji: "😊", cost: 6, tier: "easy", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-cuoi.svg" },
    { id: "bach-chao", name: "Bạch Tuyết vẫy tay", emoji: "👋", cost: 6, tier: "easy", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-chao.svg" },
    { id: "bach-tao", name: "Bạch Tuyết và táo", emoji: "🍎", cost: 8, tier: "easy", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-tao.svg" },
    { id: "bach-chim", name: "Bạch Tuyết và chim", emoji: "🐦", cost: 8, tier: "easy", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-chim.svg" },
    { id: "bach-hat", name: "Bạch Tuyết hát", emoji: "🎵", cost: 12, tier: "mid", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-hat.svg" },
    { id: "bach-hoa", name: "Bạch Tuyết ôm hoa", emoji: "💐", cost: 14, tier: "mid", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-hoa.svg" },
    { id: "bach-mua", name: "Bạch Tuyết múa", emoji: "💃", cost: 14, tier: "mid", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-mua.svg" },
    { id: "bach-rung", name: "Bạch Tuyết trong rừng", emoji: "🌲", cost: 16, tier: "mid", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-rung.svg" },
    { id: "bach-nhay", name: "Bạch Tuyết nháy mắt", emoji: "😉", cost: 24, tier: "rare", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-nhay.svg" },
    { id: "bach-guong", name: "Bạch Tuyết soi gương", emoji: "🪞", cost: 26, tier: "rare", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-guong.svg" },
    { id: "bach-vuong", name: "Bạch Tuyết vương miện", emoji: "👑", cost: 40, tier: "legend", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-vuong.svg" },
    { id: "bach-uoc", name: "Bạch Tuyết ước", emoji: "✨", cost: 48, tier: "legend", who: "both", group: "Bạch Tuyết", src: "assets/stickers/bach-uoc.svg" },
    { id: "hoa-cuc", name: "Cúc trắng", emoji: "🌼", cost: 6, tier: "easy", who: "both", group: "Hoa", src: "assets/stickers/hoa-cuc.svg" },
    { id: "hoa-tulip", name: "Tulip hồng", emoji: "🌷", cost: 6, tier: "easy", who: "both", group: "Hoa", src: "assets/stickers/hoa-tulip.svg" },
    { id: "hoa-dao", name: "Cành hoa đào", emoji: "🌸", cost: 8, tier: "easy", who: "both", group: "Hoa", src: "assets/stickers/hoa-dao.svg" },
    { id: "hoa-hong", name: "Hồng đỏ", emoji: "🌹", cost: 8, tier: "easy", who: "both", group: "Hoa", src: "assets/stickers/hoa-hong.svg" },
    { id: "hoa-nang", name: "Hướng dương", emoji: "🌻", cost: 12, tier: "mid", who: "both", group: "Hoa", src: "assets/stickers/hoa-nang.svg" },
    { id: "hoa-sen", name: "Sen hồng", emoji: "🪷", cost: 12, tier: "mid", who: "both", group: "Hoa", src: "assets/stickers/hoa-sen.svg" },
    { id: "hoa-tim", name: "Hoa tím", emoji: "💜", cost: 14, tier: "mid", who: "both", group: "Hoa", src: "assets/stickers/hoa-tim.svg" },
    { id: "hoa-bo", name: "Bó hoa", emoji: "💐", cost: 14, tier: "mid", who: "both", group: "Hoa", src: "assets/stickers/hoa-bo.svg" },
    { id: "hoa-ly", name: "Hoa ly", emoji: "🌸", cost: 16, tier: "mid", who: "both", group: "Hoa", src: "assets/stickers/hoa-ly.svg" },
    { id: "hoa-anh-thao", name: "Hoa anh thảo", emoji: "🌺", cost: 16, tier: "mid", who: "both", group: "Hoa", src: "assets/stickers/hoa-anh-thao.svg" },
    { id: "hoa-vong", name: "Vòng hoa", emoji: "💐", cost: 24, tier: "rare", who: "both", group: "Hoa", src: "assets/stickers/hoa-vong.svg" },
    { id: "hoa-rung", name: "Hoa rừng", emoji: "🍄", cost: 28, tier: "rare", who: "both", group: "Hoa", src: "assets/stickers/hoa-rung.svg" },
    { id: "hoa-buom", name: "Hoa và bướm", emoji: "🦋", cost: 40, tier: "legend", who: "both", group: "Hoa", src: "assets/stickers/hoa-buom.svg" },
    { id: "hoa-vuon", name: "Vườn hoa", emoji: "🌷", cost: 52, tier: "legend", who: "both", group: "Hoa", src: "assets/stickers/hoa-vuon.svg" },
    { id: "tien-hong", name: "Tiên hồng", emoji: "🧚", cost: 6, tier: "easy", who: "both", group: "Tiên", src: "assets/stickers/tien-hong.svg" },
    { id: "tien-vang", name: "Tiên tóc vàng", emoji: "🧚", cost: 8, tier: "easy", who: "both", group: "Tiên", src: "assets/stickers/tien-vang.svg" },
    { id: "tien-la", name: "Tiên lá xanh", emoji: "🌿", cost: 8, tier: "easy", who: "both", group: "Tiên", src: "assets/stickers/tien-la.svg" },
    { id: "tien-tim", name: "Tiên tím", emoji: "💜", cost: 12, tier: "mid", who: "both", group: "Tiên", src: "assets/stickers/tien-tim.svg" },
    { id: "tien-bay", name: "Tiên bay", emoji: "✨", cost: 14, tier: "mid", who: "both", group: "Tiên", src: "assets/stickers/tien-bay.svg" },
    { id: "tien-ngoi", name: "Tiên ngồi hoa", emoji: "🌸", cost: 14, tier: "mid", who: "both", group: "Tiên", src: "assets/stickers/tien-ngoi.svg" },
    { id: "tien-dua", name: "Tiên đũa phép", emoji: "🪄", cost: 16, tier: "mid", who: "both", group: "Tiên", src: "assets/stickers/tien-dua.svg" },
    { id: "tien-mua", name: "Tiên múa", emoji: "💃", cost: 16, tier: "mid", who: "both", group: "Tiên", src: "assets/stickers/tien-mua.svg" },
    { id: "tien-ngu", name: "Tiên ngủ", emoji: "😴", cost: 24, tier: "rare", who: "both", group: "Tiên", src: "assets/stickers/tien-ngu.svg" },
    { id: "tien-cauvong", name: "Tiên cầu vồng", emoji: "🌈", cost: 28, tier: "rare", who: "both", group: "Tiên", src: "assets/stickers/tien-cauvong.svg" },
    { id: "tien-sao", name: "Tiên sao", emoji: "⭐", cost: 40, tier: "legend", who: "both", group: "Tiên", src: "assets/stickers/tien-sao.svg" },
    { id: "tien-nuhoang", name: "Nữ hoàng tiên", emoji: "👑", cost: 52, tier: "legend", who: "both", group: "Tiên", src: "assets/stickers/tien-nuhoang.svg" },
    { id: "ca-xanh", name: "Nàng tiên cá xanh", emoji: "🧜‍♀️", cost: 6, tier: "easy", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-xanh.svg" },
    { id: "ca-hong", name: "Nàng tiên cá hồng", emoji: "🧜‍♀️", cost: 8, tier: "easy", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-hong.svg" },
    { id: "ca-do", name: "Nàng tóc đỏ", emoji: "🐚", cost: 8, tier: "easy", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-do.svg" },
    { id: "ca-tim", name: "Nàng đuôi tím", emoji: "💜", cost: 12, tier: "mid", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-tim.svg" },
    { id: "ca-hat", name: "Nàng hát", emoji: "🎵", cost: 14, tier: "mid", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-hat.svg" },
    { id: "ca-sao", name: "Nàng và sao biển", emoji: "⭐", cost: 14, tier: "mid", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-sao.svg" },
    { id: "ca-voi", name: "Nàng ôm vỏ sò", emoji: "🐚", cost: 16, tier: "mid", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-voi.svg" },
    { id: "ca-lan", name: "Nàng lặn", emoji: "🌊", cost: 16, tier: "mid", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-lan.svg" },
    { id: "ca-ban", name: "Nàng và cá bạn", emoji: "🐠", cost: 24, tier: "rare", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-ban.svg" },
    { id: "ca-sanho", name: "Nàng san hô", emoji: "🪸", cost: 28, tier: "rare", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-sanho.svg" },
    { id: "ca-ngoc", name: "Nàng ngọc trai", emoji: "🫧", cost: 40, tier: "legend", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-ngoc.svg" },
    { id: "ca-cung", name: "Nàng cung điện", emoji: "🏰", cost: 52, tier: "legend", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-cung.svg" },
    { id: "photo-mon-cuoi", name: "Mon cười", emoji: "👧", cost: 8, tier: "easy", who: "both", group: "Ảnh Mon", src: "assets/stickers/photo-mon-cuoi.webp" },
    { id: "photo-mon-hoa", name: "Mon áo hoa", emoji: "🌸", cost: 12, tier: "mid", who: "both", group: "Ảnh Mon", src: "assets/stickers/photo-mon-hoa.webp" },
    { id: "photo-mon-bim", name: "Mon tóc bím", emoji: "👧", cost: 16, tier: "mid", who: "both", group: "Ảnh Mon", src: "assets/stickers/photo-mon-bim.webp" },
    { id: "photo-mon-vong", name: "Mon vòng hoa", emoji: "👑", cost: 28, tier: "rare", who: "both", group: "Ảnh Mon", src: "assets/stickers/photo-mon-vong.webp" },
    { id: "photo-gin-vang", name: "Gin áo vàng", emoji: "👦", cost: 8, tier: "easy", who: "both", group: "Ảnh Gin", src: "assets/stickers/photo-gin-vang.webp" },
    { id: "photo-gin-cuoi", name: "Gin cười", emoji: "😊", cost: 12, tier: "mid", who: "both", group: "Ảnh Gin", src: "assets/stickers/photo-gin-cuoi.webp" },
    { id: "photo-gin-mat", name: "Gin cận mặt", emoji: "👦", cost: 14, tier: "mid", who: "both", group: "Ảnh Gin", src: "assets/stickers/photo-gin-mat.webp" },
    { id: "photo-gin-dau", name: "Gin tóc xoăn", emoji: "👦", cost: 16, tier: "mid", who: "both", group: "Ảnh Gin", src: "assets/stickers/photo-gin-dau.webp" },
    { id: "photo-gin-ao-xanh", name: "Gin áo xanh", emoji: "👕", cost: 24, tier: "rare", who: "both", group: "Ảnh Gin", src: "assets/stickers/photo-gin-ao-xanh.webp" },
    { id: "photo-gin-phung", name: "Gin má phúng", emoji: "😜", cost: 40, tier: "legend", who: "both", group: "Ảnh Gin", src: "assets/stickers/photo-gin-phung.webp" },
    { id: "meo-ngu", name: "Mèo vằn ngủ", emoji: "😴", cost: 6, tier: "easy", who: "both", group: "Mèo", src: "assets/stickers/meo-ngu.svg" },
    { id: "meo-no", name: "Mèo nơ hồng", emoji: "🎀", cost: 6, tier: "easy", who: "both", group: "Mèo", src: "assets/stickers/meo-no.svg" },
    { id: "meo-calico", name: "Mèo tam thể cười", emoji: "🐱", cost: 8, tier: "easy", who: "both", group: "Mèo", src: "assets/stickers/meo-calico.svg" },
    { id: "meo-tach", name: "Mèo trong tách", emoji: "☕", cost: 8, tier: "easy", who: "both", group: "Mèo", src: "assets/stickers/meo-tach.svg" },
    { id: "meo-len", name: "Mèo chơi len", emoji: "🧶", cost: 12, tier: "mid", who: "both", group: "Mèo", src: "assets/stickers/meo-len.svg" },
    { id: "meo-congchua", name: "Mèo công chúa", emoji: "👑", cost: 14, tier: "mid", who: "both", group: "Mèo", src: "assets/stickers/meo-congchua.svg" },
    { id: "meo-sieu", name: "Mèo siêu anh hùng", emoji: "🦸", cost: 16, tier: "mid", who: "both", group: "Mèo", src: "assets/stickers/meo-sieu.svg" },
    { id: "meo-hop", name: "Mèo trong hộp", emoji: "📦", cost: 16, tier: "mid", who: "both", group: "Mèo", src: "assets/stickers/meo-hop.svg" },
    { id: "meo-ca", name: "Mèo và cá", emoji: "🐟", cost: 24, tier: "rare", who: "both", group: "Mèo", src: "assets/stickers/meo-ca.svg" },
    { id: "meo-ky", name: "Mèo kỳ lân", emoji: "🦄", cost: 28, tier: "rare", who: "both", group: "Mèo", src: "assets/stickers/meo-ky.svg" },
    { id: "meo-sao", name: "Mèo ôm sao", emoji: "⭐", cost: 40, tier: "legend", who: "both", group: "Mèo", src: "assets/stickers/meo-sao.svg" },
    { id: "meo-vuong", name: "Mèo nữ hoàng", emoji: "👑", cost: 52, tier: "legend", who: "both", group: "Mèo", src: "assets/stickers/meo-vuong.svg" },
    { id: "noel-ong-gia", name: "Ông già Noel", emoji: "🎅", cost: 6, tier: "easy", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-ong-gia.svg" },
    { id: "noel-tuan-loc", name: "Tuần lộc mũi đỏ", emoji: "🦌", cost: 6, tier: "easy", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-tuan-loc.svg" },
    { id: "noel-nguoi-tuyet", name: "Người tuyết", emoji: "⛄", cost: 8, tier: "easy", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-nguoi-tuyet.svg" },
    { id: "noel-cay-thong", name: "Cây thông Noel", emoji: "🎄", cost: 8, tier: "easy", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-cay-thong.svg" },
    { id: "noel-hop-qua", name: "Hộp quà Noel", emoji: "🎁", cost: 12, tier: "mid", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-hop-qua.svg" },
    { id: "noel-banh-gung", name: "Bánh gừng", emoji: "🍪", cost: 12, tier: "mid", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-banh-gung.svg" },
    { id: "noel-chuong", name: "Chuông Giáng sinh", emoji: "🔔", cost: 14, tier: "mid", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-chuong.svg" },
    { id: "noel-keo-gay", name: "Kẹo gậy", emoji: "🍬", cost: 14, tier: "mid", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-keo-gay.svg" },
    { id: "noel-pom", name: "Pom đội mũ Noel", emoji: "🐶", cost: 16, tier: "mid", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-pom.svg" },
    { id: "noel-xe-truot", name: "Xe trượt tuyết", emoji: "🛷", cost: 16, tier: "mid", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-xe-truot.svg" },
    { id: "noel-vong-que", name: "Vòng nguyệt quế", emoji: "🎀", cost: 24, tier: "rare", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-vong-que.svg" },
    { id: "noel-tat", name: "Tất Giáng sinh", emoji: "🧦", cost: 26, tier: "rare", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-tat.svg" },
    { id: "noel-canh-cut", name: "Chim cánh cụt quàng khăn", emoji: "🐧", cost: 28, tier: "rare", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-canh-cut.svg" },
    { id: "noel-cacao", name: "Cốc cacao nóng", emoji: "☕", cost: 32, tier: "rare", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-cacao.svg" },
    { id: "noel-sao", name: "Ngôi sao Giáng sinh", emoji: "⭐", cost: 40, tier: "legend", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-sao.svg" },
    { id: "noel-gau", name: "Gấu Bắc Cực đội mũ len", emoji: "🐻", cost: 48, tier: "legend", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-gau.svg" },
    { id: "noel-thien-than", name: "Thiên thần nhỏ", emoji: "👼", cost: 52, tier: "legend", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-thien-than.svg" },
    { id: "noel-tuyet", name: "Bông tuyết lấp lánh", emoji: "❄️", cost: 60, tier: "legend", who: "both", group: "Giáng sinh", src: "assets/stickers/noel-tuyet.svg" },
    { id: "tet27-banh-chung", name: "Bánh chưng xanh", emoji: "🟩", cost: 6, tier: "easy", who: "both", group: "Tết 2027", src: "assets/stickers/tet27-banh-chung.svg" },
    { id: "tet27-hoa-dao", name: "Hoa đào hồng", emoji: "🌸", cost: 8, tier: "easy", who: "both", group: "Tết 2027", src: "assets/stickers/tet27-hoa-dao.svg" },
    { id: "tet27-hoa-mai", name: "Hoa mai vàng", emoji: "🌼", cost: 12, tier: "mid", who: "both", group: "Tết 2027", src: "assets/stickers/tet27-hoa-mai.svg" },
    { id: "tet27-li-xi", name: "Bao lì xì đỏ", emoji: "🧧", cost: 14, tier: "mid", who: "both", group: "Tết 2027", src: "assets/stickers/tet27-li-xi.svg" },
    { id: "tet27-phao-hoa", name: "Pháo hoa 2027", emoji: "🎆", cost: 24, tier: "rare", who: "both", group: "Tết 2027", src: "assets/stickers/tet27-phao-hoa.svg" },
    { id: "tet27-lan", name: "Múa lân vui", emoji: "🦁", cost: 40, tier: "legend", who: "both", group: "Tết 2027", src: "assets/stickers/tet27-lan.svg" },
    { id: "meo-tet", name: "Mèo đón Tết", emoji: "🐱", cost: 8, tier: "easy", who: "both", group: "Mèo", src: "assets/stickers/meo-tet.svg" },
    { id: "meo-phi-hanh-gia", name: "Mèo phi hành gia", emoji: "🚀", cost: 16, tier: "mid", who: "both", group: "Mèo", src: "assets/stickers/meo-phi-hanh-gia.svg" },
    { id: "meo-ngu-may", name: "Mèo ngủ trên mây", emoji: "☁️", cost: 24, tier: "rare", who: "both", group: "Mèo", src: "assets/stickers/meo-ngu-may.svg" },
    { id: "meo-hoang-gia", name: "Mèo đội vương miện", emoji: "👑", cost: 44, tier: "legend", who: "both", group: "Mèo", src: "assets/stickers/meo-hoang-gia.svg" },
    { id: "thu-gau-truc", name: "Gấu trúc ăn tre", emoji: "🐼", cost: 12, tier: "mid", who: "both", group: "Thú vui", src: "assets/stickers/thu-gau-truc.svg" },
    { id: "thu-chim-canh-cut", name: "Chim cánh cụt trượt băng", emoji: "🐧", cost: 16, tier: "mid", who: "both", group: "Thú vui", src: "assets/stickers/thu-chim-canh-cut.svg" },
    { id: "thu-cao-nho", name: "Cáo nhỏ vui vẻ", emoji: "🦊", cost: 26, tier: "rare", who: "both", group: "Thú vui", src: "assets/stickers/thu-cao-nho.svg" },
    { id: "elsa-tet-2027", name: "Elsa đón năm mới", emoji: "❄️", cost: 32, tier: "rare", who: "mon", group: "Elsa", src: "assets/stickers/elsa-tet-2027.svg" },
    { id: "olaf-phao-hoa", name: "Olaf xem pháo hoa", emoji: "⛄", cost: 16, tier: "mid", who: "both", group: "Olaf", src: "assets/stickers/olaf-phao-hoa.svg" },
    { id: "uni-sao-bang", name: "Kỳ lân sao băng", emoji: "🦄", cost: 28, tier: "rare", who: "mon", group: "Kỳ lân", src: "assets/stickers/uni-sao-bang.svg" },
    { id: "ca-ngoc-trai", name: "Tiên cá ngọc trai", emoji: "🧜‍♀️", cost: 26, tier: "rare", who: "both", group: "Nàng tiên cá", src: "assets/stickers/ca-ngoc-trai.svg" },
    { id: "tien-hoa-dao", name: "Tiên hoa đào", emoji: "🧚", cost: 24, tier: "rare", who: "both", group: "Tiên", src: "assets/stickers/tien-hoa-dao.svg" },
    { id: "rapunzel-den-tet", name: "Rapunzel đèn lồng", emoji: "🏮", cost: 40, tier: "legend", who: "mon", group: "Rapunzel", src: "assets/stickers/rapunzel-den-tet.svg" },
    { id: "hero-tia-chop", name: "Siêu anh hùng tia chớp", emoji: "⚡", cost: 8, tier: "easy", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-tia-chop.svg" },
    { id: "hero-khien-sao", name: "Siêu anh hùng khiên sao", emoji: "🛡️", cost: 12, tier: "mid", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-khien-sao.svg" },
    { id: "hero-ten-lua", name: "Siêu anh hùng tên lửa", emoji: "🚀", cost: 16, tier: "mid", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-ten-lua.svg" },
    { id: "hero-pom", name: "Siêu cún Pom", emoji: "🐶", cost: 24, tier: "rare", who: "both", group: "Anh hùng", src: "assets/stickers/hero-pom.svg" },
    { id: "hero-robot", name: "Siêu robot xanh", emoji: "🤖", cost: 40, tier: "legend", who: "gin", group: "Anh hùng", src: "assets/stickers/hero-robot.svg" },
    { id: "vu-tru-mat-troi", name: "Mặt Trời", emoji: "☀️", cost: 6, tier: "easy", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-mat-troi.svg" },
    { id: "vu-tru-sao-thuy", name: "Sao Thủy", emoji: "🪐", cost: 6, tier: "easy", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-sao-thuy.svg" },
    { id: "vu-tru-sao-kim", name: "Sao Kim", emoji: "🪐", cost: 6, tier: "easy", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-sao-kim.svg" },
    { id: "vu-tru-trai-dat", name: "Trái Đất", emoji: "🌍", cost: 8, tier: "easy", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-trai-dat.svg" },
    { id: "vu-tru-sao-hoa", name: "Sao Hỏa", emoji: "🪐", cost: 6, tier: "easy", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-sao-hoa.svg" },
    { id: "vu-tru-sao-moc", name: "Sao Mộc", emoji: "🪐", cost: 12, tier: "mid", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-sao-moc.svg" },
    { id: "vu-tru-sao-tho", name: "Sao Thổ", emoji: "🪐", cost: 14, tier: "mid", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-sao-tho.svg" },
    { id: "vu-tru-sao-thien-vuong", name: "Sao Thiên Vương", emoji: "🪐", cost: 12, tier: "mid", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-sao-thien-vuong.svg" },
    { id: "vu-tru-sao-hai-vuong", name: "Sao Hải Vương", emoji: "🪐", cost: 12, tier: "mid", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-sao-hai-vuong.svg" },
    { id: "vu-tru-mat-trang", name: "Mặt Trăng", emoji: "🌙", cost: 6, tier: "easy", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-mat-trang.svg" },
    { id: "vu-tru-sao-bang", name: "Sao băng lấp lánh", emoji: "🌠", cost: 8, tier: "easy", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-sao-bang.svg" },
    { id: "vu-tru-sao-choi", name: "Sao chổi đáng yêu", emoji: "☄️", cost: 8, tier: "easy", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-sao-choi.svg" },
    { id: "vu-tru-pom-phi-hanh-gia", name: "Pom phi hành gia", emoji: "🐶", cost: 16, tier: "mid", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-pom-phi-hanh-gia.svg" },
    { id: "vu-tru-ten-lua-bong-tuyet", name: "Tên lửa bông tuyết của Elsa", emoji: "🚀", cost: 16, tier: "mid", who: "both", group: "Hành tinh", src: "assets/stickers/vu-tru-ten-lua-bong-tuyet.svg" },
    { id: "sn-banh-mon", name: "Bánh sinh nhật của Mon", emoji: "🎂", cost: 16, tier: "mid", who: "both", group: "Sinh nhật", src: "assets/stickers/sn-banh-mon.svg" },
    { id: "sn-ao-trai-tim", name: "Áo trái tim", emoji: "👕", cost: 12, tier: "mid", who: "both", group: "Sinh nhật", src: "assets/stickers/sn-ao-trai-tim.svg" },
    { id: "thu2-vit-con", name: "Vịt con vàng", emoji: "🐥", cost: 6, tier: "easy", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-vit-con.svg" },
    { id: "thu2-canh-cut", name: "Chim cánh cụt vẫy tay", emoji: "🐧", cost: 8, tier: "easy", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-canh-cut.svg" },
    { id: "thu2-con-trau", name: "Con trâu hiền lành", emoji: "🐃", cost: 8, tier: "easy", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-con-trau.svg" },
    { id: "thu2-con-bo", name: "Con bò sữa", emoji: "🐄", cost: 8, tier: "easy", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-con-bo.svg" },
    { id: "thu2-chim-se", name: "Chim sẻ nhỏ", emoji: "🐦", cost: 6, tier: "easy", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-chim-se.svg" },
    { id: "thu2-chim-hoa-mi", name: "Chim họa mi", emoji: "🎶", cost: 12, tier: "mid", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-chim-hoa-mi.svg" },
    { id: "thu2-cu-meo", name: "Cú mèo mắt tròn", emoji: "🦉", cost: 12, tier: "mid", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-cu-meo.svg" },
    { id: "thu2-vet-xanh", name: "Vẹt xanh nói cười", emoji: "🦜", cost: 14, tier: "mid", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-vet-xanh.svg" },
    { id: "thu2-tho-trang", name: "Thỏ trắng ôm sao", emoji: "🐰", cost: 12, tier: "mid", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-tho-trang.svg" },
    { id: "thu2-nhim-nho", name: "Nhím nhỏ đáng yêu", emoji: "🦔", cost: 12, tier: "mid", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-nhim-nho.svg" },
    { id: "thu2-koala", name: "Gấu túi koala", emoji: "🐨", cost: 14, tier: "mid", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-koala.svg" },
    { id: "thu2-voi-con", name: "Voi con bóng bay", emoji: "🐘", cost: 14, tier: "mid", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-voi-con.svg" },
    { id: "thu2-rai-ca", name: "Rái cá vui vẻ", emoji: "🦦", cost: 16, tier: "mid", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-rai-ca.svg" },
    { id: "thu2-luoi-ngu", name: "Bạn lười ôm cành", emoji: "🦥", cost: 16, tier: "mid", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-luoi-ngu.svg" },
    { id: "thu2-cuu-bong", name: "Cừu bông trắng", emoji: "🐑", cost: 14, tier: "mid", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-cuu-bong.svg" },
    { id: "thu2-heo-hong", name: "Heo con má hồng", emoji: "🐷", cost: 12, tier: "mid", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-heo-hong.svg" },
    { id: "thu2-hai-cau", name: "Hải cẩu con", emoji: "🦭", cost: 24, tier: "rare", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-hai-cau.svg" },
    { id: "thu2-huou-cao-co", name: "Hươu cao cổ con", emoji: "🦒", cost: 24, tier: "rare", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-huou-cao-co.svg" },
    { id: "thu2-meo-con-hoa", name: "Mèo con đội hoa", emoji: "🌸", cost: 26, tier: "rare", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-meo-con-hoa.svg" },
    { id: "thu2-soc-nau", name: "Sóc nâu hạt dẻ", emoji: "🐿️", cost: 28, tier: "rare", who: "both", group: "Bạn thú đáng yêu", src: "assets/stickers/thu2-soc-nau.svg" },
  ];

  function empty() {
    return { mon: { owned: [], spends: [] }, gin: { owned: [], spends: [] } };
  }

  function read() {
    try {
      var data = JSON.parse(localStorage.getItem(KEY) || "");
      if (!data || !data.mon || !data.gin) return empty();
      return data;
    } catch (e) { return empty(); }
  }

  function write(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  function mergeIn(remote) {
    if (!remote) return;
    var data = read();
    ["mon", "gin"].forEach(function (child) {
      var src = remote[child];
      if (!src) return;
      var owned = {};
      (data[child].owned || []).concat(src.owned || []).forEach(function (id) { owned[id] = true; });
      var spends = {};
      (data[child].spends || []).concat(src.spends || []).forEach(function (s) {
        if (s && s.sticker) spends[s.sticker + "|" + s.at] = s;
      });
      data[child] = { owned: Object.keys(owned), spends: Object.keys(spends).map(function (k) { return spends[k]; }) };
    });
    write(data);
  }

  function spentThisWeek(child) {
    var week = U.weekStart(U.todayStr());
    return (read()[child].spends || []).reduce(function (sum, s) {
      return sum + (s.week === week ? Number(s.cost) || 0 : 0);
    }, 0);
  }

  function spendable(child) {
    var earned = HV.storage.summarizeWeek(child, U.weekStart(U.todayStr())).stars;
    return Math.max(0, earned - spentThisWeek(child));
  }

  function visible(child) {
    return CATALOG.filter(function (s) { return s.who === child || s.who === "both"; });
  }

  function tierOf(sticker) {
    if (sticker.tier === "legend" || sticker.tier === "rare" || sticker.tier === "mid" || sticker.tier === "easy") return sticker.tier;
    if (sticker.cost >= 40) return "legend";
    if (sticker.cost >= 24) return "rare";
    if (sticker.cost >= 12) return "mid";
    return "easy";
  }

  function emojiSpan(sticker) {
    return el("span", { class: "sticker-emoji" + (Array.from(sticker.emoji).length > 1 ? " is-duo" : ""), text: sticker.emoji });
  }

  function stickerFace(sticker) {
    if (!sticker.src) return emojiSpan(sticker);
    return el("img", {
      class: "sticker-art",
      src: sticker.src,
      alt: sticker.name,
      width: "200",
      height: "200",
      onError: function (ev) {
        var img = ev.currentTarget;
        if (img.parentNode) img.parentNode.replaceChild(emojiSpan(sticker), img);
      }
    });
  }

  function tierText(sticker) {
    var tier = tierOf(sticker);
    if (tier === "legend") return "siêu hiếm";
    if (tier === "rare") return "hiếm";
    if (tier === "mid") return "vừa";
    return "dễ";
  }

  function delight(sticker) {
    var lead = 0;
    try {
      if (HV.audio && HV.audio.wish) lead = Number(HV.audio.wish()) || 0;
      else if (HV.audio && HV.audio.fanfare) lead = Number(HV.audio.fanfare()) || 0;
    } catch (e) {}
    if (!HV.speech || !sticker || !sticker.name) return;
    var delay = Math.round((lead || 0) * 1000) + 60;
    setTimeout(function () {
      HV.speech.speak(sticker.name, { lang: "vi", keepSound: true });
    }, delay);
  }

  function buy(child, sticker) {
    var data = read();
    if (data[child].owned.indexOf(sticker.id) >= 0) return;
    var pocket = spendable(child);
    if (pocket < sticker.cost) return;
    var spend = { sticker: sticker.id, week: U.weekStart(U.todayStr()), cost: sticker.cost, at: Date.now() };
    data[child].owned.push(sticker.id);
    data[child].spends.push(spend);
    write(data);
    if (HV.cloud && HV.cloud.saveAlbumAdd) HV.cloud.saveAlbumAdd(child, sticker.id, spend);
    delight(sticker);
    if (HV.ui && HV.ui.render) HV.ui.render();
  }

  function card(child) {
    var ownedIds = read()[child].owned;
    var mine = visible(child);
    var owned = mine.filter(function (s) { return ownedIds.indexOf(s.id) >= 0; }).length;
    var blurb = child === "mon"
      ? "Mới: Giáng sinh / Noel · đã có " + owned + "/" + mine.length
      : "Mới: Giáng sinh / Noel · đã có " + owned + " sticker";
    var played = ownedIds.length > 0;
    return el("button", {
      class: "week-card sticker-card" + (played ? " is-played" : " is-new"),
      "data-go": "#/stickers/" + child,
      "data-state": played ? "played" : "new"
    }, [
      el("span", { class: "ex-icon act-icon", "aria-hidden": "true", text: "⭐" }),
      played ? null : el("span", { class: "pay-badge", text: "Mới" }),
      el("h2", { text: "Album sticker" }),
      el("p", { text: blurb })
    ]);
  }

  function view(child) {
    var data = read()[child];
    var root = el("section", { class: "menu" });
    root.appendChild(el("header", { class: "topbar" }, [
      el("button", { class: "icon-btn", "data-go": "#/c/" + child, text: "←" }),
      el("div", { class: "top-title" }, [
        el("strong", { text: "Album sticker" }),
        el("span", { text: "Sao đổi được: " + spendable(child) })
      ])
    ]));
    var mine = visible(child);
    var elsaAll = mine.filter(function (s) { return s.group === "Elsa"; });
    var elsaOwned = elsaAll.filter(function (s) { return data.owned.indexOf(s.id) >= 0; }).length;
    root.appendChild(el("p", { class: "lede", text: child === "mon"
      ? "Elsa đã có " + elsaOwned + "/" + elsaAll.length + ". Mới có các hành tinh, Tết 2027, mèo đáng yêu, thú vui, siêu anh hùng, Giáng sinh, Olaf, tiên và ảnh nhà mình."
      : "Mới: bánh sinh nhật, áo trái tim, bạn thú đáng yêu, các hành tinh, Tết 2027, siêu anh hùng, mèo đáng yêu, thú vui, Giáng sinh, Olaf và ảnh Mon, Gin. Dùng sao tuần này để đổi." }));
    ["Sinh nhật", "Bạn thú đáng yêu", "Hành tinh", "Tết 2027", "Giáng sinh", "Mèo", "Olaf", "Bạch Tuyết", "Hoa", "Tiên", "Nàng tiên cá", "Ảnh Mon", "Ảnh Gin", "Rapunzel", "Kỳ lân", "Elsa", "Disney", "Anh hùng", "Xe cộ", "Khủng long", "Phiêu lưu", "Thú vui", "Pom"].forEach(function (group) {
      var items = mine.filter(function (s) { return s.group === group; }).slice().sort(function (a, b) {
        return a.cost - b.cost;
      });
      if (!items.length) return;
      root.appendChild(el("h2", { class: "sticker-head", text: group }));
      var grid = el("div", { class: "sticker-grid" });
      items.forEach(function (sticker) {
        var has = data.owned.indexOf(sticker.id) >= 0;
        var afford = spendable(child) >= sticker.cost;
        var tier = tierOf(sticker);
        var cell = el("article", { class: "sticker" + (has ? " is-owned" : "") + (tier === "rare" ? " is-rare" : "") + (tier === "legend" ? " is-legend" : "") });
        cell.appendChild(stickerFace(sticker));
        cell.appendChild(el("strong", { text: sticker.name }));
        cell.appendChild(el("p", { text: tierText(sticker) }));
        if (has) cell.appendChild(el("p", { class: "pay-badge", text: "Đã có" }));
        else cell.appendChild(el("button", {
          class: "btn" + (afford ? " btn-primary" : ""),
          disabled: afford ? null : true,
          text: afford ? "Đổi " + sticker.cost + " sao" : "Cần " + sticker.cost + " sao",
          onClick: function () { buy(child, sticker); }
        }));
        grid.appendChild(cell);
      });
      root.appendChild(grid);
    });
    return root;
  }

  function parentPanel() {
    var box = el("section", { class: "past" });
    box.appendChild(el("h2", { text: "Album sticker" }));
    box.appendChild(el("p", { text: "Đổi sticker chỉ trừ sao đổi được trong tuần. Mốc 15/30/50 và sổ sao cũ không đổi." }));
    ["mon", "gin"].forEach(function (child) {
      var owned = read()[child].owned;
      var names = CATALOG.filter(function (s) { return owned.indexOf(s.id) >= 0; }).map(function (s) { return s.name; });
      box.appendChild(el("p", { text: (child === "gin" ? "Gin" : "Mon") + ": " + (names.length ? names.join(", ") : "chưa đổi sticker") + " · còn " + spendable(child) + " sao đổi được" }));
    });
    return box;
  }

  HV.stickers = { card: card, view: view, parentPanel: parentPanel, spendable: spendable, ingest: mergeIn };
})(globalThis.HV = globalThis.HV || {});
