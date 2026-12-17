import { HOUSE_ITEMS } from "../data/houseData.js?v=4";
import { AFTERSHOCK, NEIGHBOUR_DECISION, PHONE_DECISION } from "../data/streetEventData.js?v=4";
import { onLangChange, pick, t } from "../core/i18n.js?v=4";

const ASSEMBLY_URL = "https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-acil-toplanma-alani-sorgulama";

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function elderHelped(events) {
  return Boolean(events.escortArrived || events.escort === "helped");
}

function scoreOf(items, battery, events, smsSent) {
  const correct = Math.min(40, items.filter((item) => item.isCorrect).length * 4);
  const road = (events.obstacle === "safe" ? 15 : 0) + (events.neighbour === "B" ? 15 : 0);
  const sms = smsSent ? 20 : 0;
  const charge = Math.min(10, Math.max(0, battery));
  return { correct, road, sms, charge, total: correct + road + sms + charge };
}

function tierText(total) {
  if (total >= 80) return t("You finished well prepared", "Hazırlıklı tamamladın");
  if (total >= 50) return t("The basic preparation is done", "Temel hazırlık tamam");
  return t("Fill in the gaps and try again", "Eksikleri tamamlayıp tekrar dene");
}

function toneClass(total) {
  if (total >= 80) return "is-high";
  if (total >= 50) return "is-mid";
  return "is-low";
}

function aftershockLine(value) {
  if (value === "crouched") return t("You crouched (✓)", "Çömeldin (✓)");
  if (value === "standing") return t("You stayed standing (✕)", "Ayakta kaldın (✕)");
  return t("Not encountered", "Karşılaşılmadı");
}

function elderLine(events) {
  if (elderHelped(events)) return t("You escorted them to the assembly area", "Toplanma alanına kadar eşlik ettin");
  if (events.escort === "declined" || events.escort === "passed") return t("You did not help", "Yardım etmedin");
  return t("Not encountered", "Karşılaşılmadı");
}

function brandLine() {
  return t(
    "72 Hours: Assembly Area (72 Saat: Toplanma Alanı)",
    "72 Saat: Toplanma Alanı"
  );
}

function shockTone(value) {
  if (value === "crouched") return "is-good";
  if (value === "standing") return "is-bad";
  return "is-muted";
}

function elderTone(events) {
  if (elderHelped(events)) return "is-good";
  if (events.escort === "declined" || events.escort === "passed") return "is-bad";
  return "is-muted";
}

function progressBar(value, max, tone) {
  const track = el("div", "", "result-bar-track");
  const fill = el("div", "", tone ? "result-bar-fill " + tone : "result-bar-fill");
  const percent = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  fill.style.width = percent + "%";
  track.appendChild(fill);
  return track;
}

function categoryRow(label, value, max) {
  const row = el("div", "", "result-row");
  const head = el("div", "", "result-row-head");
  head.append(el("span", label, "result-row-label"), el("span", value + " / " + max, "result-row-points"));
  row.append(head, progressBar(value, max, ""));
  return row;
}

function statusPill(label, value, tone) {
  const pill = el("div", "", "result-pill" + (tone ? " " + tone : ""));
  pill.append(el("span", label, "result-pill-label"), el("span", value, "result-pill-value"));
  return pill;
}

function itemCard(title, body) {
  const card = el("article", "", "result-item-card");
  card.append(el("h4", title), el("p", body));
  return card;
}

