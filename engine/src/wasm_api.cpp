#include "wildrune/core.hpp"
#include "wildrune/world.hpp"
#include <cmath>
#include <limits>

#ifdef __EMSCRIPTEN__
#include <emscripten/emscripten.h>
#define WR_KEEPALIVE EMSCRIPTEN_KEEPALIVE
#else
#define WR_KEEPALIVE
#endif

namespace {
wildrune::GameCore game;
wildrune::WorldCore world;
constexpr int kWorldSaveWords = 45;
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


WR_KEEPALIVE void wr2_reset() { world.reset(); }
WR_KEEPALIVE void wr2_move(float axis_x, float axis_z, float delta_seconds) { world.move(axis_x, axis_z, delta_seconds); }
WR_KEEPALIVE int wr2_active_region() { return world.active_region(); }
WR_KEEPALIVE int wr2_completed() { return world.completed() ? 1 : 0; }
WR_KEEPALIVE float wr2_player_x() { return world.player_x(); }
WR_KEEPALIVE float wr2_player_z() { return world.player_z(); }
WR_KEEPALIVE int wr2_wood() { return world.wood(); }
WR_KEEPALIVE int wr2_stone() { return world.stone(); }
WR_KEEPALIVE int wr2_collected_mask() { return world.collected_mask(); }
WR_KEEPALIVE int wr2_puzzle_started() { return world.puzzle_started() ? 1 : 0; }
WR_KEEPALIVE int wr2_puzzle_solved() { return world.puzzle_solved() ? 1 : 0; }
WR_KEEPALIVE int wr2_puzzle_step() { return world.puzzle_step(); }
WR_KEEPALIVE int wr2_discovery_mask() { return world.discovery_mask(); }
WR_KEEPALIVE int wr2_runestone_restored() { return world.runestone_restored() ? 1 : 0; }
WR_KEEPALIVE int wr2_puzzle_type() { return static_cast<int>(wildrune::world_region_config(world.active_region()).puzzle_type); }
WR_KEEPALIVE float wr2_target_x(int target_id) { return world.target_position(target_id).x; }
WR_KEEPALIVE float wr2_target_z(int target_id) { return world.target_position(target_id).z; }
WR_KEEPALIVE int wr2_can_interact(int target_id) { return world.can_interact(target_id) ? 1 : 0; }
WR_KEEPALIVE int wr2_interact(int target_id) { return static_cast<int>(world.interact(target_id)); }
WR_KEEPALIVE int wr2_activate_glyph(int glyph) { return static_cast<int>(world.activate_glyph(glyph)); }
WR_KEEPALIVE int wr2_set_flow_gate(int gate_id, int orientation) { return static_cast<int>(world.set_flow_gate(gate_id, orientation)); }
WR_KEEPALIVE int wr2_set_reflector_angle(int reflector_id, int degrees) { return static_cast<int>(world.set_reflector_angle(reflector_id, degrees)); }
WR_KEEPALIVE int wr2_transition_to_next() { return static_cast<int>(world.transition_to_next()); }

// Stable v2 save wire format: 3 header words, then 14 words per region.
// Integer fields are represented as exactly representable 32-bit floats.
WR_KEEPALIVE int wr2_export_state(float* output, int capacity) {
    if (!output || capacity < kWorldSaveWords) return 0;
    const auto state = world.save_data();
    int i = 0;
    output[i++] = static_cast<float>(state.version);
    output[i++] = static_cast<float>(state.active_region);
    output[i++] = static_cast<float>(state.completed);
    for (const auto& region : state.regions) {
        output[i++] = region.player_x;
        output[i++] = region.player_z;
        output[i++] = static_cast<float>(region.wood);
        output[i++] = static_cast<float>(region.stone);
        output[i++] = static_cast<float>(region.collected_mask);
        output[i++] = static_cast<float>(region.puzzle_started);
        output[i++] = static_cast<float>(region.puzzle_solved);
        output[i++] = static_cast<float>(region.puzzle_step);
        output[i++] = static_cast<float>(region.puzzle_aux_mask);
        for (int value : region.puzzle_values) output[i++] = static_cast<float>(value);
        output[i++] = static_cast<float>(region.discovery_mask);
        output[i++] = static_cast<float>(region.runestone_restored);
    }
    return i;
}
WR_KEEPALIVE int wr2_import_state(const float* input, int count) {
    if (!input || count != kWorldSaveWords) return 0;
    auto integer = [&](int index, int& value) {
        const float raw = input[index];
        if (!std::isfinite(raw) || std::trunc(raw) != raw ||
            static_cast<double>(raw) < static_cast<double>(std::numeric_limits<int>::min()) ||
            static_cast<double>(raw) > static_cast<double>(std::numeric_limits<int>::max())) return false;
        value = static_cast<int>(raw);
        return true;
    };
    wildrune::WorldSaveData state{};
    int i = 0;
    if (!integer(i++, state.version) || !integer(i++, state.active_region) ||
        !integer(i++, state.completed)) return 0;
    for (auto& region : state.regions) {
        region.player_x = input[i++];
        region.player_z = input[i++];
        if (!integer(i++, region.wood) || !integer(i++, region.stone) ||
            !integer(i++, region.collected_mask) || !integer(i++, region.puzzle_started) ||
            !integer(i++, region.puzzle_solved) || !integer(i++, region.puzzle_step) ||
            !integer(i++, region.puzzle_aux_mask)) return 0;
        for (int& value : region.puzzle_values) if (!integer(i++, value)) return 0;
        if (!integer(i++, region.discovery_mask) || !integer(i++, region.runestone_restored)) return 0;
    }
    return world.load_state(state) ? 1 : 0;
}

} // extern "C"
