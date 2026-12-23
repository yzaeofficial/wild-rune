export interface NormalizedJoystickInput {
  readonly offsetX: number;
  readonly offsetY: number;
  readonly axisX: number;
  readonly axisY: number;
}

/** Clamp the touch knob to its radius and normalize movement axes with a small dead zone. */
export function normalizeJoystickInput(dx: number, dy: number, maxDistance: number, deadZone = 0.12): NormalizedJoystickInput {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(maxDistance) || maxDistance <= 0) {
    return { offsetX: 0, offsetY: 0, axisX: 0, axisY: 0 };
  }
  const distance = Math.hypot(dx, dy);
  const scale = distance > maxDistance ? maxDistance / distance : 1;
  const offsetX = dx * scale;
  const offsetY = dy * scale;
  let axisX = offsetX / maxDistance;
  let axisY = offsetY / maxDistance;
  if (Math.hypot(axisX, axisY) < Math.max(0, Math.min(0.5, deadZone))) {
    axisX = 0;
    axisY = 0;
  }
  return { offsetX, offsetY, axisX, axisY };
}
