export interface KeyboardMovementAxes {
  readonly x: number;
  /** Positive values move backward, matching the virtual joystick's Y axis. */
  readonly y: number;
}

/** Converts WASD/arrow keys into normalized camera-relative movement axes. */
export function keyboardMovementAxes(keys: ReadonlySet<string>): KeyboardMovementAxes {
  let x = Number(keys.has("d") || keys.has("arrowright")) - Number(keys.has("a") || keys.has("arrowleft"));
  let y = Number(keys.has("s") || keys.has("arrowdown")) - Number(keys.has("w") || keys.has("arrowup"));
  const magnitude = Math.hypot(x, y);
  if (magnitude > 1) {
    x /= magnitude;
    y /= magnitude;
  }
  return { x, y };
}
