# WILDRUNE Decisions

**Updated:** 2026-12-21  
**Decision source:** User-confirmed project brief in the WILDRUNE planning conversation, 2026-12-21.  
**Status rule:** Confirmed decisions remain fixed unless a documented spike proves a decision unworkable on the phone. Any proposed change requires user approval.

| ID | Area | Confirmed decision | Date | Source |
|---|---|---|---|---|
| D-001 | World scale | Small world with 2–3 interconnected zones | 2026-12-21 | User-confirmed brief |
| D-002 | Visual style | Stylized characters with detailed environments | 2026-12-21 | User-confirmed brief |
| D-003 | Session design | Short play sessions; easy pause and resume | 2026-12-21 | User-confirmed brief |
| D-004 | Camera | Third-person | 2026-12-21 | User-confirmed brief |
| D-005 | Genre | Fantasy survival and exploration | 2026-12-21 | User-confirmed brief |
| D-006 | Challenges | Light creature encounters and environmental puzzles | 2026-12-21 | User-confirmed brief |
| D-007 | Core loop | Explore, gather, solve puzzles, restore ancient runestones, unlock new areas | 2026-12-21 | User-confirmed brief |
| D-008 | Core language | C++20 owns the core gameplay rules and simulation | 2026-12-21 | User-confirmed brief |
| D-009 | Web layer | TypeScript and JavaScript | 2026-12-21 | User-confirmed brief |
| D-010 | Runtime target | Android mobile browsers | 2026-12-21 | User-confirmed brief |
| D-011 | Hosting target | Vercel | 2026-12-21 | User-confirmed brief |
| D-012 | Development environment | Android phone only; use phone tools and cloud CI for build/test/export | 2026-12-21 | User-confirmed brief |
| D-013 | Delivery control | No production deploys without explicit approval; use feature branches and draft PRs | 2026-12-21 | User-confirmed brief |
| D-014 | Candidate exclusions | Do not recommend Godot; ignore Godot/GDevelop-centered candidate lists in the process repository | 2026-12-21 | User-confirmed brief |
| D-015 | Cost control | Avoid unnecessary paid services/dependencies; disclose costs before incurring them | 2026-12-21 | User-confirmed brief |
| D-016 | Gate control | Stop at each gate and wait for user decision | 2026-12-21 | User-confirmed brief |
| D-017 | Testing evidence | CI-rendered WebGL performance is not phone performance evidence; phone claims require screenshot or log | 2026-12-21 | User-confirmed brief |
| D-018 | Debugging | Follow the evidence-driven 10-step debugging loop from AI-Game-Dev-Skill; after two failed fixes, stop and re-plan | 2026-12-21 | User-confirmed brief |


| D-019 | Camera behavior | Smooth follow camera with user-controlled orbit | 2026-12-22 | User-confirmed Gate 2 |
| D-020 | Movement input | Left virtual joystick; movement relative to camera heading | 2026-12-22 | User-confirmed Gate 2 |
| D-021 | Additional controls | Jump, sprint, and contextual interaction | 2026-12-22 | User-confirmed Gate 2 |
| D-022 | Graphics priority | Balanced visual quality and performance | 2026-12-22 | User-confirmed Gate 2 |
| D-023 | Renderer prototype | Babylon.js 9.40.0 may be used for a Gate 3 feasibility prototype; final renderer selection remains open pending phone measurements | 2026-12-22 | Gate 3 implementation decision |

## Decisions not yet made

The following remain open and must not be silently treated as confirmed:

- Final rendering engine and explicit rendering owner (Babylon.js is currently a prototype candidate only).
- Physics engine or native/custom collision approach.
- Survival-system depth, creature encounter behavior, building depth, and progression mix.
- Save persistence details and export/import UX.
- Final touch sensitivity and camera tuning values.
- Whether to ship an installable PWA.
- Build/test service selection and any budget limits.
- Asset tools, paid asset purchases, and final art references.
- Whether the game may be sold.

## Change procedure

A proposed change must include: current decision, evidence of conflict, viable alternatives, recommendation, main risk, and the test result that would justify changing it. The user must approve the change before implementation.