export function createResultScreen(container) {
  const overlay = el("div", "", "pause-overlay result-overlay");
  overlay.hidden = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "result-title");
  const card = el("div", "", "result-card");
  overlay.appendChild(card);
  container.appendChild(overlay);

  let lastSummary = null;
  let view = "arrive";

  function showScore(summary, shouldFocus) {
    view = "score";
    lastSummary = summary;
    const items = summary.items || [];
    const battery = typeof summary.battery === "number" ? summary.battery : 0;
    const events = summary.events || {};
    const points = scoreOf(items, battery, events, summary.smsSent);
    const tone = toneClass(points.total);
    card.className = "result-card";
    card.replaceChildren();

    const brand = el("p", brandLine(), "result-brand");
    const title = el("h2", tierText(points.total), "result-heading");
    title.id = "result-title";
    const score = el("p", points.total + " / 100", "result-score-badge " + tone);
    const hero = el("div", "", "result-hero");
    hero.append(title, score, progressBar(points.total, 100, tone));

    const rows = el("div", "", "result-rows");
    [
      [t("Correct items", "Doğru eşyalar"), points.correct, 40],
      [t("Route decisions", "Yol kararları"), points.road, 30],
      [t("SMS to family", "Aileye SMS"), points.sms, 20],
      [t("Battery left", "Kalan şarj"), points.charge, 10]
    ].forEach((row) => {
      rows.appendChild(categoryRow(row[0], row[1], row[2]));
    });

    const grid = el("div", "", "result-grid");
    grid.append(
      statusPill(t("Aftershock", "Artçı sarsıntı"), aftershockLine(events.aftershock), shockTone(events.aftershock)),
      statusPill(t("Elderly neighbor", "Yaşlı komşu"), elderLine(events), elderTone(events))
    );

    const missingSection = el("section", "", "result-section");
    missingSection.appendChild(el("h3", t("Correct items you did not take", "Alınmayan doğru eşyalar")));
    const have = new Set(items.filter((item) => item.isCorrect).map((item) => item.id));
    const missing = HOUSE_ITEMS.filter((item) => item.isCorrect && !have.has(item.id));
    if (missing.length === 0) {
      missingSection.appendChild(el("p", t("You took every correct item.", "Tüm doğru eşyaları aldın.")));
    } else {
      missing.forEach((item) => {
        missingSection.appendChild(itemCard(pick(item.name), pick(item.feedback)));
      });
    }

    const decisions = el("section", "", "result-section");
    decisions.appendChild(el("h3", t("Decision explanations", "Karar açıklamaları")));
    decisions.append(
      itemCard(t("Decision 2", "Karar 2"), pick(PHONE_DECISION.explanation)),
      itemCard(t("Decision 3", "Karar 3"), pick(NEIGHBOUR_DECISION.explanation)),
      itemCard(t("Aftershock", "Artçı sarsıntı"), pick(AFTERSHOCK.explanation))
    );

    const link = el("a", t(
      "e-Devlet: Disaster and Emergency Assembly Area Inquiry",
      "e-Devlet: Afet ve Acil Durum Toplanma Alanı Sorgulama"
    ), "result-link-btn");
    link.href = ASSEMBLY_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const note = el("p", t(
      "Note: The score and battery rules are game design; the preparedness information comes from AFAD.",
      "Not: Puanlama ve pil kuralları oyun tasarımıdır; hazırlık bilgileri AFAD kaynaklıdır."
    ), "result-note");
    const again = el("button", t("Play again", "Tekrar oyna"), "start-button");
    again.type = "button";
    again.addEventListener("click", () => window.location.reload());

    card.append(brand, hero, rows, grid, missingSection, decisions, link, note, again);
    if (shouldFocus !== false) {
      title.tabIndex = -1;
      title.focus();
    }
  }

  function show(summary, shouldFocus) {
    view = "arrive";
    lastSummary = summary;
    card.className = "result-card result-reunion";
    card.replaceChildren();
    const brand = el("p", brandLine(), "result-brand");
    const badge = el("p", t("SAFE AREA", "GÜVENLİ ALAN"), "result-badge");
    const title = el("h2", t("You Reached the Assembly Area", "Toplanma Alanına Ulaştın"), "result-heading");
    title.id = "result-title";
    const highlight = el("div", "", "result-highlight");
    highlight.appendChild(el("p", t("You reunited with your family.", "Ailene kavuştun.")));
    const events = summary && summary.events ? summary.events : {};
    if (elderHelped(events)) {
      highlight.appendChild(el("p", t(
        "Your elderly neighbor also reached the assembly area safely.",
        "Yaşlı komşun da güvenle toplanma alanına ulaştı."
      )));
    }
    const next = el("button", t("See the result", "Sonucu gör"), "start-button");
    next.type = "button";
    next.addEventListener("click", () => showScore(summary));
    card.append(brand, badge, title, highlight, next);
    overlay.hidden = false;
    if (shouldFocus !== false) next.focus();
  }

  onLangChange(() => {
    if (overlay.hidden || !lastSummary) return;
    if (view === "score") showScore(lastSummary, false);
    else show(lastSummary, false);
  });

  return { show };
}
