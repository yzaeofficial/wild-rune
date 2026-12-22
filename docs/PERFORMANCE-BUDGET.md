# WILDRUNE v1 Performance Budgets

These are initial engineering ceilings for the Android-first v1 target. They are not measured results and must not be represented as proof that the Infinix SMART 20 meets performance targets. Measure real exported assets and scenes; optimize when over budget rather than raising limits without owner approval.

## Per-region ceilings

| Metric | Initial ceiling | Enforcement status |
|---|---:|---|
| Rendered triangles (visible region, static + animated) | 60,000 | Not yet enforced |
| Draw calls per frame | 100 | Not yet enforced |
| Largest texture dimension | 1024 px | Not yet enforced |
| Estimated resident GPU texture memory | 32 MiB | Not yet enforced |
| Shadow-casting directional lights | 1 | Existing Grove uses one |
| Simultaneously loaded regions | 1 | Architecture requirement; multi-region implementation pending |

## Character and package ceilings

| Metric | Initial ceiling | Enforcement status |
|---|---:|---|
| Optimized character GLB | 8 MiB each | Not yet enforced |
| Total first-playable browser payload (HTML/CSS/JS/WASM/assets) | 50 MiB | Not yet enforced |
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

## Current evidence

- Current character artifacts are diagnostic .blend scenes and PNG inspections, not optimized runtime GLBs.
- No multi-region runtime or CI budget enforcement exists yet.
- No physical-device p95, 30-minute stability or transition-memory measurements have been supplied; these remain untested.