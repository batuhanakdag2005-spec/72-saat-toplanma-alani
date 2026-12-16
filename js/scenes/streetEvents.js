import { AFTERSHOCK, DEBRIS, NEIGHBOUR_DECISION, PARK_MESSAGE } from "../data/streetEventData.js";
import { createStreetExtras, inJunction, inYard } from "./streetEventsExtra.js";
import {
  OBSTACLE_A,
  OBSTACLE_B,
  NEIGHBOUR,
  PARK,
  YARD,
  JUNCTIONS,
  inRect
} from "./streetLayout.js";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function localZ(item, x, z) {
  const dx = x - item.x;
  const dz = z - item.z;
  const c = Math.cos(item.yaw);
  const s = Math.sin(item.yaw);
  return dx * s + dz * c;
}

export function createStreetEvents(camera, context, people) {
  const results = { aftershock: null, obstacle: null, neighbour: null };
  const extras = createStreetExtras(camera, context, people);
  let walked = 0;
  let travel = 0;
  let lastX = camera.position.x;
  let lastZ = camera.position.z;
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
    const x = camera.position.x;
    const z = camera.position.z;
    if (inRect(x, z, YARD.x, YARD.z, YARD.yaw, YARD.hx, YARD.hz)) return true;
    return JUNCTIONS.some((joint) => Math.hypot(x - joint.x, z - joint.z) < joint.r);
  }

  function neighbourBusy() {
    return neighbourPhase === "tremor" || neighbourPhase === "panel" || neighbourPhase === "feedback";
  }

  function finishAftershock() {
    phase = "done";
    shake = { x: 0, z: 0 };
    crouch = false;
    const good = held >= AFTERSHOCK.hold;
    results.aftershock = good ? "crouched" : "standing";
    context.setHint(context.streetHint);
    context.showMessage("");
    context.openFeedback({
      correct: good,
      explanation: AFTERSHOCK.explanation
    }, null);
  }

  function updateDebris() {
    const x = camera.position.x;
    const z = camera.position.z;
    debrisBusy = false;
    if (results.obstacle) return;
    for (const entry of debris) {
      const dist = Math.hypot(x - entry.item.x, z - entry.item.z);
      if (dist < 8 && !entry.near && !extras.blocksMessages()) {
        entry.near = true;
        context.showMessage(DEBRIS.warning);
      }
      if (entry.near && !entry.result) debrisBusy = true;
      if (!entry.result && dist < 4 && localZ(entry.item, x, z) > 0.3 && !extras.blocksMessages()) {
        entry.result = "danger";
        results.obstacle = "danger";
        context.showMessage(DEBRIS.danger);
        debrisBusy = false;
      } else if (!entry.result && entry.near && dist > 11 && !extras.blocksMessages()) {
        entry.result = "safe";
        results.obstacle = "safe";
        context.showMessage(DEBRIS.safe);
        debrisBusy = false;
      }
    }
  }

  function updateNeighbour(dt) {
    const dist = Math.hypot(camera.position.x - NEIGHBOUR.x, camera.position.z - NEIGHBOUR.z);
    if (neighbourPhase === "wait" && dist < 7 && !context.isPanelOpen()) {
      neighbourPhase = "tremor";
      neighbourTimer = 0;
    }
    if (neighbourPhase === "tremor") {
      neighbourTimer += dt;
      const amp = reduced ? 0 : 0.025;
      shake = { x: Math.sin(neighbourTimer * 40) * amp, z: Math.cos(neighbourTimer * 33) * amp };
      if (neighbourTimer >= 1.2) {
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
    const dx = camera.position.x - NEIGHBOUR.x;
    const dz = camera.position.z - NEIGHBOUR.z;
    const past = dx * Math.cos(NEIGHBOUR.yaw) - dz * Math.sin(NEIGHBOUR.yaw) > 4;
    if (neighbourPhase !== "done" && !past) return;
    const dist = Math.hypot(camera.position.x - PARK.x, camera.position.z - PARK.z);
    if (dist < 30 && !extras.blocksMessages()) {
      parkShown = true;
      context.showMessage(PARK_MESSAGE);
    }
  }

  return {
    update(dt) {
      const dx = camera.position.x - lastX;
      const dz = camera.position.z - lastZ;
      lastX = camera.position.x;
      lastZ = camera.position.z;
      const step = Math.hypot(dx, dz);
      if (context.isPlayActive() && !context.isPanelOpen()) travel += step;
      if (phase === "idle" && context.isPlayActive()) walked += step;
      updateDebris();
      updateNeighbour(dt);
      updatePark();
      extras.update(dt, {
        x: camera.position.x,
        z: camera.position.z,
        travel,
        debris: debrisBusy,
        shock: phase === "shake",
        neighbour: neighbourBusy(),
        panel: context.isPanelOpen(),
        inYard: inYard(camera.position.x, camera.position.z),
        inJunction: inJunction(camera.position.x, camera.position.z),
        play: context.isPlayActive(),
        aftershockDone: results.aftershock !== null
      });
      if (phase === "idle" && walked >= AFTERSHOCK.distance && !inJunctionOrYard() && !neighbourBusy() && !debrisBusy && !context.isPanelOpen()) {
        phase = "shake";
        timer = 0;
        held = 0;
        context.showMessage(AFTERSHOCK.prompt, { persistent: true });
        context.setHint(AFTERSHOCK.hint);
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
    isCrouching() {
      return phase === "shake" && crouch;
    },
    blocksWalking() {
      return phase === "shake";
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
      extras.dispose();
    }
  };
}
