# WILDRUNE Save Schema v1

**Status:** Design baseline, not yet the active browser persistence format.  
**Defined:** 2026-12-23  
**Compatibility rule:** Existing saves must remain readable until a tested, transactional migration is available.

## Version boundaries

The current `web/src/worldSave.ts` format is a low-level WorldCore envelope with `schema: 2` and 45 numeric state words under `wildrune.world.save.v2`. That number describes the current WorldCore save representation, not the full game-save schema.

The full game save defined here is **application schema version 1**. It wraps the existing WorldCore v2 snapshot and adds typed data for character appearance and later gameplay systems. Do not rename or overwrite the existing key until migration tests prove that old primary and backup saves survive.


## Current transitional inventory persistence (2026-12-24)

The current WorldCore v2 envelope remains the active low-level persistence format. It now optionally carries an `inventory` object (version 1, 24 slots) and an `inventoryChecksum` alongside the existing 45-word snapshot checksum. Older envelopes without these fields remain valid; malformed inventory invalidates that candidate and allows the last-known-good backup path to run. This extension is tested in CI #467. It is **not** the canonical application schema v1 described below, and it does not replace the planned full save envelope or character/progression data.

## Canonical envelope

```json
{
  "format": "wildrune-save",
  "schemaVersion": 1,
  "revision": 1,
  "savedAt": "2026-12-23T00:00:00.000Z",
  "checksum": "sha256:<hex>",
  "payload": {
    "worldCore": {
      "abiVersion": 2,
      "stateWords": [0]
    },
    "player": {
      "regionId": "veiled-grove",
      "position": { "x": -8, "z": 6 }
    },
    "character": {
      "archetype": "male",
      "appearance": {
        "skinToneId": "registered-option-id",
        "hairStyleId": "registered-option-id",
        "hairColorId": "registered-option-id",
        "topId": "registered-option-id",
        "pantsId": "registered-option-id",
        "shoesId": "registered-option-id"
      }
    },
    "inventory": {
      "slots": []
    },
    "quests": {
      "activeQuestIds": [],
      "completedQuestIds": [],
      "objectiveProgress": {}
    },
    "runestones": {
      "restoredRegionIds": []
    },
    "zones": {
      "unlockedRegionIds": ["veiled-grove"]
    },
    "progression": {
      "experience": 0,
      "level": 1,
      "currency": 0
    },
    "cosmetics": {
      "unlockedIds": [],
      "equippedIds": { "top": "starter-top", "pants": "starter-pants", "shoes": "starter-shoes" }
    }
  }
}
```

The single-element `stateWords` above is illustrative only. A valid runtime v1 save must contain exactly the WorldCore ABI v2 word count (45) until a separately versioned core ABI migration is introduced.

## Field rules

- `format` is exactly `wildrune-save`; `schemaVersion` is a positive integer.
- `revision` is a monotonically increasing non-negative integer; `savedAt` is an ISO-8601 UTC timestamp.
- `checksum` is SHA-256 over the canonical serialized `payload`, excluding the envelope checksum field. A mismatch rejects the candidate save.
- `worldCore.abiVersion` is independent of `schemaVersion`; schema v1 initially stores ABI v2's 45 finite numeric words.
- `player.regionId` must be one of `veiled-grove`, `forgotten-hollow`, or `ancient-reach`; position must be finite and within that region's declared world bounds.
- `character.archetype` is `male` or `female`. Appearance IDs must resolve to installed, licensed options. Missing appearance fields use the documented starter defaults; unknown IDs fall back safely without deleting the save.
- Inventory slots contain a known `itemId` and a positive integer quantity within the item's stack limit. Slot count cannot exceed the capacity configured and accepted by inventory item 6.6; the schema does not hard-code a capacity.
- Quest and runestone identifiers must resolve to registered definitions. Objective progress is finite, non-negative and bounded by the objective definition.
- `zones.unlockedRegionIds` contains unique valid region IDs and must include the Veiled Grove.
- `progression.experience` and `currency` are non-negative integers. Level is 1–10 and is derived/validated against the experience thresholds. Currency is gameplay-earned through gathering, quests and creature rewards; it only funds cosmetic unlocks.
- `cosmetics` is an additive, backward-compatible schema-v1 field. When absent in an older save, runtime defaults to starter clothing without discarding the save. `unlockedIds` must contain unique catalog IDs; each equipped slot must be its starter ID or an unlocked item for that slot. New saves always write this field.
- `gathering.herbRespawnAt` stores unique `[targetId, deadlineEpochMs]` pairs for registered herb nodes. Expired deadlines are treated as ready; unknown node IDs and non-finite timestamps are rejected.
- Health is intentionally omitted unless the existing game code has a health state when this schema is implemented. No hunger or thirst fields are defined.
- Local settings (graphics, audio, controls, text size and accessibility preferences) remain separate from the gameplay save unless a later owner-approved design requires otherwise.

## Storage and recovery contract

- New application keys: `wildrune.save.v1` and `wildrune.save.v1.backup`.
- The application schema v1 envelope is implemented in `web/src/applicationSave.ts` with canonical key ordering, synchronous SHA-256, revision increments, primary/backup recovery, unknown-future-version protection and read-back verification. The browser runtime writes this envelope; cosmetics are an optional additive field for old schema-v1 compatibility.
- Keep `wildrune.world.save.v2`, its backup and any legacy Grove record intact until a successful migration has been written, read back, checksum-validated and tested.
- Save by serializing and validating the complete next envelope before touching storage. Preserve the last verified primary as backup, write the new primary, read it back and verify checksum/schema. If any step fails, the previous valid backup remains recoverable.
- Load primary first, then backup. If both are invalid, show a recoverable save error and do not silently reset or overwrite player data.
- Reject unknown future schema versions without modifying any key.
- Migrations are pure transformations: validate source, construct the full target object, validate target, write/read-back target, and only then consider the migration successful. Never delete source keys as part of migration.
- Corrupt, truncated, inconsistent, interrupted and unknown-version cases require automated tests. Inject storage write failure to prove the previous complete save still loads.

## Migration plan

| Source | Target | Required handling |
|---|---|---|
| Legacy Grove record `version: 1` | App schema v1 + WorldCore ABI v2 | Use the existing validated `migrateLegacyGroveSave` mapping; preserve the source record. |
| Current envelope `schema: 2`, 45 words | App schema v1 + WorldCore ABI v2 | Validate checksum and word count, wrap without changing core words, supply safe starter defaults for fields not yet implemented, preserve both old keys. |
| App schema v1 | Future app schema v2+ | Add one explicit migration per version; never infer missing data or drop fields silently. |

Each later system must add its fields through a new, tested migration. Do not change the meaning or ordering of the 45 WorldCore words in an application-schema migration.

## Implementation gate

Before character appearance persistence (checklist 2.14), implement and test the application envelope, current-save wrapping migration, legacy Grove migration, backup recovery, unknown-future-version rejection and interrupted-write behavior. Character appearance fields must be included in schema v1 from the first implementation; later systems add fields by versioned migrations.
