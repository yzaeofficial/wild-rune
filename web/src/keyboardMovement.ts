export type KeyboardLayout = "wasd" | "arrows";
export type CameraSensitivity = "low" | "standard" | "high";

export interface KeyboardMovementAxes {
  readonly x: number;
  /** Positive values move backward, matching the virtual joystick's Y axis. */
  readonly y: number;
}

/** Converts the selected keyboard preset into normalized camera-relative axes. */
export function keyboardMovementAxes(keys: ReadonlySet<string>, layout: KeyboardLayout = "wasd"): KeyboardMovementAxes {
  const forward = layout === "wasd" ? "w" : "arrowup";
  const backward = layout === "wasd" ? "s" : "arrowdown";
  const left = layout === "wasd" ? "a" : "arrowleft";
  const right = layout === "wasd" ? "d" : "arrowright";
  let x = Number(keys.has(right)) - Number(keys.has(left));
  let y = Number(keys.has(backward)) - Number(keys.has(forward));
  const magnitude = Math.hypot(x, y);
  if (magnitude > 1) {
    x /= magnitude;
    y /= magnitude;
  }
  return { x, y };
}

/** Multipliers are applied consistently to touch drag, pinch and mouse-wheel camera input. */
export function cameraSensitivityMultiplier(value: CameraSensitivity): number {
  return value === "low" ? 0.75 : value === "high" ? 1.35 : 1;
}
