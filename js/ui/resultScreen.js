import { HOUSE_ITEMS } from "../data/houseData.js";
import { AFTERSHOCK, NEIGHBOUR_DECISION, PHONE_DECISION } from "../data/streetEventData.js";

const ASSEMBLY_URL = "https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-acil-toplanma-alani-sorgulama";

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function scoreOf(items, battery, events, smsSent) {
  const correct = Math.min(40, items.filter((item) => item.isCorrect).length * 4);
  const road = (events.obstacle === "safe" ? 15 : 0) + (events.neighbour === "B" ? 15 : 0);
  const sms = smsSent ? 20 : 0;
  const charge = Math.min(10, Math.max(0, battery));
  return { correct, road, sms, charge, total: correct + road + sms + charge };
}

function tierText(total) {
  if (total >= 80) return "Hazırlıklı tamamladın";
  if (total >= 50) return "Temel hazırlık tamam";
  return "Eksikleri tamamlayıp tekrar dene";
}

function aftershockLine(value) {
  if (value === "crouched") return "Çömeldin (✓)";
  if (value === "standing") return "Ayakta kaldın (✕)";
  return "Karşılaşılmadı";
}

function elderLine(events) {
  if (events.escortArrived) return "Toplanma alanına kadar eşlik ettin";
  if (events.escort === "declined" || events.escort === "passed") return "Yardım etmedin";
  return "Karşılaşılmadı";
}

export function createResultScreen(container) {
  const overlay = el("div", "", "pause-overlay");
  overlay.style.zIndex = "20";
  overlay.hidden = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "result-title");
  const card = el("div", "", "pause-card");
  card.style.maxWidth = "36rem";
  card.style.maxHeight = "85vh";
  card.style.overflowY = "auto";
  card.style.textAlign = "left";
  overlay.appendChild(card);
  container.appendChild(overlay);

  function showScore(summary) {
    const items = summary.items || [];
    const battery = typeof summary.battery === "number" ? summary.battery : 0;
    const events = summary.events || {};
    const points = scoreOf(items, battery, events, summary.smsSent);
    card.replaceChildren();
    const title = el("h2", tierText(points.total), "pause-title");
    title.id = "result-title";
    title.style.textAlign = "center";
    const total = el("p", "Puan: " + points.total + "/100");
    total.style.fontWeight = "700";
    const list = el("ul");
    list.style.paddingLeft = "1.2rem";
    [
      ["Doğru eşyalar", points.correct, 40],
      ["Yol kararları", points.road, 30],
      ["Aileye SMS", points.sms, 20],
      ["Kalan şarj", points.charge, 10]
    ].forEach((row) => {
      list.appendChild(el("li", row[0] + ": " + row[1] + "/" + row[2]));
    });
    const shock = el("p", "Artçı sarsıntı: " + aftershockLine(events.aftershock));
    const elder = el("p", "Yaşlı komşu: " + elderLine(events));
    const review = el("h3", "Alınmayan doğru eşyalar");
    card.append(title, total, list, shock, elder, review);
    const have = new Set(items.filter((item) => item.isCorrect).map((item) => item.id));
    const missing = HOUSE_ITEMS.filter((item) => item.isCorrect && !have.has(item.id));
    if (missing.length === 0) {
      card.appendChild(el("p", "Tüm doğru eşyaları aldın."));
    } else {
      missing.forEach((item) => {
        card.appendChild(el("h3", item.name));
        card.appendChild(el("p", item.feedback));
      });
    }
    card.appendChild(el("h3", "Karar açıklamaları"));
    card.appendChild(el("h3", "Karar 2"));
    card.appendChild(el("p", PHONE_DECISION.explanation));
    card.appendChild(el("h3", "Karar 3"));
    card.appendChild(el("p", NEIGHBOUR_DECISION.explanation));
    card.appendChild(el("h3", "Artçı sarsıntı"));
    card.appendChild(el("p", AFTERSHOCK.explanation));
    const link = el("a", "e-Devlet: Afet ve Acil Durum Toplanma Alanı Sorgulama");
    link.href = ASSEMBLY_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const linkLine = el("p");
    linkLine.appendChild(link);
    const note = el("p", "Not: Puanlama ve pil kuralları oyun tasarımıdır; hazırlık bilgileri AFAD kaynaklıdır.");
    note.style.color = "#64748b";
    const again = el("button", "Tekrar oyna", "start-button");
    again.type = "button";
    again.style.marginTop = "1rem";
    again.addEventListener("click", () => window.location.reload());
    card.append(linkLine, note, again);
    again.focus();
  }

  function show(summary) {
    card.replaceChildren();
    const title = el("h2", "Toplanma Alanına Ulaştın", "pause-title");
    title.id = "result-title";
    title.style.textAlign = "center";
    const text = el("p", "Ailene kavuştun.");
    card.append(title, text);
    if (summary.events && summary.events.escortArrived) {
      card.appendChild(el("p", "Yaşlı komşun da güvenle toplanma alanına ulaştı."));
    }
    const next = el("button", "Sonucu gör", "start-button");
    next.type = "button";
    next.style.marginTop = "1rem";
    next.addEventListener("click", () => showScore(summary));
    card.appendChild(next);
    overlay.hidden = false;
    next.focus();
  }

  return { show };
}
