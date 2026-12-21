interface WildRuneModule {
  _wr_reset(): void;
  _wr_update(deltaSeconds: number): void;
  _wr_move(axisX: number, axisZ: number, deltaSeconds: number): void;
  _wr_can_interact(targetId: number): number;
  _wr_interact(targetId: number): number;
  _wr_activate_glyph(glyph: number): number;
  _wr_load_state(
    playerX: number,
    playerZ: number,
    wood: number,
    stone: number,
    collectedMask: number,
    puzzleStarted: number,
    puzzleStep: number,
    puzzleSolved: number,
    runestoneRestored: number
  ): number;
  _wr_player_x(): number;
  _wr_player_z(): number;
  _wr_wood(): number;
  _wr_stone(): number;
  _wr_collected_mask(): number;
  _wr_puzzle_started(): number;
  _wr_puzzle_step(): number;
  _wr_puzzle_solved(): number;
  _wr_runestone_restored(): number;
  _wr_wisp_state(): number;
  _wr_wisp_x(): number;
  _wr_wisp_z(): number;
}

declare module "*.js" {
  const createModule: (options?: {
    locateFile?: (path: string, prefix: string) => string;
  }) => Promise<WildRuneModule>;
  export default createModule;
}
