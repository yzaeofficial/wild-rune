"""Generate diagnostic MPFB2 base-character prototypes.

These exports are deliberately NOT runtime-ready WILDRUNE characters:
they have no authored hair/clothing or animation clips. They are a pipeline
smoke test and a starting point for reference-matched sculpting and dressing.
"""
import argparse
import importlib
import json
import os
import sys

import bpy
import addon_utils

addon_utils.enable("bl_ext.user_default.mpfb", default_set=True, persistent=False)


def dynamic_import(absolute_package_str, key):
    for module_name in list(sys.modules):
        if module_name.endswith(absolute_package_str):
            module = importlib.import_module(module_name)
            if not hasattr(module, key):
                raise AttributeError(f"{module_name} does not expose {key}")
            return getattr(module, key)
    raise RuntimeError(f"MPFB module not loaded: {absolute_package_str}")


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for datablocks in (bpy.data.meshes, bpy.data.armatures, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for datablock in list(datablocks):
            if datablock.users == 0:
                datablocks.remove(datablock)


def generate_character(character_id, gender_value, output_dir):
    HumanService = dynamic_import("mpfb.services.humanservice", "HumanService")
    TargetService = dynamic_import("mpfb.services.targetservice", "TargetService")
    HumanObjectProperties = dynamic_import("mpfb.entities.objectproperties", "HumanObjectProperties")

    clear_scene()
    body = HumanService.create_human()
    body.name = f"WILDRUNE_{character_id}_BaseMesh"

    HumanObjectProperties.set_value("gender", gender_value, entity_reference=body)
    HumanObjectProperties.set_value("age", 0.22, entity_reference=body)
    HumanObjectProperties.set_value("muscle", 0.58, entity_reference=body)
    HumanObjectProperties.set_value("weight", 0.42, entity_reference=body)
    HumanObjectProperties.set_value("height", 0.58, entity_reference=body)
    TargetService.reapply_macro_details(body)

    rig = HumanService.add_builtin_rig(body, "game_engine")
    rig.name = f"WILDRUNE_{character_id}_Rig"

    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.context.scene.objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = rig

    blend_path = os.path.join(output_dir, f"{character_id}_base.blend")
    glb_path = os.path.join(output_dir, f"{character_id}_base.glb")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        use_selection=True,
        export_skins=True,
        export_animations=False,
    )

    mesh_objects = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    armatures = [obj for obj in bpy.context.scene.objects if obj.type == "ARMATURE"]
    return {
        "id": character_id,
        "blend": os.path.basename(blend_path),
        "glb": os.path.basename(glb_path),
        "meshObjects": len(mesh_objects),
        "vertices": sum(len(obj.data.vertices) for obj in mesh_objects),
        "armatures": len(armatures),
        "bones": sum(len(obj.data.bones) for obj in armatures),
        "animations": [],
        "status": "diagnostic-base-only-not-runtime-ready",
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output-dir", required=True)
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    args = parser.parse_args(argv)
    os.makedirs(args.output_dir, exist_ok=True)

    results = [
        generate_character("male", 0.0, args.output_dir),
        generate_character("female", 1.0, args.output_dir),
    ]
    report = {
        "generator": "MPFB2",
        "purpose": "diagnostic base-character pipeline validation",
        "runtimeReady": False,
        "missingRequirements": ["reference-matched face", "authored hair", "fitted clothing", "shoes", "idle/walk/run/jump/fall/land animations", "visual acceptance"],
        "characters": results,
    }
    report_path = os.path.join(args.output_dir, "prototype-report.json")
    with open(report_path, "w", encoding="utf-8") as handle:
        json.dump(report, handle, indent=2)
    print("PROTOTYPE_REPORT:", json.dumps(report, sort_keys=True))


if __name__ == "__main__":
    main()
