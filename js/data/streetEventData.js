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
