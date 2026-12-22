"""Static contract checks for the Blender character inspection pipeline.

This test runs outside Blender in ordinary CI. It guards against regressions
in render framing and source-material overrides before expensive render jobs.
"""
from pathlib import Path

script = Path("scripts/characters/generate_dressed_inspections.py").read_text(encoding="utf-8")

required = {
    "camera bounds use the supplied frame meshes": "for obj in mesh_objects",
    "refresh Blender's dependency graph before measuring bounds": "bpy.context.view_layer.update()",
    "measure evaluated mesh bounds rather than stale source bounds": "evaluated = obj.evaluated_get(depsgraph)",
    "use evaluated world-space bounds": "evaluated.matrix_world @ Vector(corner)",
    "full-body framing uses projected bounds": "projected_width = max(point.x for point in projected)",
    "portrait camera aspect is included in framing": "projected_width / aspect",
    "full-body framing includes a safety margin": "max(projected_height, projected_width / aspect) * 1.12",
    "camera bounds skip non-mesh objects": 'if obj.type != "MESH":',
    "include a front face close-up": '"front_face":',
    "include a side face close-up": '"side_face":',
    "emit per-variant frame diagnostics": '"INSPECTION_FRAME:"',
    "frame from body and clothing, not hair bounds": "frame_meshes = [body, *clothing_objects]",
    "render uses the stable frame mesh set": "character_id, index, frame_meshes, output_dir",
    "replace source material slots": "obj.data.materials.clear()",
    "assign a deterministic material": "obj.data.materials.append(material)",
    "use neutral near-black hair": "rename_object_materials(hair, \"WILDRUNE_HAIR\", (0.018, 0.016, 0.014))",
    "use neutral near-black clothing": "color = (0.012, 0.012, 0.014) if \"SHOES\" not in object_name else (0.78, 0.78, 0.74)",
    "use a Principled material": 'nodes.new("ShaderNodeBsdfPrincipled")',
    "retain separate named hairstyle variants": 'f"WILDRUNE_HAIR_STYLE_{index}"',
    "keep inspection output explicitly non-runtime": '"runtimeReady": False',
    "do not accept before all required animation authoring": '"animation clips: idle, walk, run, jump, fall, land, gather, interact, puzzle_use"',
}

for description, fragment in required.items():
    if fragment not in script:
        raise SystemExit(f"Character pipeline contract failed: {description}")

if "character_id, index, all_meshes, output_dir" in script:
    raise SystemExit("Character pipeline contract failed: hair bounds must not control camera framing.")

if "visible_get()" in script:
    raise SystemExit("Character pipeline contract failed: camera framing must not depend on viewport visibility.")

print("WILDRUNE character inspection pipeline contract passed.")
