export interface WildRuneModule {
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

  // Versioned multi-region gameplay ABI. The legacy _wr_* Grove interface remains stable.
  _wr2_reset(): void;
  _wr2_move(axisX: number, axisZ: number, deltaSeconds: number): void;
  _wr2_active_region(): number;
  _wr2_completed(): number;
  _wr2_player_x(): number;
  _wr2_player_z(): number;
  _wr2_wood(): number;
  _wr2_stone(): number;
  _wr2_collected_mask(): number;
  _wr2_puzzle_started(): number;
  _wr2_puzzle_solved(): number;
  _wr2_puzzle_step(): number;
  _wr2_discovery_mask(): number;
  _wr2_runestone_restored(): number;
  _wr2_puzzle_type(): number;
  _wr2_target_x(targetId: number): number;
  _wr2_target_z(targetId: number): number;
  _wr2_can_interact(targetId: number): number;
  _wr2_interact(targetId: number): number;
  _wr2_activate_glyph(glyph: number): number;
  _wr2_set_flow_gate(gateId: number, orientation: number): number;
  _wr2_set_reflector_angle(reflectorId: number, degrees: number): number;
  _wr2_transition_to_next(): number;
  _wr2_export_state(output: number, capacity: number): number;
  _wr2_import_state(input: number, count: number): number;
  _malloc(size: number): number;
  _free(pointer: number): void;
  HEAPF32: Float32Array;
}

declare const createWildRuneModule: (options?: {
  locateFile?: (path: string, prefix: string) => string;
}) => Promise<WildRuneModule>;

export default createWildRuneModule;
