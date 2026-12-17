import { pick, t, onLangChange } from "../core/i18n.js?v=4";
import {
  CROWD_MESSAGE,
  PHONE_LEAD,
  PHONE_DECISION,
  ELDER_PROMPT,
  ELDER_FOLLOW,
  ELDER_ARRIVE,
  ELDER_DECISION
} from "../data/streetEventData.js?v=4";
import {
  SEGMENTS,
  YARD,
  JUNCTIONS,
  OBSTACLE_A,
  OBSTACLE_B,
  isWalkable,
  isInsideAssemblyZone,
  inRect,
  toWorld
} from "./streetLayout.js?v=4";

function findElder() {
  const seg = SEGMENTS[16];
  const dist = Math.min(28, seg.len - 1);
  for (let lateral = 5.5; lateral >= 1.2; lateral -= 0.5) {
    if (seg.half + 0.3 - lateral < 3) continue;
    const point = toWorld(seg.yaw, seg.ax + seg.ux * dist, seg.az + seg.uz * dist, 0, lateral);
    if (isWalkable(point.x, point.z)) return { x: point.x, z: point.z, yaw: seg.yaw };
  }
  const fallback = toWorld(seg.yaw, seg.ax + seg.ux * dist, seg.az + seg.uz * dist, 0, 3);
  return { x: fallback.x, z: fallback.z, yaw: seg.yaw };
}

function farFrom(points, x, z, min) {
  return points.every((point) => Math.hypot(x - point.x, z - point.z) > min);
}

function forwardOf(spot, x, z) {
  const dx = x - spot.x;
  const dz = z - spot.z;
  const c = Math.cos(spot.yaw);
  const s = Math.sin(spot.yaw);
  return dx * c - dz * s;
}

export function createStreetExtras(player, context, people) {
  const results = { crowd: null, phone: null, escort: null, escortArrived: false };
  const elder = findElder();
  people.setElder(elder.x, elder.z, elder.yaw);
  let mode = "wait";
  let lastMark = 0;
  let sawShock = false;
  let sawDebris = false;
  let listening = false;
  let prompted = false;
  let phoneOpen = false;
  let crowdAge = -1;

  function baseHint() {
    const hint = context.streetHint;
    return typeof hint === "function" ? hint() : hint;
  }

  function onKeyE(event) {
    if (event.code !== "KeyE" || event.repeat || phoneOpen) return;
    if (context.isPanelOpen()) return;
    talk();
  }

  function syncKey(active) {
    if (active && !listening) {
      window.addEventListener("keydown", onKeyE);
      listening = true;
    } else if (!active && listening) {
      window.removeEventListener("keydown", onKeyE);
      listening = false;
    }
  }

  function talk() {
    syncKey(false);
    prompted = false;
    context.showMessage("");
    context.openDecision(ELDER_DECISION, (id, correct) => {
      const helped = id === "A";
      results.escort = helped ? "helped" : "declined";
      mode = helped ? "follow" : "leave";
      if (helped) context.showMessage(pick(ELDER_FOLLOW));
      context.openFeedback({ correct, explanation: ELDER_DECISION.explanation }, () => {
        context.setHint(baseHint());
      });
    });
  }

  function gates(info, points) {
    if (info.panel || info.inYard || info.shock || info.neighbour || info.debris) return false;
    if (info.travel - lastMark < 15) return false;
    return farFrom(points, info.x, info.z, 15);
  }

  function showElderPrompt() {
    context.showMessage(pick(ELDER_PROMPT), { persistent: true });
    context.setHint(baseHint() + " · " + t("E: talk", "E: konuş"));
  }

  const stopLang = onLangChange(() => {
    if (prompted) showElderPrompt();
  });

  return {
    update(dt, info) {
      if (info.shock) sawShock = true;
      else if (sawShock) {
        lastMark = info.travel;
        sawShock = false;
      }
      if (info.debris) sawDebris = true;
      else if (sawDebris) {
        lastMark = info.travel;
        sawDebris = false;
      }
      const x = info.x;
      const z = info.z;
      if (crowdAge >= 0 && crowdAge < 3) crowdAge += dt;
      if (!results.crowd && !people.crowdBusy() && info.aftershockDone && info.play && !info.panel && !info.inYard && !info.shock && !info.neighbour && !info.debris) {
        if (people.startCrowd(player)) {
          results.crowd = "seen";
          lastMark = info.travel;
          crowdAge = 0;
          context.showMessage(pick(CROWD_MESSAGE));
        }
      }
      const quiet = crowdAge < 0 || crowdAge >= 3;
      // Telefon adımında SMS/arama düğmeleriyle birleştirilecek; Karar 2 iki kez gösterilmemeli.
      if (quiet && !results.phone && results.crowd && !people.crowdBusy() && !phoneOpen && info.travel >= 200 && gates(info, [OBSTACLE_A, OBSTACLE_B])) {
        if (typeof context.hasSms === "function" && context.hasSms()) {
          results.phone = "B";
        } else {
          phoneOpen = true;
          context.showMessage(pick(PHONE_LEAD));
          const battery = typeof context.getBattery === "function" ? context.getBattery() : 15;
          context.openDecision({ ...PHONE_DECISION, battery }, (id, correct) => {
            results.phone = id;
            if (id === "B" && typeof context.markSmsFromChoice === "function") context.markSmsFromChoice();
            else if ((id === "A" || id === "C") && typeof context.markCallFromChoice === "function") context.markCallFromChoice();
            context.openFeedback({ correct, explanation: PHONE_DECISION.explanation }, () => {
              phoneOpen = false;
              lastMark = info.travel;
            });
          });
        }
      }
      const dist = Math.hypot(x - elder.x, z - elder.z);
      const ready = !phoneOpen && !info.panel && !info.shock && !info.neighbour;
      if (!results.escort && ready && forwardOf(elder, x, z) > 15) {
        results.escort = "passed";
        mode = "leave";
        syncKey(false);
        if (prompted) {
          prompted = false;
          context.showMessage("");
          context.setHint(baseHint());
        }
      }
      const inRange = ready && !results.escort && dist < 5;
      syncKey(inRange);
      if (inRange && !prompted) {
        prompted = true;
        showElderPrompt();
      } else if (!inRange && prompted && dist > 8) {
        prompted = false;
        context.showMessage("");
        context.setHint(baseHint());
      }
      if (!results.escortArrived && mode === "follow" && info.play && isInsideAssemblyZone(x, z)) {
        results.escortArrived = true;
        context.showMessage(pick(ELDER_ARRIVE));
      }
    },
    blocksMessages() {
      return crowdAge >= 0 && crowdAge < 3;
    },
    isPrompting() {
      return prompted;
    },
    peopleState() {
      return { mode, isWalkable };
    },
    getResults() {
      return results;
    },
    dispose() {
      syncKey(false);
      stopLang();
    }
  };
}

export function inYard(x, z) {
  return inRect(x, z, YARD.x, YARD.z, YARD.yaw, YARD.hx, YARD.hz);
}

export function inJunction(x, z) {
  return JUNCTIONS.some((joint) => Math.hypot(x - joint.x, z - joint.z) < joint.r);
}
