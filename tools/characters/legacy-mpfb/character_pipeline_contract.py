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
    "frame from body, clothing and all four eye shells": 'frame_meshes = [body, *clothing_objects, *eye_objects["left"], *eye_objects["right"], eyebrows, eyelashes]',
    "render uses the stable frame mesh set": "character_id, index, frame_meshes, output_dir",
    "replace source material slots": "obj.data.materials.clear()",
    "assign a deterministic material": "obj.data.materials.append(material)",
    "use neutral near-black hair": "rename_object_materials(hair, \"WILDRUNE_HAIR\", (0.018, 0.016, 0.014))",
    "use neutral near-black clothing": "color = (0.012, 0.012, 0.014) if \"SHOES\" not in object_name else (0.78, 0.78, 0.74)",
    "use a Principled material": 'nodes.new("ShaderNodeBsdfPrincipled")',
    "retain separate named hairstyle variants": 'f"WILDRUNE_HAIR_STYLE_{index}"',
    "remove objects from every Blender collection": "bpy.data.objects.remove(obj, do_unlink=True)",
    "load authored skin maps instead of flattening the body": 'HumanService.set_character_skin(skin_path, body, skin_type="GAMEENGINE")',
    "load CC0 eye mesh": 'eyes = add_asset(HumanService, asset_root, "high-poly", body, "Eyes")',
    "split eye pair into four source shells": 'len(components) != 4',
    "pair two shells per eye": 'if len(shells) != 2:',
    "name the left sclera separately": 'sclera.name = f"WILDRUNE_EYE_{side.upper()}_SCLERA"',
    "load brows": 'add_asset(HumanService, asset_root, "eyebrow001", body, "Eyebrows")',
    "load lashes": 'add_asset(HumanService, asset_root, "eyelashes01", body, "Eyelashes")',
    "render three-quarter full body": '"threequarter":',
    "render three-quarter face": '"threequarter_face":',
    "generate full-body contact sheet": 'save_contact_sheet(\n            character_id, renders, ("front", "side", "threequarter")',
    "generate face contact sheet": 'character_id, renders, ("front_face", "threequarter_face")',
    "create visible iris overlays": 'f"WILDRUNE_EYE_{side.upper()}_IRIS"',
    "create dark pupil overlays": 'f"WILDRUNE_EYE_{side.upper()}_PUPIL"',
    "create eye catchlights": 'f"WILDRUNE_EYE_{side.upper()}_CATCHLIGHT"',
    "hide occluded source iris shells": "source_iris.hide_render = True",
    "scale iris to fitted eye width": "iris_radius = max(0.0065, min(eye_width * 0.25, 0.008))",
    "offset iris by its depth to avoid z-fighting": "front_y = min(point.y for point in points) - iris_depth * 0.95",
    "scale pupil from iris": "pupil_radius = iris_radius * 0.4",
    "scale catchlight from iris": "highlight_radius = iris_radius * 0.16",
    "assign specular response to eye materials": 'shader.inputs["Specular IOR Level"].default_value = specular',
    "use distinct sclera material": '"WILDRUNE_EYE_{side.upper()}_SCLERA_MATERIAL"',
    "use natural brown iris material": '"WILDRUNE_EYE_IRIS_BROWN"',
    "use a separate dark pupil material": '"WILDRUNE_EYE_PUPIL_DARK"',
    "use a separate catchlight material": '"WILDRUNE_EYE_CATCHLIGHT"',
    "parent overlays to head bone": 'obj.parent_type = "BONE"',
    "bind overlays to head bone": "obj.parent_bone = head_bone_name",
    "generate four hairstyle options": '"elvs_french_braid_variation"',
    "record face stage diagnostics": '"afterFaceParts": face_mesh_diagnostics',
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

if 'rename_object_materials(body, "WILDRUNE_SKIN"' in script:
    raise SystemExit("Character pipeline contract failed: detailed skin material must not be flattened.")

print("WILDRUNE character inspection pipeline contract passed.")
assert 'sclera.name = f"WILDRUNE_EYE_{side.upper()}_SCLERA"' in script
assert 'f"WILDRUNE_EYE_{side.upper()}_PUPIL"' in script
assert 'f"WILDRUNE_EYE_{side.upper()}_CATCHLIGHT"' in script
assert "source_iris.hide_render = True" in script
assert 'obj.parent_type = "BONE"' in script
assert 'frame_meshes = [body, *clothing_objects, *eye_objects["left"], *eye_objects["right"], eyebrows, eyelashes]' in script
