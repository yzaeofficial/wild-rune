#include "wildrune/core.hpp"

#include <algorithm>
#include <array>
#include <cmath>

namespace wildrune {
namespace {
constexpr float kMoveSpeed = 3.6F;
constexpr float kInteractionRadius = 1.7F;
constexpr float kWorldLimit = 10.0F;

struct Point {
    float x;
    float z;
};

Point target_position(int target_id) {
    switch (target_id) {
        case 1: return {-4.5F, 5.5F}; // wood
        case 2: return {-1.5F, 2.5F}; // stone
        case 3: return {1.5F, 0.5F};  // stone
        case 4: return {4.5F, -0.5F}; // glyph console
        case 5: return {8.0F, -3.0F};  // runestone
        default: return {1000.0F, 1000.0F};
    }
}

float safe_delta(float delta_seconds) {
    if (!std::isfinite(delta_seconds)) {
        return 0.0F;
    }
    return std::clamp(delta_seconds, 0.0F, 0.1F);
}
} // namespace

void GameCore::reset() {
    player_x_ = -8.0F;
    player_z_ = 6.0F;
    wood_ = 0;
    stone_ = 0;
    collected_mask_ = 0;
    puzzle_started_ = false;
    puzzle_step_ = 0;
    puzzle_solved_ = false;
    runestone_restored_ = false;
    wisp_state_ = 0;
    wisp_x_ = 0.0F;
    wisp_z_ = 7.0F;
}

void GameCore::move(float axis_x, float axis_z, float delta_seconds) {
    if (!std::isfinite(axis_x) || !std::isfinite(axis_z)) {
        return;
    }

    const float magnitude = std::sqrt(axis_x * axis_x + axis_z * axis_z);
    if (magnitude < 0.001F) {
        return;
    }

    const float delta = safe_delta(delta_seconds);
    const float distance = kMoveSpeed * delta;
    player_x_ = std::clamp(player_x_ + (axis_x / magnitude) * distance, -kWorldLimit, kWorldLimit);
    player_z_ = std::clamp(player_z_ + (axis_z / magnitude) * distance, -kWorldLimit, kWorldLimit);
}

void GameCore::update(float delta_seconds) {
    update_wisp(safe_delta(delta_seconds));
}

bool GameCore::near_target(int target_id) const {
    if (target_id < 1 || target_id > 5) {
        return false;
    }

    const Point target = target_position(target_id);
    const float dx = player_x_ - target.x;
    const float dz = player_z_ - target.z;
    return (dx * dx + dz * dz) <= (kInteractionRadius * kInteractionRadius);
}

bool GameCore::can_interact(int target_id) const {
    if (!near_target(target_id)) {
        return false;
    }

    if (target_id >= 1 && target_id <= 3) {
        const int bit = 1 << (target_id - 1);
        return (collected_mask_ & bit) == 0;
    }
    if (target_id == 4) {
        return !puzzle_solved_ && !runestone_restored_;
    }
    return target_id == 5 && !runestone_restored_;
}

InteractionResult GameCore::interact(int target_id) {
    if (!near_target(target_id)) {
        return InteractionResult::OutOfRange;
    }

    if (target_id >= 1 && target_id <= 3) {
        const int bit = 1 << (target_id - 1);
        if ((collected_mask_ & bit) != 0) {
            return InteractionResult::AlreadyCollected;
        }

        collected_mask_ |= bit;
        if (target_id == 1) {
            ++wood_;
        } else {
            ++stone_;
        }
        return InteractionResult::Gathered;
    }

    if (target_id == 4) {
        if (puzzle_solved_) {
            return InteractionResult::None;
        }
        puzzle_started_ = true;
        return InteractionResult::PuzzleOpened;
    }

    if (target_id == 5) {
        if (runestone_restored_) {
            return InteractionResult::AlreadyRestored;
        }
        if (!puzzle_solved_) {
            return InteractionResult::NeedsPuzzle;
        }
        if (wood_ < 1 || stone_ < 2) {
            return InteractionResult::NeedsMaterials;
        }

        --wood_;
        stone_ -= 2;
        runestone_restored_ = true;
        return InteractionResult::RunestoneRestored;
    }

    return InteractionResult::None;
}

PuzzleResult GameCore::activate_glyph(int glyph) {
    if (!puzzle_started_) {
        return PuzzleResult::NotStarted;
    }
    if (puzzle_solved_) {
        return PuzzleResult::Solved;
    }

    constexpr std::array<int, 3> sequence{1, 0, 2};
    if (glyph < 0 || glyph > 2 || glyph != sequence[static_cast<std::size_t>(puzzle_step_)]) {
        puzzle_step_ = 0;
        return PuzzleResult::WrongGlyph;
    }

    ++puzzle_step_;
    if (puzzle_step_ == static_cast<int>(sequence.size())) {
        puzzle_solved_ = true;
        puzzle_step_ = 0;
        return PuzzleResult::Solved;
    }
    return PuzzleResult::Progress;
}

void GameCore::update_wisp(float delta_seconds) {
    constexpr float home_x = 0.0F;
    constexpr float home_z = 7.0F;
    constexpr float awareness_radius = 5.0F;
    constexpr float retreat_radius = 2.6F;
    constexpr float investigate_stop_radius = 3.0F;
    constexpr float recover_radius = 0.18F;

    const float dx = player_x_ - wisp_x_;
    const float dz = player_z_ - wisp_z_;
    const float distance = std::sqrt(dx * dx + dz * dz);
    const float home_dx = home_x - wisp_x_;
    const float home_dz = home_z - wisp_z_;
    const float home_distance = std::sqrt(home_dx * home_dx + home_dz * home_dz);

    if (distance < retreat_radius) {
        // The spirit creates space instead of attacking or blocking the player.
        wisp_state_ = 3;
        if (distance > 0.001F) {
            const float retreat = 2.2F * delta_seconds;
            wisp_x_ -= (dx / distance) * retreat;
            wisp_z_ -= (dz / distance) * retreat;
        }
    } else if (distance < investigate_stop_radius + 0.5F) {
        // It approaches cautiously, but never closes inside its personal space.
        wisp_state_ = 2;
        if (distance > investigate_stop_radius && distance > 0.001F) {
            const float approach = std::min(1.0F * delta_seconds, distance - investigate_stop_radius);
            wisp_x_ += (dx / distance) * approach;
            wisp_z_ += (dz / distance) * approach;
        }
    } else if (distance < awareness_radius) {
        wisp_state_ = 1;
    } else if (home_distance > recover_radius) {
        // Once the player leaves, return to the ambient home position.
        wisp_state_ = 4;
        const float recover = std::min(1.4F * delta_seconds, home_distance);
        wisp_x_ += (home_dx / home_distance) * recover;
        wisp_z_ += (home_dz / home_distance) * recover;
    } else {
        wisp_state_ = 0;
        wisp_x_ = home_x;
        wisp_z_ = home_z;
    }

    wisp_x_ = std::clamp(wisp_x_, -9.0F, 9.0F);
    wisp_z_ = std::clamp(wisp_z_, -9.0F, 9.0F);
}

bool GameCore::load_state(const SaveData& data) {
    if (!std::isfinite(data.player_x) || !std::isfinite(data.player_z)) {
        return false;
    }
    if (data.wood < 0 || data.wood > 99 || data.stone < 0 || data.stone > 99) {
        return false;
    }
    if (data.collected_mask < 0 || data.collected_mask > 0x07) {
        return false;
    }
    if (data.puzzle_started < 0 || data.puzzle_started > 1 ||
        data.puzzle_solved < 0 || data.puzzle_solved > 1 ||
        data.runestone_restored < 0 || data.runestone_restored > 1) {
        return false;
    }
    if (data.puzzle_step < 0 || data.puzzle_step > 2) {
        return false;
    }
    if (data.puzzle_step != 0 && data.puzzle_started == 0) {
        return false;
    }
    if (data.puzzle_solved != 0 && data.puzzle_started == 0) {
        return false;
    }
    if (data.runestone_restored != 0 && data.puzzle_solved == 0) {
        return false;
    }

    // Resource flags and inventory counts must describe the same game state.
    // Restoration is the only valid state in which collected resources have
    // already been consumed.
    const int expected_wood = (data.collected_mask & 0x01) != 0 ? 1 : 0;
    const int expected_stone = ((data.collected_mask & 0x02) != 0 ? 1 : 0) +
                               ((data.collected_mask & 0x04) != 0 ? 1 : 0);
    if (data.runestone_restored != 0) {
        if (data.wood != 0 || data.stone != 0) {
            return false;
        }
    } else if (data.wood != expected_wood || data.stone != expected_stone) {
        return false;
    }

    player_x_ = std::clamp(data.player_x, -kWorldLimit, kWorldLimit);
    player_z_ = std::clamp(data.player_z, -kWorldLimit, kWorldLimit);
    wood_ = data.wood;
    stone_ = data.stone;
    collected_mask_ = data.collected_mask & 0x07;
    puzzle_started_ = data.puzzle_started != 0;
    puzzle_step_ = data.puzzle_step;
    puzzle_solved_ = data.puzzle_solved != 0;
    runestone_restored_ = data.runestone_restored != 0;

    if (puzzle_solved_) {
        puzzle_started_ = true;
        puzzle_step_ = 0;
    }
    if (runestone_restored_) {
        puzzle_started_ = true;
        puzzle_solved_ = true;
        puzzle_step_ = 0;
    }

    wisp_state_ = 0;
    wisp_x_ = 0.0F;
    wisp_z_ = 7.0F;
    return true;
}

SaveData GameCore::save_data() const {
    return {
        player_x_,
        player_z_,
        wood_,
        stone_,
        collected_mask_,
        puzzle_started_ ? 1 : 0,
        puzzle_step_,
        puzzle_solved_ ? 1 : 0,
        runestone_restored_ ? 1 : 0
    };
}

} // namespace wildrune
