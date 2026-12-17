const STORAGE_KEY = "72saat_lang";

const STATIC = {
  title: {
    en: "72 Hours: Assembly Area",
    tr: "72 Saat: Toplanma Alanı"
  },
  subtitle: {
    en: "An earthquake just happened in Taşdelen. Before your phone battery runs out, you need to reach your family and the assembly area.",
    tr: "Taşdelen'de az önce bir deprem oldu. Telefonunun şarjı azalmadan ailene ve toplanma alanına ulaşmalısın."
  },
  badge: {
    en: "3D earthquake preparedness simulation",
    tr: "3D Deprem Hazırlık Simülasyonu"
  },
  chipBag: { en: "Pack a bag at home", tr: "Evde Çanta Hazırla" },
  chipBattery: { en: "15% starting charge", tr: "%15 Başlangıç Şarjı" },
  chipGoal: { en: "Reach the assembly area", tr: "Toplanma Alanına Ulaş" },
  controls: {
    en: "WASD: Walk · Shift: Sprint · C: Crouch · T: Phone · B: Bag · V: Camera",
    tr: "WASD: Yürü · Shift: Koş · C: Çömel · T: Telefon · B: Çanta · V: Kamera"
  },
  start: { en: "Start", tr: "Başla" },
  paused: { en: "Paused", tr: "Duraklatıldı" },
  resume: { en: "Continue", tr: "Devam et" },
  gameArea: { en: "Play area", tr: "Oyun alanı" },
  language: { en: "Language", tr: "Dil" }
};

let lang = "en";
const listeners = new Set();
let switchesBound = false;

function readStoredLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "tr") return saved;
  } catch (_error) {
    // Gizli modda localStorage kapalı olabilir.
  }
  return "en";
}

export function getLang() {
  return lang;
}

export function t(en, tr) {
  return lang === "tr" ? tr : en;
}

export function pick(value) {
  if (
    value &&
    typeof value === "object" &&
    typeof value.en === "string" &&
    typeof value.tr === "string"
  ) {
    return lang === "tr" ? value.tr : value.en;
  }
  return value == null ? "" : String(value);
}

export function onLangChange(fn) {
  if (typeof fn !== "function") return () => {};
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function applyStaticI18n() {
  document.documentElement.lang = lang;
  document.title = lang === "tr"
    ? "72 Saat: Toplanma Alanı"
    : "72 Hours: Assembly Area (72 Saat: Toplanma Alanı)";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const entry = STATIC[el.getAttribute("data-i18n")];
    if (entry) el.textContent = pick(entry);
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const entry = STATIC[el.getAttribute("data-i18n-aria")];
    if (entry) el.setAttribute("aria-label", pick(entry));
  });

  const nativeTitle = document.getElementById("title-native");
  if (nativeTitle) nativeTitle.hidden = lang === "tr";

  document.querySelectorAll("[data-set-lang]").forEach((btn) => {
    const selected = btn.getAttribute("data-set-lang") === lang;
    btn.setAttribute("aria-pressed", selected ? "true" : "false");
  });
}

export function setLang(next) {
  const value = next === "tr" ? "tr" : "en";
  if (value === lang) {
    applyStaticI18n();
    return;
  }
  lang = value;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (_error) {
    // Kayıt olmazsa seçilen dil bu oturumda yine kullanılır.
  }
  applyStaticI18n();
  for (const fn of listeners) {
    try {
      fn(lang);
    } catch (error) {
      console.error(error);
    }
  }
}

function bindSwitches() {
  if (switchesBound) return;
  switchesBound = true;
  document.querySelectorAll("[data-set-lang]").forEach((btn) => {
    btn.addEventListener("click", () => setLang(btn.getAttribute("data-set-lang")));
  });
}

export function initI18n() {
  lang = readStoredLang();
  bindSwitches();
  applyStaticI18n();
}
