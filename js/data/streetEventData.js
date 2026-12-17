export const AFTERSHOCK = Object.freeze({
  distance: 130,
  duration: 3.5,
  hold: 2,
  prompt: {
    en: "Aftershock! Hold the C key: crouch.",
    tr: "Artçı sarsıntı! C tuşunu basılı tut: çömel."
  },
  hint: {
    en: "C: hold = crouch",
    tr: "C: basılı tut = çömel"
  },
  good: { en: "✓ Correct", tr: "✓ Doğru" },
  bad: { en: "✕ Wrong", tr: "✕ Yanlış" },
  explanation: {
    en: "In open ground, crouch so you are prepared for hazards coming from around you. During aftershocks, do what should also be done in the main earthquake.",
    tr: "Açık arazide çömelerek etraftan gelen tehlikelere karşı hazırlıklı olunmalıdır. Artçı depremler sırasında da ana depremde yapılması gerekenler yapılmalıdır."
  }
});

export const DEBRIS = Object.freeze({
  warning: {
    en: "The road has narrowed with debris. Pass carefully.",
    tr: "Yol döküntüyle daralmış. Dikkatli geç."
  },
  safe: {
    en: "✓ Correct: you stayed away from the damaged spot. Stay away from damaged buildings and power transmission lines.",
    tr: "✓ Doğru: hasarlı yerden uzak durdun. Hasarlı binalardan ve enerji nakil hatlarından uzak durun."
  },
  danger: {
    en: "Stay away from damaged buildings and power transmission lines.",
    tr: "Hasarlı binalardan ve enerji nakil hatlarından uzak durun."
  }
});

export const NEIGHBOUR_DECISION = Object.freeze({
  situation: {
    en: "While walking through the neighborhood you feel an aftershock. A nearby building has damaged walls and fallen plaster; a neighbor is thinking of going inside to fetch something they forgot.",
    tr: "Mahallede yürürken bir artçı sarsıntı hissediyorsun. Yakındaki bir binanın duvarlarında hasar ve sıva döküntüleri var; bir komşun unuttuğu eşyayı almak için içeri girmeyi düşünüyor."
  },
  options: [
    {
      id: "A",
      text: {
        en: "Go in with the neighbor so they can quickly fetch their belongings.",
        tr: "Komşunun hızlıca içeri girip eşyasını almasına eşlik etmek."
      }
    },
    {
      id: "B",
      text: {
        en: "Stay away from damaged buildings and power transmission lines, and continue across open ground to the assembly point.",
        tr: "Hasarlı binalardan ve enerji nakil hatlarından uzak durarak açık alandan toplanma noktasına devam etmek."
      },
      correct: true
    },
    {
      id: "C",
      text: {
        en: "Wait at the foot of the damaged building’s outer wall until the aftershock passes.",
        tr: "Artçı sarsıntı geçene kadar hasarlı binanın dış duvarının dibinde beklemek."
      }
    }
  ],
  explanation: {
    en: "Aftershocks can cause damage in buildings that are already damaged; therefore damaged buildings should not be entered until the shaking has completely stopped. If you are in an open area, stay away from damaged buildings and power transmission lines.",
    tr: "Artçı depremler hasarlı binalarda zarara yol açabilir; bu nedenle sarsıntılar tamamen bitene kadar hasarlı binalara girilmemelidir. Açık alandaysanız hasarlı binalardan ve enerji nakil hatlarından uzak durun."
  }
});

export const PARK_MESSAGE = {
  en: "The assembly area is ahead.",
  tr: "Toplanma alanı önünde."
};

export const CROWD_MESSAGE = {
  en: "A group of people ran past you in a panic.",
  tr: "Bir grup insan panikle koşarak yanından geçti."
};

export const PHONE_LEAD = {
  en: "You want to let your family know.",
  tr: "Ailene haber vermek istiyorsun."
};

export const PHONE_DECISION = Object.freeze({
  situation: {
    en: "While walking toward the assembly area, your phone charge is %15. You want to tell your family that you are safe and that you are going to the assembly area.",
    tr: "Toplanma alanına doğru yürürken telefonunun şarjı %15. Ailene güvende olduğunu ve toplanma alanına geçtiğini haber vermek istiyorsun."
  },
  options: [
    {
      id: "A",
      text: {
        en: "Call your family by voice through your operator and explain the situation.",
        tr: "Aileni operatör üzerinden sesli arayarak durumu anlatmak."
      }
    },
    {
      id: "B",
      text: {
        en: "Use SMS or an internet-based messaging app without making a voice call.",
        tr: "Sesli arama yapmadan SMS veya internet tabanlı mesajlaşma uygulamalarını kullanmak."
      },
      correct: true
    },
    {
      id: "C",
      text: {
        en: "Call everyone one by one and have long conversations to gather information.",
        tr: "Herkese tek tek uzun telefon görüşmeleri yaparak bilgi toplamak."
      }
    }
  ],
  explanation: {
    en: "Do not call through your operator, so that communication systems do not lock up. Prefer SMS and internet-based apps.",
    tr: "İletişim sistemlerinin kilitlenmemesi amacıyla operatörünüz üzerinden arama yapmayın. SMS ve internet tabanlı uygulamaları tercih edin."
  }
});

export const ELDER_PROMPT = {
  en: "An elderly neighbor is asking for help. E: talk",
  tr: "Yaşlı bir komşun yardım istiyor. E: konuş"
};

export const ELDER_FOLLOW = {
  en: "Your neighbor is following you.",
  tr: "Komşun seni takip ediyor."
};

export const ELDER_ARRIVE = {
  en: "You reached the assembly area together with your neighbor.",
  tr: "Komşunla birlikte toplanma alanına ulaştın."
};

export const ELDER_DECISION = Object.freeze({
  situation: {
    en: "An elderly neighbor with a cane is walking slowly and asks for help getting to the assembly area.",
    tr: "Bastonlu yaşlı bir komşun yavaş yürüyor ve toplanma alanına gitmek için yardım istiyor."
  },
  options: [
    {
      id: "A",
      text: {
        en: "Walk with them to the assembly area.",
        tr: "Ona eşlik edip birlikte toplanma alanına yürümek."
      },
      correct: true
    },
    {
      id: "B",
      text: {
        en: "Continue on your way without helping.",
        tr: "Yardım etmeden kendi yoluna devam etmek."
      }
    }
  ],
  explanation: {
    en: "First help people nearby who need urgent help. Then go to your neighborhood assembly point. Join the relief work. Help disaster survivors who need special attention -older people, babies, pregnant women, people with disabilities-.",
    tr: "Önce yakın çevrenizde acil yardıma gerek duyanlara yardım edin. Sonra mahalle toplanma noktanıza gidin. Yardım çalışmalarına katılın. Özel ilgiye ihtiyacı olan afetzedelere -yaşlılar, bebekler, hamileler, engelliler- yardımcı olun."
  }
});
