import type { RegionDefinition } from "./regions";

const TREE_COLLISION_RADIUS = 0.55;
const ROCK_COLLISION_RADIUS = 0.42;
const PLAYER_COLLISION_RADIUS = 0.38;
const WORLD_EDGE_MARGIN = 0.8;

/** True when the player's horizontal collision circle intersects regional scenery or world bounds. */
export function isRegionPositionBlocked(
  x: number,
  z: number,
  region: RegionDefinition,
  playerRadius = PLAYER_COLLISION_RADIUS
): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(playerRadius) || playerRadius < 0) {
    return true;
  }

  const { width, depth } = region.terrain;
  if (
    x < -width / 2 + WORLD_EDGE_MARGIN ||
    x > width / 2 - WORLD_EDGE_MARGIN ||
    z < -depth / 2 + WORLD_EDGE_MARGIN ||
    z > depth / 2 - WORLD_EDGE_MARGIN
  ) {
    return true;
  }

  const intersects = (obstacle: { readonly x: number; readonly z: number }, obstacleRadius: number): boolean => {
    const dx = x - obstacle.x;
    const dz = z - obstacle.z;
    const combinedRadius = playerRadius + obstacleRadius;
    return dx * dx + dz * dz < combinedRadius * combinedRadius;
  };

  if (region.vegetation.treeSpots.some(tree => intersects(tree, TREE_COLLISION_RADIUS))) return true;
  if (region.vegetation.rockOutcrops.some(rock => intersects(rock, ROCK_COLLISION_RADIUS))) return true;
  return false;
}
