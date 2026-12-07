// Şarj değerini ve maliyet sabitlerini tek merkezde tutuyoruz.
const INITIAL_BATTERY = 15;

export const BATTERY_COSTS = Object.freeze({
  FLASHLIGHT_ROOM: 1,
  MAP: 2,
  SMS: 1,
  CALL: 3
});

let battery = INITIAL_BATTERY;
const listeners = new Set();

function notifyListeners() {
  for (const callback of listeners) {
    callback(battery);
  }
}

export function getBattery() {
  return battery;
}

export function spendBattery(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return battery;
  }

  const nextBattery = Math.max(0, battery - amount);
  if (nextBattery !== battery) {
    battery = nextBattery;
    notifyListeners();
  }
  return battery;
}

export function onBatteryChange(callback) {
  if (typeof callback !== "function") {
    return () => {};
  }

  listeners.add(callback);
  callback(battery);

  return () => {
    listeners.delete(callback);
  };
}

export function resetBattery() {
  battery = INITIAL_BATTERY;
  notifyListeners();
}
