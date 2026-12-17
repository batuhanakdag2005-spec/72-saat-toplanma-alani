// Sokak sahnesinde sol üstte duran canlı mini harita (Rota Haritası).
// Saf HTML5 2D Canvas; dış bağımlılık yok. Oyun mantığına, çarpışmaya ve puanlamaya dokunmaz.
import { onLangChange, t } from "../core/i18n.js?v=4";
import { SEGMENTS, MOUTHS, DRAW_EXTRA, START_POSITION, PARK } from "../scenes/streetPaths.js?v=4";

// Rota 1: Otopark avlusu (başlangıç) -> J1 -> Hürriyet bağlantısı (C) -> Hürriyet Cd. -> H
// -> Turgut Özal Cd. -> Y -> Sj -> Selen Sk. -> toplanma alanı parkının karşısı.
// ROUTE-REFERENCE §5.4 topolojisine göre Rota 1 segmentleri: 0, 4, 5, 6, 7, 8, 13, 14, 15, 16, 17, 18.
const ROUTE1_SEGMENTS = [0, 4, 5, 6, 7, 8, 13, 14, 15, 16, 17];

export const ROUTE1_POINTS = buildRoute1();

function buildRoute1() {
  const points = [{ x: START_POSITION.x, z: START_POSITION.z }];
  const first = SEGMENTS[ROUTE1_SEGMENTS[0]];
  points.push({ x: first.ax, z: first.az });
  for (const index of ROUTE1_SEGMENTS) {
    const seg = SEGMENTS[index];
    points.push({ x: seg.bx, z: seg.bz });
  }
  // Selen Sk. üzerinde parkın karşısındaki nokta, sonra parkın içi.
  const selen = SEGMENTS[18];
  const along = (PARK.x - selen.ax) * selen.ux + (PARK.z - selen.az) * selen.uz;
  points.push({ x: selen.ax + selen.ux * along, z: selen.az + selen.uz * along });
  points.push({ x: PARK.x, z: PARK.z });
  return points;
}

function computeBounds() {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  const add = (x, z) => {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  };
  for (const seg of [...SEGMENTS, ...MOUTHS, ...DRAW_EXTRA]) {
    add(seg.ax, seg.az);
    add(seg.bx, seg.bz);
  }
  add(START_POSITION.x, START_POSITION.z);
  add(PARK.x - PARK.hx, PARK.z - PARK.hz);
  add(PARK.x + PARK.hx, PARK.z + PARK.hz);
  return { minX, maxX, minZ, maxZ };
}

