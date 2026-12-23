#pragma once

#include <cstdint>

namespace wildrune {

enum class InteractionResult : int {
    None = 0,
    Gathered = 1,
    PuzzleOpened = 2,
    RunestoneRestored = 3,
    AlreadyRestored = 4,
    OutOfRange = 5,
    NeedsPuzzle = 6,
    NeedsMaterials = 7,
    AlreadyCollected = 8
};

enum class PuzzleResult : int {
    NotStarted = 0,
    Progress = 1,
    Solved = 2,
    WrongGlyph = 3
};

struct SaveData {
    float player_x = -8.0F;
    float player_z = 6.0F;
    int wood = 0;
    int stone = 0;
    int collected_mask = 0;
    int puzzle_started = 0;
    int puzzle_step = 0;
    int puzzle_solved = 0;
    int runestone_restored = 0;
};

class GameCore {
public:
    void reset();
    void move(float axis_x, float axis_z, float delta_seconds);
    void update(float delta_seconds);

    [[nodiscard]] bool can_interact(int target_id) const;
    [[nodiscard]] InteractionResult interact(int target_id);
    [[nodiscard]] PuzzleResult activate_glyph(int glyph);
    [[nodiscard]] bool load_state(const SaveData& data);

    [[nodiscard]] float player_x() const { return player_x_; }
    [[nodiscard]] float player_z() const { return player_z_; }
    [[nodiscard]] int wood() const { return wood_; }
    [[nodiscard]] int stone() const { return stone_; }
    [[nodiscard]] int collected_mask() const { return collected_mask_; }
    [[nodiscard]] bool puzzle_started() const { return puzzle_started_; }
    [[nodiscard]] int puzzle_step() const { return puzzle_step_; }
    [[nodiscard]] bool puzzle_solved() const { return puzzle_solved_; }
    [[nodiscard]] bool runestone_restored() const { return runestone_restored_; }
    [[nodiscard]] int wisp_state() const { return wisp_state_; }
    [[nodiscard]] float wisp_x() const { return wisp_x_; }
    [[nodiscard]] float wisp_z() const { return wisp_z_; }
    [[nodiscard]] SaveData save_data() const;

private:
    [[nodiscard]] bool near_target(int target_id) const;
    void update_wisp(float delta_seconds);

    float player_x_ = -8.0F;
    float player_z_ = 6.0F;
    int wood_ = 0;
    int stone_ = 0;
    int collected_mask_ = 0;
    bool puzzle_started_ = false;
    int puzzle_step_ = 0;
    bool puzzle_solved_ = false;
    bool runestone_restored_ = false;

    // 0 = idle, 1 = aware, 2 = investigate, 3 = retreat, 4 = recover.
    int wisp_state_ = 0;
    float wisp_x_ = 0.0F;
    float wisp_z_ = 7.0F;
};

} // namespace wildrune
