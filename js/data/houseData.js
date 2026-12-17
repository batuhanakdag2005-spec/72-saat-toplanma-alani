// Ev sahnesindeki 14 eşya. Türkçe metinler content/esyalar-ve-kararlar.md ile aynıdır.
export const HOUSE_ITEMS = [
  {
    id: "icme-suyu",
    name: { en: "Drinking water", tr: "İçme suyu" },
    room: { en: "Living room and kitchen", tr: "Salon-Mutfak" },
    isCorrect: true,
    feedback: {
      en: "Enough drinking water should be taken, with every family member kept in mind.",
      tr: "Her bir aile üyesi düşünülerek yeterli içme suyu alınmalıdır."
    }
  },
  {
    id: "konserve-kuru-meyve",
    name: { en: "Canned food and dried fruit", tr: "Konserve ve kuru meyve" },
    room: { en: "Living room and kitchen", tr: "Salon-Mutfak" },
    isCorrect: true,
    feedback: {
      en: "AFAD recommends putting high-calorie foods that contain vitamins and carbohydrates, prevent fluid loss, and keep well (do not spoil quickly) into the disaster bag. Canned food and dried fruit are examples of these foods.",
      tr: "AFAD, afet çantasına yüksek kalorili, vitamin ve karbonhidrat içeren, su kaybını önleyen ve dayanıklı (çabuk bozulmayan) gıdalar konulmasını önerir. Bu gıdalara konserve ve kuru meyveler örnektir."
    }
  },
  {
    id: "kimlik-belge-fotokopileri",
    name: { en: "Photocopies of identity cards and important documents", tr: "Kimlik ve önemli belge fotokopileri" },
    room: { en: "Bedroom", tr: "Yatak Odası" },
    isCorrect: true,
    feedback: {
      en: "Photocopies of important documents such as identity cards, title deeds, insurance papers, and the Compulsory Earthquake Insurance policy should be in the bag.",
      tr: "Kimlik kartları, tapu, sigorta belgeleri ve Zorunlu Deprem Poliçesi gibi önemli belgelerin fotokopileri çantada bulunmalıdır."
    }
  },
  {
    id: "duzenli-ilaclar",
    name: { en: "Medicines taken regularly", tr: "Düzenli kullanılan ilaçlar" },
    room: { en: "Bedroom", tr: "Yatak Odası" },
    isCorrect: true,
    feedback: {
      en: "Medicines taken regularly play a major role in people continuing their lives in a healthy way after a disaster.",
      tr: "Düzenli kullanılan ilaçlar, afet sonrası süreçte kişilerin hayatlarına sağlıklı bir biçimde devam etmesinde büyük rol oynar."
    }
  },
  {
    id: "nakit-para",
    name: { en: "Some cash", tr: "Bir miktar nakit para" },
    room: { en: "Living room and kitchen", tr: "Salon-Mutfak" },
    isCorrect: true,
    feedback: {
      en: "Some cash helps people get through the harmful effects of disasters more easily.",
      tr: "Bir miktar nakit para, afetlerin olumsuz etkilerini daha kolay atlatmaya yardımcı olur."
    }
  },
  {
    id: "ilk-yardim-cantasi",
    name: { en: "First-aid kit", tr: "İlk yardım çantası" },
    room: { en: "Bedroom", tr: "Yatak Odası" },
    isCorrect: true,
    feedback: {
      en: "If you have minor injuries, you can treat them yourself; for this reason the disaster bag should contain a first-aid kit.",
      tr: "Küçük yaralanmalarınız varsa bunları kendiniz giderebilirsiniz; bu nedenle afet çantasında ilk yardım çantası bulunmalıdır."
    }
  },
  {
    id: "pilli-radyo-el-feneri",
    name: { en: "Battery radio, flashlight, and spare batteries", tr: "Pilli radyo, el feneri ve yedek piller" },
    room: { en: "Living room and kitchen", tr: "Salon-Mutfak" },
    isCorrect: true,
    feedback: {
      en: "A battery radio, a flashlight, and spare batteries should be added to the bag; durable, long-lasting batteries should be chosen.",
      tr: "Pilli radyo, el feneri ve yedek piller çantaya eklenmelidir; dayanıklı ve uzun ömürlü pil seçilmelidir."
    }
  },
  {
    id: "duduk-caki-makas",
    name: { en: "Whistle, pocket knife, and small scissors", tr: "Düdük, çakı ve küçük makas" },
    room: { en: "Living room and kitchen", tr: "Salon-Mutfak" },
    isCorrect: true,
    feedback: {
      en: "A pocket knife, a whistle, and small scissors are among the supplies AFAD recommends for the disaster bag.",
      tr: "Çakı, düdük ve küçük makas, AFAD\u2019ın afet çantasında önerdiği malzemelerdendir."
    }
  },
  {
    id: "uyku-tulumu-battaniye",
    name: { en: "Sleeping bag or blanket", tr: "Uyku tulumu veya battaniye" },
    room: { en: "Bedroom", tr: "Yatak Odası" },
    isCorrect: true,
    feedback: {
      en: "AFAD recommends keeping a sleeping bag or a blanket in the disaster and emergency bag.",
      tr: "AFAD, afet ve acil durum çantasında uyku tulumu veya battaniye bulundurulmasını önerir."
    }
  },
  {
    id: "hijyen-malzemeleri",
    name: { en: "Hygiene supplies (soap, disinfectant, wet wipes, toilet paper)", tr: "Hijyen malzemeleri (sabun, dezenfektan, ıslak mendil, tuvalet kâğıdı)" },
    room: { en: "Bedroom", tr: "Yatak Odası" },
    isCorrect: true,
    feedback: {
      en: "On the AFAD disaster-bag list, hygiene supplies include soap and disinfectants, wet wipes, and toilet paper.",
      tr: "AFAD afet çantası listesinde hijyen malzemeleri arasında sabun ve dezenfektanlar, ıslak mendil ve tuvalet kâğıdı yer alır."
    }
  },
  {
    id: "sac-kurutma-makinesi",
    name: { en: "Hair dryer", tr: "Saç kurutma makinesi" },
    room: { en: "Bedroom", tr: "Yatak Odası" },
    isCorrect: false,
    feedback: {
      en: "It is not on AFAD’s disaster-bag list.",
      tr: "AFAD\u2019ın afet çantası listesinde yer almıyor."
    }
  },
  {
    id: "oyun-konsolu-tablet",
    name: { en: "Game console / tablet", tr: "Oyun konsolu / tablet" },
    room: { en: "Living room and kitchen", tr: "Salon-Mutfak" },
    isCorrect: false,
    feedback: {
      en: "It is not on AFAD’s disaster-bag list.",
      tr: "AFAD\u2019ın afet çantası listesinde yer almıyor."
    }
  },
  {
    id: "porselen-yemek-takimi",
    name: { en: "Porcelain dinner set", tr: "Porselen yemek takımı" },
    room: { en: "Living room and kitchen", tr: "Salon-Mutfak" },
    isCorrect: false,
    feedback: {
      en: "It is not on AFAD’s disaster-bag list.",
      tr: "AFAD\u2019ın afet çantası listesinde yer almıyor."
    }
  },
  {
    id: "utu",
    name: { en: "Iron", tr: "Ütü" },
    room: { en: "Bedroom", tr: "Yatak Odası" },
    isCorrect: false,
    feedback: {
      en: "It is not on AFAD’s disaster-bag list.",
      tr: "AFAD\u2019ın afet çantası listesinde yer almıyor."
    }
  }
];
