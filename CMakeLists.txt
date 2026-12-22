cmake_minimum_required(VERSION 3.20)
project(WildRune LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(wildrune_core STATIC
    engine/src/core.cpp
    engine/src/world.cpp
)
target_include_directories(wildrune_core PUBLIC engine/include)
target_compile_options(wildrune_core PRIVATE -Wall -Wextra -Wpedantic)

if(EMSCRIPTEN)
    add_executable(wildrune_wasm engine/src/wasm_api.cpp)
    target_link_libraries(wildrune_wasm PRIVATE wildrune_core)
    set_target_properties(wildrune_wasm PROPERTIES OUTPUT_NAME "wildrune")

    target_link_options(wildrune_wasm PRIVATE
        "-sMODULARIZE=1"
        "-sEXPORT_ES6=1"
        "-sEXPORT_NAME=createWildRuneModule"
        "-sENVIRONMENT=web,node"
        "-sALLOW_MEMORY_GROWTH=1"
        "-sASSERTIONS=1"
        "-sEXPORTED_FUNCTIONS=_wr_reset,_wr_update,_wr_move,_wr_can_interact,_wr_interact,_wr_activate_glyph,_wr_load_state,_wr_player_x,_wr_player_z,_wr_wood,_wr_stone,_wr_collected_mask,_wr_puzzle_started,_wr_puzzle_step,_wr_puzzle_solved,_wr_runestone_restored,_wr_wisp_state,_wr_wisp_x,_wr_wisp_z"
    )
else()
    include(CTest)
    if(BUILD_TESTING)
        add_executable(wildrune_core_tests tests/core_tests.cpp)
        target_link_libraries(wildrune_core_tests PRIVATE wildrune_core)
        add_test(NAME wildrune_core_tests COMMAND wildrune_core_tests)
        add_executable(wildrune_world_tests tests/world_tests.cpp)
        target_link_libraries(wildrune_world_tests PRIVATE wildrune_core)
        add_test(NAME wildrune_world_tests COMMAND wildrune_world_tests)
    endif()
endif()
