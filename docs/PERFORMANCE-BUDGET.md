# WILDRUNE v1 Performance Budgets

These are initial engineering ceilings for the Android-first v1 target. They are not measured results and must not be represented as proof that the Infinix SMART 20 meets performance targets. Measure real exported assets and scenes; optimize when over budget rather than raising limits without owner approval.

## Per-region ceilings

| Metric | Initial ceiling | Enforcement status |
|---|---:|---|
| Rendered triangles (visible region, static + animated) | 60,000 | Procedural region mesh indices are counted and checked in headless CI; final character GLB contribution remains unmeasured |
| Draw calls per frame | 100 | Headless CI enforces a conservative region mesh-count ceiling; actual renderer draw calls remain unmeasured |
| Largest texture dimension | 1024 px | Declared in manifest; asset measurement not enforced |
| Estimated resident GPU texture memory | 32 MiB | Declared in manifest; runtime measurement not enforced |
| Shadow-casting directional lights | 1 | Existing Grove uses one |
| Simultaneously loaded regions | 1 | Implemented by RegionSceneManager; unload-before-load lifecycle tested in build #430 |

## Character and package ceilings

| Metric | Initial ceiling | Enforcement status |
|---|---:|---|
| Optimized character GLB | 8 MiB each | Declared in manifest; GLB measurement not enforced |
| Total first-playable browser payload (HTML/CSS/JS/WASM/assets) | 50 MiB | Declared in manifest; build measurement not enforced |
| Individual image/texture asset | 4 MiB | Not yet enforced |

## Device acceptance targets (owner measured)

- Infinix SMART 20, Helio G81, 4 GB RAM, Android 16, 720×1576.
- p95 frame time ≤33 ms.
- No crash during a 30-minute play session.
- No monotonic memory growth across repeated region transitions.
- Report startup download size and time-to-playable.
- Record exact browser/version, thermal behavior and orientation.

## Measurement rules

1. CI must inspect final GLBs and region manifests/build output and fail when geometry, textures or bundle files exceed these ceilings.
2. Runtime frame-time and memory acceptance require owner device evidence; headless CI cannot substitute.
3. Unreported devices/browsers remain untested.
4. Load one region at a time; dispose previous region resources before loading the next.
5. Headless Chromium runs ten alternating Hollow/Reach activations after warm-up. It records `performance.memory.usedJSHeapSize` after each activation and requires the tenth sample and restored-region sample to remain at or below 120% of the first measured sample. The threshold is fixed before the first run; failures require fixing leaks, not raising the ceiling.

## Current evidence

- Current character artifacts are diagnostic .blend scenes and PNG inspections, not optimized runtime GLBs.
- `tests/region_manifest_contract.mjs` validates the budget schema and declared ceilings. `tests/region_scene_manager.mjs` measures procedural region mesh indices and mesh counts in a Babylon NullEngine, checks those against each region's ceilings, and verifies the previous region is disposed before the next activates; build #430 passed. This does not measure actual GPU frame cost or final character GLBs.
- Multi-region runtime wiring, scene transitions and three-region WorldCore progression pass headless integration contracts in build #430. A real browser/Android playthrough is still unverified.
- No physical-device p95, 30-minute stability or transition-memory measurements have been supplied; these remain untested.