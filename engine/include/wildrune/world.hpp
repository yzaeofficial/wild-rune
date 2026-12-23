#pragma once
#include "wildrune/core.hpp"
#include <array>
namespace wildrune {
enum class WorldPuzzleType : int { Sequence=0, FlowRouting=1, LightAlignment=2 };
enum class WorldInteractResult : int { None=0, Gathered=1, PuzzleOpened=2, RunestoneRestored=3, AlreadyRestored=4, OutOfRange=5, NeedsPuzzle=6, NeedsMaterials=7, AlreadyCollected=8, DiscoveryFound=9, AlreadyDiscovered=10, NeedsDiscoveries=11 };
enum class WorldTransitionResult : int { Locked=0, EnteredNextRegion=1, Completed=2 };
struct WorldPoint { float x=0.0F; float z=0.0F; };
struct WorldResourceNode { int target_id=0; bool is_wood=false; WorldPoint position{}; };
struct WorldRegionConfig {
 const char* id="";
 float width=24.0F; float depth=24.0F;
 WorldPoint entry{}; WorldPoint exit{};
 std::array<WorldResourceNode,6> resources{};
 int resource_count=0;
 int puzzle_target_id=0; WorldPuzzleType puzzle_type=WorldPuzzleType::Sequence; WorldPoint puzzle_position{};
 int runestone_target_id=0; WorldPoint runestone_position{};
 int wood_requirement=0; int stone_requirement=0;
 int discovery_target_start=0; int discovery_count=0; int required_discoveries=0;
 std::array<WorldPoint,3> discovery_positions{};
};
struct WorldRegionSaveData {
 float player_x=0.0F; float player_z=0.0F;
 int wood=0; int stone=0; int collected_mask=0;
 int puzzle_started=0; int puzzle_solved=0; int puzzle_step=0;
 int puzzle_aux_mask=0; std::array<int,3> puzzle_values{-1,-1,-1};
 int discovery_mask=0; int runestone_restored=0;
};
struct WorldSaveData { int version=1; int active_region=0; int completed=0; std::array<WorldRegionSaveData,3> regions{}; };
[[nodiscard]] const WorldRegionConfig& world_region_config(int region_id);
class WorldCore {
public:
 WorldCore();
 void reset();
 void move(float axis_x,float axis_z,float delta_seconds);
 [[nodiscard]] bool can_interact(int target_id) const;
 [[nodiscard]] WorldInteractResult interact(int target_id);
 [[nodiscard]] PuzzleResult activate_glyph(int glyph);
 [[nodiscard]] PuzzleResult set_flow_gate(int gate_id,int orientation);
 [[nodiscard]] PuzzleResult set_reflector_angle(int reflector_id,int degrees);
 [[nodiscard]] WorldTransitionResult transition_to_next();
 [[nodiscard]] int active_region() const { return state_.active_region; }
 [[nodiscard]] bool completed() const { return state_.completed!=0; }
 [[nodiscard]] float player_x() const;
 [[nodiscard]] float player_z() const;
 [[nodiscard]] int wood() const;
 [[nodiscard]] int stone() const;
 [[nodiscard]] int collected_mask() const;
 [[nodiscard]] bool puzzle_started() const;
 [[nodiscard]] bool puzzle_solved() const;
 [[nodiscard]] int puzzle_step() const;
 [[nodiscard]] int discovery_mask() const;
 [[nodiscard]] bool runestone_restored() const;
 [[nodiscard]] bool load_state(const WorldSaveData& data);
 [[nodiscard]] WorldSaveData save_data() const;
 [[nodiscard]] WorldPoint target_position(int target_id) const;
private:
 [[nodiscard]] bool near_target(int target_id) const;
 [[nodiscard]] int wood_from_mask(const WorldRegionConfig&,int) const;
 [[nodiscard]] int stone_from_mask(const WorldRegionConfig&,int) const;
 [[nodiscard]] bool valid_state(const WorldSaveData&) const;
 [[nodiscard]] WorldRegionSaveData& current();
 [[nodiscard]] const WorldRegionSaveData& current() const;
 WorldSaveData state_{};
};
}
