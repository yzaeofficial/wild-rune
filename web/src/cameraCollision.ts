import { Ray, Scene, TransformNode, Vector3 } from "@babylonjs/core";

/**
 * Resolve a third-person camera point against visible world meshes.
 * The player rig is excluded so the camera cannot collide with its own avatar.
 */
export function resolveCameraPosition(
  scene: Scene,
  target: Vector3,
  desired: Vector3,
  playerRoot: TransformNode,
  minimumDistance = 0.18,
  surfacePadding = 0.35
): Vector3 {
  const offset = desired.subtract(target);
  const distance = offset.length();
  if (distance <= minimumDistance || distance <= 0.0001) return desired;

  const direction = offset.scale(1 / distance);
  const ray = new Ray(target, direction, distance);
  const hit = scene.pickWithRay(
    ray,
    mesh =>
      mesh.isPickable &&
      mesh.isVisible &&
      mesh.isEnabled() &&
      mesh !== playerRoot &&
      !mesh.isDescendantOf(playerRoot),
    false
  );

  if (!hit?.hit || !Number.isFinite(hit.distance) || hit.distance >= distance) {
    return desired;
  }

  const safeDistance = Math.max(minimumDistance, hit.distance - Math.max(0, surfacePadding));
  return target.add(direction.scale(safeDistance));
}
