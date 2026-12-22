#include "wildrune/core.hpp"

#include <cmath>
#include <cstdlib>
#include <iostream>
#include <string>

namespace {
void expect(bool condition, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << message << '\n';
        std::exit(1);
    }
}

void walk_to(wildrune::GameCore& game, float target_x, float target_z) {
    for (int step = 0; step < 500; ++step) {
        const float dx = target_x - game.player_x();
        const float dz = target_z - game.player_z();
        const float distance = std::sqrt(dx * dx + dz * dz);
        if (distance <= 1.4F) {
            return;
        }
        game.move(dx / distance, dz / distance, 0.1F);
    }
    expect(false, "player reaches target within bounded movement steps");
}
}

int main() {
    wildrune::GameCore game;
    game.reset();

    expect(game.wood() == 0 && game.stone() == 0, "new game starts with an empty inventory");
    expect(game.activate_glyph(1) == wildrune::PuzzleResult::NotStarted, "glyphs cannot be entered before inspecting the console");
    expect(!game.can_interact(1), "distant resource cannot be collected");

    walk_to(game, -4.5F, 5.5F);
    expect(game.can_interact(1), "wood node becomes interactable in range");
    expect(game.interact(1) == wildrune::InteractionResult::Gathered, "wood node gathers once");
    expect(game.wood() == 1, "wood count increments");
    expect(game.interact(1) == wildrune::InteractionResult::AlreadyCollected, "resource cannot be duplicated");

    walk_to(game, -1.5F, 2.5F);
    expect(game.interact(2) == wildrune::InteractionResult::Gathered, "first stone node gathers");
    walk_to(game, 1.5F, 0.5F);
    expect(game.interact(3) == wildrune::InteractionResult::Gathered, "second stone node gathers");
    expect(game.stone() == 2, "stone count reaches the restoration requirement");

    walk_to(game, 8.0F, -3.0F);
    expect(game.interact(5) == wildrune::InteractionResult::NeedsPuzzle, "runestone cannot restore before puzzle completion");

    walk_to(game, 4.5F, -0.5F);
    expect(game.interact(4) == wildrune::InteractionResult::PuzzleOpened, "glyph console opens");
    expect(game.activate_glyph(0) == wildrune::PuzzleResult::WrongGlyph, "incorrect glyph resets sequence");
    expect(game.puzzle_step() == 0, "wrong sequence returns to its first step");
    expect(game.activate_glyph(1) == wildrune::PuzzleResult::Progress, "first glyph advances");
    expect(game.activate_glyph(0) == wildrune::PuzzleResult::Progress, "second glyph advances");
    expect(game.activate_glyph(2) == wildrune::PuzzleResult::Solved, "final glyph solves puzzle");
    expect(game.puzzle_step() == 0, "solved puzzle resets its partial-step counter");

    walk_to(game, 8.0F, -3.0F);
    expect(game.interact(5) == wildrune::InteractionResult::RunestoneRestored, "runestone restores after puzzle and materials");
    expect(game.runestone_restored(), "restoration state persists in core");
    expect(game.wood() == 0 && game.stone() == 0, "restoration consumes required materials");

    const wildrune::SaveData saved = game.save_data();
    wildrune::GameCore loaded;
    expect(loaded.load_state(saved), "valid save data loads");
    expect(loaded.runestone_restored(), "restored state survives save/load");
    expect(loaded.collected_mask() == 0x07, "collected resource flags survive save/load");

    wildrune::SaveData invalid = saved;
    invalid.player_x = std::nanf("");
    expect(!loaded.load_state(invalid), "non-finite save position is rejected");
    expect(loaded.runestone_restored(), "rejected save does not overwrite the previously loaded progress");
    expect(loaded.collected_mask() == 0x07, "rejected save preserves collected resource flags");

    wildrune::GameCore unprepared;
    wildrune::SaveData no_materials;
    no_materials.player_x = 8.0F;
    no_materials.player_z = -3.0F;
    no_materials.puzzle_started = 1;
    no_materials.puzzle_solved = 1;
    expect(unprepared.load_state(no_materials), "valid solved-puzzle save loads");
    expect(unprepared.interact(5) == wildrune::InteractionResult::NeedsMaterials, "runestone requires materials even after the puzzle is solved");

    wildrune::SaveData invalid_step = no_materials;
    invalid_step.puzzle_step = 3;
    expect(!unprepared.load_state(invalid_step), "out-of-range puzzle step is rejected");

    wildrune::SaveData invalid_mask = no_materials;
    invalid_mask.collected_mask = 8;
    expect(!unprepared.load_state(invalid_mask), "unknown collected-resource bits are rejected");

    wildrune::SaveData invalid_flag = no_materials;
    invalid_flag.puzzle_started = 2;
    expect(!unprepared.load_state(invalid_flag), "non-boolean puzzle flags are rejected");

    wildrune::SaveData impossible_progress = no_materials;
    impossible_progress.puzzle_started = 0;
    expect(!unprepared.load_state(impossible_progress), "puzzle progress without a started puzzle is rejected");

    wildrune::SaveData impossible_restoration = no_materials;
    impossible_restoration.runestone_restored = 1;
    impossible_restoration.puzzle_solved = 0;
    expect(!unprepared.load_state(impossible_restoration), "restoration without a solved puzzle is rejected");

    wildrune::SaveData impossible_wood = no_materials;
    impossible_wood.collected_mask = 0x01;
    expect(!unprepared.load_state(impossible_wood), "wood inventory without a matching collected resource is rejected");

    wildrune::SaveData impossible_stone = no_materials;
    impossible_stone.collected_mask = 0x06;
    impossible_stone.stone = 1;
    expect(!unprepared.load_state(impossible_stone), "stone inventory inconsistent with collected resources is rejected");

    wildrune::SaveData impossible_consumption = saved;
    impossible_consumption.runestone_restored = 0;
    expect(!unprepared.load_state(impossible_consumption), "consumed materials without restoration are rejected");

    wildrune::GameCore preserved;
    wildrune::SaveData valid_partial;
    valid_partial.player_x = -4.5F;
    valid_partial.player_z = 5.5F;
    valid_partial.wood = 1;
    valid_partial.collected_mask = 0x01;
    expect(preserved.load_state(valid_partial), "valid partial progress loads before rejection test");
    wildrune::SaveData invalid_partial = valid_partial;
    invalid_partial.stone = 2;
    expect(!preserved.load_state(invalid_partial), "inconsistent partial save is rejected");
    const wildrune::SaveData preserved_after_rejection = preserved.save_data();
    expect(preserved_after_rejection.player_x == valid_partial.player_x &&
           preserved_after_rejection.player_z == valid_partial.player_z &&
           preserved_after_rejection.wood == valid_partial.wood &&
           preserved_after_rejection.stone == valid_partial.stone &&
           preserved_after_rejection.collected_mask == valid_partial.collected_mask,
           "failed load is transactional and preserves all previous state");

    wildrune::GameCore bounds;
    bounds.reset();
    for (int step = 0; step < 100; ++step) {
        bounds.move(1.0F, 0.0F, 0.1F);
    }
    expect(bounds.player_x() <= 10.0F, "player movement stays inside world bounds");

    wildrune::GameCore spirit;
    wildrune::SaveData spirit_save;
    spirit_save.player_x = 0.0F;
    spirit_save.player_z = 3.0F;
    expect(spirit.load_state(spirit_save), "spirit awareness test state loads");
    spirit.update(0.1F);
    expect(spirit.wisp_state() == 1, "spirit becomes aware within its perception radius");

    spirit_save.player_z = 3.8F;
    expect(spirit.load_state(spirit_save), "spirit investigation test state loads");
    const float before_investigate = spirit.wisp_z();
    spirit.update(0.1F);
    expect(spirit.wisp_state() == 2, "spirit investigates at intermediate distance");
    expect(spirit.wisp_z() < before_investigate, "spirit cautiously approaches without contact");

    spirit_save.player_z = 6.0F;
    expect(spirit.load_state(spirit_save), "spirit retreat test state loads");
    const float before_retreat = spirit.wisp_z();
    spirit.update(0.1F);
    expect(spirit.wisp_state() == 3, "spirit retreats when the player gets too close");
    expect(spirit.wisp_z() > before_retreat, "spirit increases distance instead of attacking");

    for (int step = 0; step < 60; ++step) spirit.move(1.0F, -1.0F, 0.1F);
    spirit.update(0.1F);
    expect(spirit.wisp_state() == 4, "spirit enters recovery after the player leaves");
    for (int step = 0; step < 100; ++step) spirit.update(0.1F);
    expect(spirit.wisp_state() == 0, "spirit returns to its idle home position");

    std::cout << "WILDRUNE core tests passed\n";
    return 0;
}