export function createMinimap(container) {
  const root = document.createElement("div");
  root.className = "minimap";
  root.setAttribute("aria-hidden", "true");

  const title = document.createElement("p");
  title.className = "minimap-title";

  const canvas = document.createElement("canvas");
  canvas.className = "minimap-canvas";

  const legend = document.createElement("ul");
  legend.className = "minimap-legend";
  const legendItems = [
    ["route", () => t("Route 1", "Rota 1")],
    ["park", () => t("Assembly Area", "Toplanma Alanı")],
    ["player", () => t("You", "Sen")]
  ];
  const legendLabels = [];
  for (const [cls, text] of legendItems) {
    const li = document.createElement("li");
    const dot = document.createElement("span");
    dot.className = "minimap-key minimap-key-" + cls;
    const labelNode = document.createTextNode(text());
    legendLabels.push({ labelNode, text });
    li.append(dot, labelNode);
    legend.append(li);
  }

  function applyCopy() {
    title.textContent = t("Route map", "Rota Haritası");
    for (const item of legendLabels) item.labelNode.textContent = item.text();
    draw(last);
  }

  root.append(title, canvas, legend);
  container.append(root);

  const ctx = canvas.getContext("2d");
  const bounds = computeBounds();
  let cssW = 0;
  let cssH = 0;
  let scale = 1;
  let offX = 0;
  let offY = 0;
  let last = { x: START_POSITION.x, z: START_POSITION.z, yaw: 0 };

  // Dünya (x, z) -> harita pikseli. Yukarıdan bakış: +x sağa, +z aşağı.
  // Bu yönelimde oyuncunun sağı haritada da sağda kalır (ayna yok).
  const px = (x) => offX + (x - bounds.minX) * scale;
  const py = (z) => offY + (z - bounds.minZ) * scale;

  function layout() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (w === cssW && h === cssH) return false;
    cssW = w;
    cssH = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pad = 12;
    const spanX = bounds.maxX - bounds.minX || 1;
    const spanZ = bounds.maxZ - bounds.minZ || 1;
    scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanZ);
    offX = (w - spanX * scale) / 2;
    offY = (h - spanZ * scale) / 2;
    return true;
  }

  function path(points) {
    ctx.beginPath();
    points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(px(p.x), py(p.z));
      else ctx.lineTo(px(p.x), py(p.z));
    });
  }

  function segmentLine(seg) {
    ctx.beginPath();
    ctx.moveTo(px(seg.ax), py(seg.az));
    ctx.lineTo(px(seg.bx), py(seg.bz));
    ctx.stroke();
  }

  function label(text, x, y, color) {
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(9, 15, 29, 0.9)";
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function draw(player) {
    layout();
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Tüm yol ağı: soluk arduvaz
    ctx.strokeStyle = "rgba(148, 163, 184, 0.42)";
    ctx.lineWidth = 4;
    for (const seg of SEGMENTS) segmentLine(seg);
    ctx.lineWidth = 2.5;
    for (const seg of [...MOUTHS, ...DRAW_EXTRA]) segmentLine(seg);

    // Toplanma alanı parkı
    ctx.save();
    ctx.translate(px(PARK.x), py(PARK.z));
    ctx.rotate(-PARK.yaw);
    ctx.fillStyle = "rgba(52, 211, 153, 0.28)";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.rect(-PARK.hx * scale, -PARK.hz * scale, PARK.hx * 2 * scale, PARK.hz * 2 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Rota 1: parlayan sarı çizgi
    const route = ROUTE1_POINTS;
    ctx.save();
    ctx.shadowColor = "rgba(250, 204, 21, 0.9)";
    ctx.shadowBlur = 8;
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    path(route);
    ctx.stroke();
    ctx.restore();

    // Başlangıç: Ev
    const sx = px(START_POSITION.x);
    const sz = py(START_POSITION.z);
    ctx.fillStyle = "#e2e8f0";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(sx, sz, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    label(t("Home", "Ev"), sx + 12, sz - 7, "#e2e8f0");

    // Toplanma alanı işareti (parlayan zümrüt)
    const gx = px(PARK.x);
    const gz = py(PARK.z);
    ctx.save();
    ctx.shadowColor = "rgba(52, 211, 153, 0.95)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(gx, gz, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Oyuncu: yön konisi + nokta
    // İleri yön dünya düzleminde (-sin yaw, -cos yaw); haritada da aynı (dx, dz).
    const fx = -Math.sin(player.yaw);
    const fz = -Math.cos(player.yaw);
    const cx = px(player.x);
    const cy = py(player.z);
    const angle = Math.atan2(fz, fx);
    ctx.save();
    const cone = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
    cone.addColorStop(0, "rgba(56, 189, 248, 0.55)");
    cone.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 22, angle - 0.5, angle + 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#38bdf8";
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Küçük yön oku
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 11, cy + Math.sin(angle) * 11);
    ctx.lineTo(cx + Math.cos(angle + 2.5) * 6, cy + Math.sin(angle + 2.5) * 6);
    ctx.lineTo(cx + Math.cos(angle - 2.5) * 6, cy + Math.sin(angle - 2.5) * 6);
    ctx.closePath();
    ctx.fill();
  }

  function update(player) {
    if (!player) return;
    last = { x: player.x, z: player.z, yaw: player.yaw };
    draw(last);
  }

  function onResize() {
    cssW = 0;
    draw(last);
  }
  const stopLang = onLangChange(applyCopy);
  window.addEventListener("resize", onResize);
  applyCopy();

  return {
    element: root,
    update,
    dispose() {
      stopLang();
      window.removeEventListener("resize", onResize);
      root.remove();
    }
  };
}
