export const AFTERSHOCK = Object.freeze({
  distance: 130,
  duration: 3.5,
  hold: 2,
  prompt: "Artçı sarsıntı! C tuşunu basılı tut: çömel.",
  hint: "C: basılı tut = çömel",
  good: "✓ Doğru",
  bad: "✕ Yanlış",
  explanation: "Açık arazide çömelerek etraftan gelen tehlikelere karşı hazırlıklı olunmalıdır. Artçı depremler sırasında da ana depremde yapılması gerekenler yapılmalıdır."
});

export const DEBRIS = Object.freeze({
  warning: "Yol döküntüyle daralmış. Dikkatli geç.",
  safe: "✓ Doğru: hasarlı yerden uzak durdun. Hasarlı binalardan ve enerji nakil hatlarından uzak durun.",
  danger: "Hasarlı binalardan ve enerji nakil hatlarından uzak durun."
});

export const NEIGHBOUR_DECISION = Object.freeze({
  situation: "Mahallede yürürken bir artçı sarsıntı hissediyorsun. Yakındaki bir binanın duvarlarında hasar ve sıva döküntüleri var; bir komşun unuttuğu eşyayı almak için içeri girmeyi düşünüyor.",
  options: [
    { id: "A", text: "Komşunun hızlıca içeri girip eşyasını almasına eşlik etmek." },
    { id: "B", text: "Hasarlı binalardan ve enerji nakil hatlarından uzak durarak açık alandan toplanma noktasına devam etmek.", correct: true },
    { id: "C", text: "Artçı sarsıntı geçene kadar hasarlı binanın dış duvarının dibinde beklemek." }
  ],
  explanation: "Artçı depremler hasarlı binalarda zarara yol açabilir; bu nedenle sarsıntılar tamamen bitene kadar hasarlı binalara girilmemelidir. Açık alandaysanız hasarlı binalardan ve enerji nakil hatlarından uzak durun."
});

export const PARK_MESSAGE = "Toplanma alanı önünde.";

export const CROWD_MESSAGE = "Bir grup insan panikle koşarak yanından geçti.";

export const PHONE_LEAD = "Ailene haber vermek istiyorsun.";

export const PHONE_DECISION = Object.freeze({
  situation: "Toplanma alanına doğru yürürken telefonunun şarjı %15. Ailene güvende olduğunu ve toplanma alanına geçtiğini haber vermek istiyorsun.",
  options: [
    { id: "A", text: "Aileni operatör üzerinden sesli arayarak durumu anlatmak." },
    { id: "B", text: "Sesli arama yapmadan SMS veya internet tabanlı mesajlaşma uygulamalarını kullanmak.", correct: true },
    { id: "C", text: "Herkese tek tek uzun telefon görüşmeleri yaparak bilgi toplamak." }
  ],
  explanation: "İletişim sistemlerinin kilitlenmemesi amacıyla operatörünüz üzerinden arama yapmayın. SMS ve internet tabanlı uygulamaları tercih edin."
});

export const ELDER_PROMPT = "Yaşlı bir komşun yardım istiyor. E: konuş";
export const ELDER_FOLLOW = "Komşun seni takip ediyor.";
export const ELDER_ARRIVE = "Komşunla birlikte toplanma alanına ulaştın.";

export const ELDER_DECISION = Object.freeze({
  situation: "Bastonlu yaşlı bir komşun yavaş yürüyor ve toplanma alanına gitmek için yardım istiyor.",
  options: [
    { id: "A", text: "Ona eşlik edip birlikte toplanma alanına yürümek.", correct: true },
    { id: "B", text: "Yardım etmeden kendi yoluna devam etmek." }
  ],
  explanation: "Önce yakın çevrenizde acil yardıma gerek duyanlara yardım edin. Sonra mahalle toplanma noktanıza gidin. Yardım çalışmalarına katılın. Özel ilgiye ihtiyacı olan afetzedelere -yaşlılar, bebekler, hamileler, engelliler- yardımcı olun."
});
