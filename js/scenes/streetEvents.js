import { playTremor } from "../core/audio.js?v=5";
import { onLangChange, pick } from "../core/i18n.js?v=4";
import { AFTERSHOCK, DEBRIS, NEIGHBOUR_DECISION, PARK_MESSAGE } from "../data/streetEventData.js?v=4";
import { createStreetExtras, inJunction, inYard } from "./streetEventsExtra.js?v=4";
import {
  OBSTACLE_A,
  OBSTACLE_B,
  NEIGHBOUR,
  PARK,
  YARD,
  JUNCTIONS,
  inRect
} from "./streetLayout.js?v=4";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function localZ(item, x, z) {
  const dx = x - item.x;
  const dz = z - item.z;
  const c = Math.cos(item.yaw);
  const s = Math.sin(item.yaw);
  return dx * s + dz * c;
}

export function createStreetEvents(player, context, people) {
  const results = { aftershock: null, obstacle: null, neighbour: null };
  const extras = createStreetExtras(player, context, people);
  let walked = 0;
  let travel = 0;
  let lastX = player.x;
  let lastZ = player.z;
  let phase = "idle";
  let timer = 0;
  let held = 0;
  let crouch = false;
  let shake = { x: 0, z: 0 };
  let neighbourPhase = "wait";
  let neighbourTimer = 0;
  let debrisBusy = false;
  const debris = [
    { item: OBSTACLE_A, near: false, result: null },
    { item: OBSTACLE_B, near: false, result: null }
  ];
  let parkShown = false;

  function onKey(event) {
    if (event.code !== "KeyC" || event.repeat) return;
    if (phase !== "shake") return;
    crouch = event.type === "keydown";
  }
  function onBlur() {
    crouch = false;
  }
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);
  window.addEventListener("blur", onBlur);

  function inJunctionOrYard() {
    const x = player.x;
    const z = player.z;
    if (inRect(x, z, YARD.x, YARD.z, YARD.yaw, YARD.hx, YARD.hz)) return true;
    return JUNCTIONS.some((joint) => Math.hypot(x - joint.x, z - joint.z) < joint.r);
  }

  function neighbourBusy() {
    return neighbourPhase === "tremor" || neighbourPhase === "panel" || neighbourPhase === "feedback";
  }

  function baseHint() {
    const hint = context.streetHint;
    return typeof hint === "function" ? hint() : hint;
  }

  function finishAftershock() {
    phase = "done";
    shake = { x: 0, z: 0 };
    crouch = false;
    const good = held >= AFTERSHOCK.hold;
    results.aftershock = good ? "crouched" : "standing";
    context.setHint(baseHint());
    context.showMessage("");
    context.openFeedback({
      correct: good,
      explanation: AFTERSHOCK.explanation
    }, null);
  }

  function updateDebris() {
    const x = player.x;
    const z = player.z;
    debrisBusy = false;
    if (results.obstacle) return;
    for (const entry of debris) {
      const dist = Math.hypot(x - entry.item.x, z - entry.item.z);
      if (dist < 8 && !entry.near && !extras.blocksMessages()) {
        entry.near = true;
        context.showMessage(pick(DEBRIS.warning));
      }
      if (entry.near && !entry.result) debrisBusy = true;
      if (!entry.result && dist < 4 && localZ(entry.item, x, z) > 0.3 && !extras.blocksMessages()) {
        entry.result = "danger";
        results.obstacle = "danger";
        context.showMessage(pick(DEBRIS.danger));
        debrisBusy = false;
      } else if (!entry.result && entry.near && dist > 11 && !extras.blocksMessages()) {
        entry.result = "safe";
        results.obstacle = "safe";
        context.showMessage(pick(DEBRIS.safe));
        debrisBusy = false;
      }
    }
  }

  function updateNeighbour(dt) {
    const dist = Math.hypot(player.x - NEIGHBOUR.x, player.z - NEIGHBOUR.z);
    const nearPark = Math.hypot(player.x - PARK.x, player.z - PARK.z) < 35;
    if (neighbourPhase === "wait" && !context.isPanelOpen() && (dist < 14 || nearPark)) {
      neighbourPhase = "tremor";
      neighbourTimer = 0;
      playTremor(1.2);
    }
    if (neighbourPhase === "tremor") {
      neighbourTimer += dt;
      const amp = reduced ? 0 : 0.025;
      shake = { x: Math.sin(neighbourTimer * 40) * amp, z: Math.cos(neighbourTimer * 33) * amp };
      if (neighbourTimer >= 1.2) {
        if (context.isPanelOpen()) {
          shake = { x: 0, z: 0 };
          return;
        }
        shake = { x: 0, z: 0 };
        neighbourPhase = "panel";
        context.openDecision(NEIGHBOUR_DECISION, (id, correct) => {
          results.neighbour = id;
          neighbourPhase = "feedback";
          context.openFeedback({
            correct,
            explanation: NEIGHBOUR_DECISION.explanation
          }, () => {
            neighbourPhase = "done";
          });
        });
      }
    }
  }

  function updatePark() {
    if (parkShown || context.isPanelOpen()) return;
    const dx = player.x - NEIGHBOUR.x;
    const dz = player.z - NEIGHBOUR.z;
    const past = dx * Math.cos(NEIGHBOUR.yaw) - dz * Math.sin(NEIGHBOUR.yaw) > 4;
    if (neighbourPhase !== "done" && !past) return;
    const dist = Math.hypot(player.x - PARK.x, player.z - PARK.z);
    if (dist < 30 && !extras.blocksMessages()) {
      parkShown = true;
      context.showMessage(pick(PARK_MESSAGE));
    }
  }

  const stopLang = onLangChange(() => {
    if (phase === "shake") {
      context.showMessage(pick(AFTERSHOCK.prompt), { persistent: true });
      context.setHint(pick(AFTERSHOCK.hint));
      return;
    }
    if (!extras.isPrompting()) context.setHint(baseHint());
  });

  return {
    update(dt) {
      const dx = player.x - lastX;
      const dz = player.z - lastZ;
      lastX = player.x;
      lastZ = player.z;
      const step = Math.hypot(dx, dz);
      if (context.isPlayActive() && !context.isPanelOpen()) travel += step;
      if (phase === "idle" && context.isPlayActive()) walked += step;
      updateDebris();
      updateNeighbour(dt);
      updatePark();
      extras.update(dt, {
        x: player.x,
        z: player.z,
        travel,
        debris: debrisBusy,
        shock: phase === "shake",
        neighbour: neighbourBusy(),
        panel: context.isPanelOpen(),
        inYard: inYard(player.x, player.z),
        inJunction: inJunction(player.x, player.z),
        play: context.isPlayActive(),
        aftershockDone: results.aftershock !== null
      });
      if (phase === "idle" && walked >= AFTERSHOCK.distance && !inJunctionOrYard() && !neighbourBusy() && !debrisBusy && !context.isPanelOpen()) {
        phase = "shake";
        timer = 0;
        held = 0;
        context.showMessage(pick(AFTERSHOCK.prompt), { persistent: true });
        context.setHint(pick(AFTERSHOCK.hint));
        playTremor(AFTERSHOCK.duration);
      }
      if (phase === "shake") {
        timer += dt;
        if (crouch) held += dt;
        if (timer >= AFTERSHOCK.duration) {
          finishAftershock();
        } else {
          const amp = reduced ? 0 : 0.05 * (1 - timer / AFTERSHOCK.duration);
          shake = { x: Math.sin(timer * 46) * amp, z: Math.cos(timer * 37) * amp };
        }
      }
    },
    shakeOffset() {
      return shake;
    },
    getWalked() {
      return walked;
    },
    atmosphereBlocked() {
      return phase === "shake" || extras.blocksMessages() || context.isPanelOpen();
    },
    isCrouching() {
      return phase === "shake" && crouch;
    },
    blocksWalking() {
      return phase === "shake";
    },
    blocksAssembly() {
      return neighbourBusy();
    },
    peopleState() {
      return extras.peopleState();
    },
    getResults() {
      return { ...results, ...extras.getResults() };
    },
    dispose() {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("blur", onBlur);
      stopLang();
      extras.dispose();
    }
  };
}
