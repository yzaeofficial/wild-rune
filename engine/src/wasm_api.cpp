#include "wildrune/core.hpp"

#ifdef __EMSCRIPTEN__
#include <emscripten/emscripten.h>
#define WR_KEEPALIVE EMSCRIPTEN_KEEPALIVE
#else
#define WR_KEEPALIVE
#endif

namespace {
wildrune::GameCore game;
}

extern "C" {

WR_KEEPALIVE void wr_reset() {
    game.reset();
}

WR_KEEPALIVE void wr_update(float delta_seconds) {
    game.update(delta_seconds);
}

WR_KEEPALIVE void wr_move(float axis_x, float axis_z, float delta_seconds) {
    game.move(axis_x, axis_z, delta_seconds);
}

WR_KEEPALIVE int wr_can_interact(int target_id) {
    return game.can_interact(target_id) ? 1 : 0;
}

WR_KEEPALIVE int wr_interact(int target_id) {
    return static_cast<int>(game.interact(target_id));
}

WR_KEEPALIVE int wr_activate_glyph(int glyph) {
    return static_cast<int>(game.activate_glyph(glyph));
}

WR_KEEPALIVE int wr_load_state(
    float player_x,
    float player_z,
    int wood,
    int stone,
    int collected_mask,
    int puzzle_started,
    int puzzle_step,
    int puzzle_solved,
    int runestone_restored
) {
    return game.load_state({
        player_x,
        player_z,
        wood,
        stone,
        collected_mask,
        puzzle_started,
        puzzle_step,
        puzzle_solved,
        runestone_restored
    }) ? 1 : 0;
}

WR_KEEPALIVE float wr_player_x() { return game.player_x(); }
WR_KEEPALIVE float wr_player_z() { return game.player_z(); }
WR_KEEPALIVE int wr_wood() { return game.wood(); }
WR_KEEPALIVE int wr_stone() { return game.stone(); }
WR_KEEPALIVE int wr_collected_mask() { return game.collected_mask(); }
WR_KEEPALIVE int wr_puzzle_started() { return game.puzzle_started() ? 1 : 0; }
WR_KEEPALIVE int wr_puzzle_step() { return game.puzzle_step(); }
WR_KEEPALIVE int wr_puzzle_solved() { return game.puzzle_solved() ? 1 : 0; }
WR_KEEPALIVE int wr_runestone_restored() { return game.runestone_restored() ? 1 : 0; }
WR_KEEPALIVE int wr_wisp_state() { return game.wisp_state(); }
WR_KEEPALIVE float wr_wisp_x() { return game.wisp_x(); }
WR_KEEPALIVE float wr_wisp_z() { return game.wisp_z(); }

} // extern "C"
