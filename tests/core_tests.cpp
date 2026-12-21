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

    std::cout << "WILDRUNE core tests passed\n";
    return 0;
}
