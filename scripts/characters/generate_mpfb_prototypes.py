"""Generate diagnostic MPFB2 base-character prototypes and inspection renders.

These exports are deliberately NOT runtime-ready WILDRUNE characters:
they have no authored hair/clothing or animation clips. Renders are for
technical inspection and are not evidence of reference-quality art.
"""
import argparse
import importlib
import json
import os
import sys

import bpy
import addon_utils
from mathutils import Vector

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
    for datablocks in (bpy.data.meshes, bpy.data.armatures, bpy.data.materials,
                       bpy.data.cameras, bpy.data.lights, bpy.data.worlds):
        for datablock in list(datablocks):
            if datablock.users == 0:
                datablocks.remove(datablock)


def render_inspection_views(character_id, mesh_objects, output_dir):
    """Render front, side and rear orthographic views around the generated body."""
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.eevee.taa_render_samples = 32
    scene.render.resolution_x = 900
    scene.render.resolution_y = 1200
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False

    world = bpy.data.worlds.new(f"WILDRUNE_{character_id}_InspectionWorld")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.055, 0.065, 0.08, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.8
    scene.world = world

    corners = [obj.matrix_world @ Vector(corner) for obj in mesh_objects for corner in obj.bound_box]
    minimum = Vector((min(p.x for p in corners), min(p.y for p in corners), min(p.z for p in corners)))
    maximum = Vector((max(p.x for p in corners), max(p.y for p in corners), max(p.z for p in corners)))
    target = (minimum + maximum) * 0.5
    height = max(maximum.z - minimum.z, 1.0)

    key_data = bpy.data.lights.new("Inspection_Key", "AREA")
    key = bpy.data.objects.new("Inspection_Key", key_data)
    scene.collection.objects.link(key)
    key.location = (4.0, -5.0, height * 0.8)
    key_data.energy = 950
    key_data.shape = "DISK"
    key_data.size = height * 0.8
    key.rotation_euler = (target - key.location).to_track_quat("-Z", "Y").to_euler()

    fill_data = bpy.data.lights.new("Inspection_Fill", "AREA")
    fill = bpy.data.objects.new("Inspection_Fill", fill_data)
    scene.collection.objects.link(fill)
    fill.location = (-4.0, -2.5, height * 0.55)
    fill_data.energy = 500
    fill_data.size = height * 0.9
    fill.rotation_euler = (target - fill.location).to_track_quat("-Z", "Y").to_euler()

    camera_data = bpy.data.cameras.new("Inspection_Camera")
    camera = bpy.data.objects.new("Inspection_Camera", camera_data)
    scene.collection.objects.link(camera)
    scene.camera = camera
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = height * 1.18

    # MPFB's default human faces toward negative Y.
    views = {
        "front": Vector((0.0, -1.0, 0.0)),
        "side": Vector((1.0, 0.0, 0.0)),
        "rear": Vector((0.0, 1.0, 0.0)),
    }
    render_paths = {}
    for view_name, direction in views.items():
        camera.location = target + direction * (height * 3.0)
        camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = os.path.join(output_dir, f"{character_id}_{view_name}.png")
        bpy.ops.render.render(write_still=True)
        render_paths[view_name] = os.path.basename(scene.render.filepath)

    return render_paths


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
    renders = render_inspection_views(character_id, mesh_objects, output_dir)
    return {
        "id": character_id,
        "blend": os.path.basename(blend_path),
        "glb": os.path.basename(glb_path),
        "renders": renders,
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
        "purpose": "diagnostic base-character pipeline validation and three-view renders",
        "runtimeReady": False,
        "missingRequirements": [
            "reference-matched face", "authored hair", "fitted clothing", "shoes",
            "idle/walk/run/jump/fall/land animations", "visual acceptance"
        ],
        "characters": results,
    }
    report_path = os.path.join(args.output_dir, "prototype-report.json")
    with open(report_path, "w", encoding="utf-8") as handle:
        json.dump(report, handle, indent=2)
    print("PROTOTYPE_REPORT:", json.dumps(report, sort_keys=True))


if __name__ == "__main__":
    main()
