import { Scene } from "@babylonjs/core";
import { REGION_BY_ID, type RegionId } from "./regions";
import { createRegionScene, type RegionSceneHandle } from "./regionScene";

/**
 * Owns exactly one rendered region at a time. The previous region is disposed
 * before the next one is constructed, preventing cross-region scene buildup.
 */
export class RegionSceneManager {
  private active: RegionSceneHandle | null = null;

  constructor(private readonly scene: Scene) {}

  get current(): RegionSceneHandle | null {
    return this.active;
  }

  activate(regionId: RegionId): RegionSceneHandle {
    const definition = REGION_BY_ID[regionId];
    if (!definition) throw new Error("Unknown WILDRUNE region: " + regionId);
    if (this.active?.region.id === regionId) return this.active;

    this.active?.dispose();
    this.active = null;

    const next = createRegionScene(this.scene, definition);
    this.active = next;
    return next;
  }

  dispose(): void {
    this.active?.dispose();
    this.active = null;
  }
}
