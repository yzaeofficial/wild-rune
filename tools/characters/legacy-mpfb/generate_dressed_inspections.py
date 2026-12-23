"""Build dressed WILDRUNE character inspection scenes with MPFB2.

These are intermediate authoring scenes, not runtime-ready game assets. They
intentionally do not export or mark GLBs as accepted: animation authoring,
visual review, and runtime validation remain separate gates.
"""
import argparse
import importlib
import json
import os
import sys
from pathlib import Path

import addon_utils
import bpy
from mathutils import Vector

addon_utils.enable("bl_ext.user_default.mpfb", default_set=True, persistent=False)


def dynamic_import(package_suffix, symbol):
    for module_name in list(sys.modules):
        if module_name.endswith(package_suffix):
            module = importlib.import_module(module_name)
            if not hasattr(module, symbol):
                raise AttributeError(f"{module_name} does not expose {symbol}")
            return getattr(module, symbol)
    raise RuntimeError(f"MPFB module not loaded: {package_suffix}")


def clear_scene():
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for datablocks in (
        bpy.data.meshes, bpy.data.armatures, bpy.data.cameras, bpy.data.lights,
        bpy.data.curves, bpy.data.materials, bpy.data.images,
    ):
        for datablock in list(datablocks):
            if datablock.users == 0:
                datablocks.remove(datablock)
    bpy.context.view_layer.update()


def find_asset(asset_root, asset_name):
    matches = list(Path(asset_root).rglob(asset_name + ".mhclo"))
    if len(matches) != 1:
        raise FileNotFoundError(
            f"Expected exactly one {asset_name}.mhclo in {asset_root}; found {len(matches)}"
        )
    return str(matches[0])


def set_material_color(material, color):
    if not material:
        return
    material.diffuse_color = (*color, 1.0)
    if material.use_nodes:
        shader = next(
            (node for node in material.node_tree.nodes if node.type == "BSDF_PRINCIPLED"),
            None,
        )
        if shader:
            shader.inputs["Base Color"].default_value = (*color, 1.0)
            shader.inputs["Roughness"].default_value = 0.78


def rename_object_materials(obj, material_name, color=None):
    """Replace source-pack materials so reference colors are deterministic.

    MakeHuman assets may use image textures connected to Principled BSDF nodes;
    changing Base Color alone does not override those textures.
    """
    if color is None:
        color = (0.055, 0.045, 0.04)
    material = bpy.data.materials.new(material_name)
    material.diffuse_color = (*color, 1.0)
    material.use_nodes = True
    nodes = material.node_tree.nodes
    nodes.clear()
    shader = nodes.new("ShaderNodeBsdfPrincipled")
    shader.inputs["Base Color"].default_value = (*color, 1.0)
    shader.inputs["Roughness"].default_value = 0.78
    output = nodes.new("ShaderNodeOutputMaterial")
    material.node_tree.links.new(shader.outputs["BSDF"], output.inputs["Surface"])
    obj.data.materials.clear()
    obj.data.materials.append(material)
    if hasattr(obj.data, "polygons"):
        for polygon in obj.data.polygons:
            polygon.material_index = 0


def add_asset(HumanService, asset_root, asset_name, body, asset_type):
    asset_path = find_asset(asset_root, asset_name)
    obj = HumanService.add_mhclo_asset(
        asset_path,
        body,
        asset_type=asset_type,
        subdiv_levels=0,
        material_type="GAMEENGINE",
        set_up_rigging=True,
        interpolate_weights=True,
        import_subrig=False,
        import_weights=True,
    )
    if obj is None:
        raise RuntimeError(f"MPFB did not return an object for {asset_name}")
    return obj


def render_views(character_id, style_number, mesh_objects, output_dir):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.eevee.taa_render_samples = 48
    scene.render.resolution_x = 900
    scene.render.resolution_y = 1200
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False

    world = bpy.data.worlds.get("WILDRUNE_InspectionWorld") or bpy.data.worlds.new(
        "WILDRUNE_InspectionWorld"
    )
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (
        0.055, 0.065, 0.08, 1
    )
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.8
    scene.world = world

    # Refresh Blender's dependency graph before reading mesh bounds.
    # MPFB can leave stale base-mesh bounds after applying the first fitted
    # asset; the stale box may span several meters and make the inspection
    # camera frame the character as a tiny figure.
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    corners = []
    for obj in mesh_objects:
        if obj.type != "MESH":
            continue
        evaluated = obj.evaluated_get(depsgraph)
        corners.extend(
            evaluated.matrix_world @ Vector(corner)
            for corner in evaluated.bound_box
        )
    if not corners:
        raise RuntimeError("No visible meshes available for character inspection")
    minimum = Vector(tuple(min(p[i] for p in corners) for i in range(3)))
    maximum = Vector(tuple(max(p[i] for p in corners) for i in range(3)))
    target = (minimum + maximum) * 0.5
    height = max(maximum.z - minimum.z, 1.0)

    key_data = bpy.data.lights.new("Inspection_Key", "AREA")
    key = bpy.data.objects.new("Inspection_Key", key_data)
    scene.collection.objects.link(key)
    key.location = (4.0, -5.0, height * 0.8)
    key_data.energy = 520
    key_data.shape = "DISK"
    key_data.size = height * 0.8
    key.rotation_euler = (target - key.location).to_track_quat("-Z", "Y").to_euler()

    fill_data = bpy.data.lights.new("Inspection_Fill", "AREA")
    fill = bpy.data.objects.new("Inspection_Fill", fill_data)
    scene.collection.objects.link(fill)
    fill.location = (-4.0, -2.5, height * 0.55)
    fill_data.energy = 260
    fill_data.size = height * 0.9
    fill.rotation_euler = (target - fill.location).to_track_quat("-Z", "Y").to_euler()

    camera_data = bpy.data.cameras.new("Inspection_Camera")
    camera = bpy.data.objects.new("Inspection_Camera", camera_data)
    scene.collection.objects.link(camera)
    scene.camera = camera
    camera_data.type = "ORTHO"
    views = {
        "front": (Vector((0.0, -1.0, 0.0)), target, None),
        "side": (Vector((1.0, 0.0, 0.0)), target, None),
        "rear": (Vector((0.0, 1.0, 0.0)), target, None),
        "threequarter": (Vector((0.5, -0.8660254, 0.0)), target, None),
        "front_face": (
            Vector((0.0, -1.0, 0.0)),
            Vector((target.x, target.y, maximum.z - height * 0.13)),
            height * 0.38,
        ),
        "side_face": (
            Vector((1.0, 0.0, 0.0)),
            Vector((target.x, target.y, maximum.z - height * 0.13)),
            height * 0.38,
        ),
        "threequarter_face": (
            Vector((0.5, -0.8660254, 0.0)),
            Vector((target.x, target.y, maximum.z - height * 0.13)),
            height * 0.38,
        ),
    }
    # Blender's orthographic scale is the camera-frame height. Fit both
    # projected dimensions in that coordinate system: width must be divided
    # by the portrait aspect ratio before comparing it with projected height.
    # Treating ortho_scale as frame width zooms portrait renders and crops
    # heads/feet, as seen in the previous CI artifact.
    aspect = scene.render.resolution_x / scene.render.resolution_y
    print(
        "INSPECTION_FRAME:",
        json.dumps({
            "character": character_id,
            "hairstyle": style_number,
            "minimum": list(minimum),
            "maximum": list(maximum),
            "height": height,
            "meshObjects": [obj.name for obj in mesh_objects],
        }, sort_keys=True),
    )
    outputs = {}
    for view_name, (direction, view_target, ortho_scale) in views.items():
        camera.location = view_target + direction * (height * 3.0)
        camera.rotation_euler = (view_target - camera.location).to_track_quat("-Z", "Y").to_euler()
        if ortho_scale is None:
            camera_rotation = camera.rotation_euler.to_quaternion()
            inverse_rotation = camera_rotation.inverted()
            projected = [
                inverse_rotation @ (point - view_target)
                for point in corners
            ]
            projected_width = max(point.x for point in projected) - min(point.x for point in projected)
            projected_height = max(point.y for point in projected) - min(point.y for point in projected)
            ortho_scale = max(projected_height, projected_width / aspect) * 1.12
        camera_data.ortho_scale = max(ortho_scale, 0.01)
        filename = f"{character_id}_hair{style_number}_{view_name}.png"
        scene.render.filepath = os.path.join(output_dir, filename)
        bpy.ops.render.render(write_still=True)
        outputs[view_name] = filename
    bpy.data.objects.remove(key, do_unlink=True)
    bpy.data.objects.remove(fill, do_unlink=True)
    bpy.data.objects.remove(camera, do_unlink=True)
    return outputs

 
def find_material(asset_root, asset_name):
    matches = list(Path(asset_root).rglob(asset_name + ".mhmat"))
    if len(matches) != 1:
        raise FileNotFoundError(
            f"Expected exactly one {asset_name}.mhmat in {asset_root}; found {len(matches)}"
        )
    return str(matches[0])


def find_file(asset_root, filename):
    matches = list(Path(asset_root).rglob(filename))
    if len(matches) != 1:
        raise FileNotFoundError(
            f"Expected exactly one {filename} in {asset_root}; found {len(matches)}"
        )
    return str(matches[0])


def split_eye_geometry(eyes):
    """Keep sclera and iris as separate fitted meshes for each eye."""
    before = set(bpy.data.objects)
    bpy.ops.object.select_all(action="DESELECT")
    eyes.select_set(True)
    bpy.context.view_layer.objects.active = eyes
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.separate(type="LOOSE")
    bpy.ops.object.mode_set(mode="OBJECT")
    created = [obj for obj in bpy.data.objects if obj not in before and obj.type == "MESH"]
    components = [obj for obj in [eyes, *created] if obj.name in bpy.data.objects.keys() and obj.type == "MESH" and len(obj.data.vertices) > 0]
    if len(components) != 4: raise RuntimeError("Expected four disconnected eye shells; found " + str(len(components)))
    sides = {"left": [], "right": []}
    for component in components:
        center_x = sum((component.matrix_world @ vertex.co).x for vertex in component.data.vertices) / len(component.data.vertices)
        sides["left" if center_x < 0 else "right"].append(component)
    result = {}
    for side, shells in sides.items():
        if len(shells) != 2: raise RuntimeError(f"Expected two eye shells for {side}; found {len(shells)}")
        def bounds_volume(obj):
            bpy.context.view_layer.update()
            depsgraph = bpy.context.evaluated_depsgraph_get()
            evaluated = obj.evaluated_get(depsgraph)
            points = [evaluated.matrix_world @ Vector(corner) for corner in evaluated.bound_box]
            spans = [max(point[i] for point in points) - min(point[i] for point in points) for i in range(3)]
            return spans[0] * spans[1] * spans[2]
        # The larger fitted shell is the globe/sclera; the smaller is the iris.
        shells.sort(key=bounds_volume, reverse=True)
        sclera, iris = shells
        sclera.name = f"WILDRUNE_EYE_{side.upper()}_SCLERA"
        iris.name = f"WILDRUNE_EYE_{side.upper()}_IRIS"
        result[side] = (sclera, iris)
    return result

def parent_to_head_bone(obj, rig, head_bone_name):
    world_matrix = obj.matrix_world.copy()
    obj.parent = rig
    obj.parent_type = "BONE"
    obj.parent_bone = head_bone_name
    obj.matrix_world = world_matrix


def create_eye_detail_mesh(name, location, radius, depth_ratio, material, rig, head_bone_name):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=24,
        ring_count=12,
        radius=1.0,
        location=location,
    )
    obj = bpy.context.object
    obj.name = name
    obj.scale = (radius, radius * depth_ratio, radius)
    obj.data.materials.append(material)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    parent_to_head_bone(obj, rig, head_bone_name)
    return obj


def eye_detail_material(name, color, roughness, specular=0.5):
    material = bpy.data.materials.new(name)
    material.diffuse_color = (*color, 1.0)
    material.use_nodes = True
    shader = next(node for node in material.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = (*color, 1.0)
    shader.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in shader.inputs:
        shader.inputs["Specular IOR Level"].default_value = specular
    return material


def configure_eye_materials(eye_parts, asset_root, rig):
    """Build visible iris/pupil/catchlight overlays in front of the fitted sclera."""
    head_bone = next(
        (bone.name for bone in rig.data.bones if bone.name.lower() in ("head", "head.001")),
        None,
    )
    if not head_bone:
        raise RuntimeError("The character rig has no supported head bone for eye-detail parenting.")

    iris_material = eye_detail_material("WILDRUNE_EYE_IRIS_BROWN", (0.12, 0.047, 0.018), 0.3, 0.65)
    pupil_material = eye_detail_material("WILDRUNE_EYE_PUPIL_DARK", (0.006, 0.004, 0.003), 0.18, 0.7)
    highlight_material = eye_detail_material("WILDRUNE_EYE_CATCHLIGHT", (0.96, 0.9, 0.78), 0.12, 0.7)
    result = {}
    for side, (sclera, source_iris) in eye_parts.items():
        sclera_material = eye_detail_material(
            f"WILDRUNE_EYE_{side.upper()}_SCLERA_MATERIAL",
            (0.78, 0.73, 0.66),
            0.28,
            0.48,
        )
        sclera.data.materials.clear()
        sclera.data.materials.append(sclera_material)
        for polygon in sclera.data.polygons:
            polygon.material_index = 0

        # Run #36 bounds show this source shell is almost full-eye size and
        # sits behind the sclera. Keep it for diagnostics, but never render it.
        source_iris.name = f"WILDRUNE_EYE_{side.upper()}_IRIS_SOURCE_DISABLED"
        source_iris.hide_render = True
        source_iris.hide_set(True)

        bpy.context.view_layer.update()
        points = [sclera.matrix_world @ Vector(corner) for corner in sclera.bound_box]
        center_x = (min(point.x for point in points) + max(point.x for point in points)) * 0.5
        center_z = (min(point.z for point in points) + max(point.z for point in points)) * 0.5
        eye_width = max(point.x for point in points) - min(point.x for point in points)
        # Scale iris details from the fitted eye dimensions instead of using
        # one fixed radius for both character rigs.
        iris_radius = max(0.0065, min(eye_width * 0.25, 0.008))
        iris_depth = iris_radius * 0.22
        front_y = min(point.y for point in points) - iris_depth * 0.95
        iris = create_eye_detail_mesh(
            f"WILDRUNE_EYE_{side.upper()}_IRIS",
            (center_x, front_y, center_z),
            iris_radius,
            0.22,
            iris_material,
            rig,
            head_bone,
        )
        pupil_radius = iris_radius * 0.4
        pupil_depth = pupil_radius * 0.24
        pupil = create_eye_detail_mesh(
            f"WILDRUNE_EYE_{side.upper()}_PUPIL",
            (center_x, front_y - iris_depth - pupil_depth * 0.9, center_z),
            pupil_radius,
            0.24,
            pupil_material,
            rig,
            head_bone,
        )
        highlight_direction = -1.0 if side == "right" else 1.0
        highlight_radius = iris_radius * 0.16
        highlight_depth = highlight_radius * 0.35
        highlight = create_eye_detail_mesh(
            f"WILDRUNE_EYE_{side.upper()}_CATCHLIGHT",
            (
                center_x + highlight_direction * iris_radius * 0.28,
                front_y - iris_depth - highlight_depth * 0.9,
                center_z + iris_radius * 0.34,
            ),
            highlight_radius,
            0.35,
            highlight_material,
            rig,
            head_bone,
        )
        result[side] = (sclera, iris, pupil, highlight)
    bpy.context.view_layer.update()
    return result

def diagnostic_materials(obj):
    details = []
    for slot in obj.material_slots:
        material = slot.material
        if not material:
            details.append({"name": None, "images": [], "nodes": []})
            continue
        images, nodes = [], []
        if material.use_nodes:
            for node in material.node_tree.nodes:
                nodes.append(node.type)
                if node.type == "TEX_IMAGE" and node.image:
                    images.append(node.image.filepath)
        details.append({"name": material.name, "images": images, "nodes": nodes})
    return details


def scene_mesh_diagnostics():
    """Capture the actual MPFB scene structure before and after dressing."""
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    objects = []
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH":
            continue
        evaluated = obj.evaluated_get(depsgraph)
        bounds = [evaluated.matrix_world @ Vector(corner) for corner in evaluated.bound_box]
        objects.append({
            "name": obj.name,
            "parent": obj.parent.name if obj.parent else None,
            "vertices": len(obj.data.vertices),
            "dimensions": list(obj.dimensions),
            "materials": [slot.material.name if slot.material else None for slot in obj.material_slots],
            "materialDetails": diagnostic_materials(obj),
            "polygonCount": len(obj.data.polygons),
            "boundsMin": [min(point[i] for point in bounds) for i in range(3)],
            "boundsMax": [max(point[i] for point in bounds) for i in range(3)],
        })
    return objects


def save_contact_sheet(character_id, renders, view_names, output_dir, suffix):
    """Compose a labeled-by-order 4-style contact sheet using Blender-bundled NumPy."""
    import numpy as np
    columns = len(view_names)
    rows = len(renders)
    tile_width, tile_height = 300, 400
    sheet = bpy.data.images.new(
        f"WILDRUNE_{character_id}_{suffix}_CONTACT",
        width=columns * tile_width, height=rows * tile_height, alpha=True
    )
    pixels = np.zeros((rows * tile_height, columns * tile_width, 4), dtype=np.float32)
    pixels[:, :, 3] = 1.0
    for row, style_number in enumerate(sorted(renders, key=int)):
        for column, view_name in enumerate(view_names):
            filename = renders[style_number][view_name]
            source = bpy.data.images.load(os.path.join(output_dir, filename), check_existing=True)
            source_pixels = np.asarray(source.pixels[:], dtype=np.float32).reshape(source.size[1], source.size[0], 4)
            ys = np.linspace(0, source.size[1] - 1, tile_height).astype(np.int32)
            xs = np.linspace(0, source.size[0] - 1, tile_width).astype(np.int32)
            tile = source_pixels[ys[:, None], xs[None, :], :]
            y0 = (rows - row - 1) * tile_height
            x0 = column * tile_width
            pixels[y0:y0 + tile_height, x0:x0 + tile_width, :] = tile
    sheet.pixels.foreach_set(pixels.ravel())
    filename = f"{character_id}_{suffix}_contact_sheet.png"
    sheet.filepath_raw = os.path.join(output_dir, filename)
    sheet.file_format = "PNG"
    sheet.save()
    bpy.data.images.remove(sheet)
    return filename

def build_character(character_id, gender_value, asset_root, output_dir):
    HumanService = dynamic_import("mpfb.services.humanservice", "HumanService")
    TargetService = dynamic_import("mpfb.services.targetservice", "TargetService")
    HumanObjectProperties = dynamic_import(
        "mpfb.entities.objectproperties", "HumanObjectProperties"
    )

    clear_scene()
    body = HumanService.create_human()
    body.name = f"WILDRUNE_{character_id}_BaseMesh"
    HumanObjectProperties.set_value("gender", gender_value, entity_reference=body)
    HumanObjectProperties.set_value("age", 0.22, entity_reference=body)
    HumanObjectProperties.set_value("muscle", 0.58, entity_reference=body)
    HumanObjectProperties.set_value("weight", 0.42, entity_reference=body)
    HumanObjectProperties.set_value("height", 0.58, entity_reference=body)
    TargetService.reapply_macro_details(body)

    skin_name = "young_caucasian_male" if character_id == "male" else "young_caucasian_female"
    skin_path = find_material(asset_root, skin_name)
    HumanService.set_character_skin(skin_path, body, skin_type="GAMEENGINE")
    for slot in body.material_slots:
        if slot.material:
            slot.material.name = "WILDRUNE_SKIN"

    rig = HumanService.add_builtin_rig(body, "game_engine")
    rig.name = f"WILDRUNE_{character_id}_Rig"
    base_mesh_diagnostics = scene_mesh_diagnostics()

    eyes = add_asset(HumanService, asset_root, "high-poly", body, "Eyes")
    eye_objects = split_eye_geometry(eyes)
    configure_eye_materials(eye_objects, asset_root, rig)
    eyebrows = add_asset(HumanService, asset_root, "eyebrow001", body, "Eyebrows")
    eyelashes = add_asset(HumanService, asset_root, "eyelashes01", body, "Eyelashes")
    face_objects = [*eye_objects["left"], *eye_objects["right"], eyebrows, eyelashes]
    for obj in (eyebrows, eyelashes):
        for slot in obj.material_slots:
            set_material_color(slot.material, (0.035, 0.025, 0.022))
    face_mesh_diagnostics = scene_mesh_diagnostics()

    if character_id == "male":
        hair_assets = [
            "cortu_short_messy_hair",
            "culturalibre_hair_02",
            "cortu_straight_bangs",
            "culturalibre_hair_01",
        ]
        clothing_assets = [
            ("elvs_crude_t-shirt_male", "Clothes", "WILDRUNE_MALE_TOP"),
            ("elvs_male_trouser_short_1", "Clothes", "WILDRUNE_MALE_SHORTS"),
            ("culturalibre_sneakers", "Clothes", "WILDRUNE_MALE_SHOES"),
        ]
    else:
        hair_assets = [
            "rehmanpolanski_hair_bun_brown",
            "toigo_blunt_bob_with_bangs",
            "toigo_blunt_bob",
            "elvs_french_braid_variation",
        ]
        clothing_assets = [
            ("toigo_camisole_top", "Clothes", "WILDRUNE_FEMALE_TOP"),
            ("elvs_retro_girly_shorts1", "Clothes", "WILDRUNE_FEMALE_SHORTS"),
            ("culturalibre_sneakers", "Clothes", "WILDRUNE_FEMALE_SHOES"),
        ]

    hair_objects = []
    for index, asset_name in enumerate(hair_assets, start=1):
        hair = add_asset(HumanService, asset_root, asset_name, body, "Hair")
        hair.name = f"WILDRUNE_HAIR_STYLE_{index}"
        rename_object_materials(hair, "WILDRUNE_HAIR", (0.018, 0.016, 0.014))
        hair_objects.append(hair)

    clothing_objects = []
    for asset_name, asset_type, object_name in clothing_assets:
        clothing = add_asset(HumanService, asset_root, asset_name, body, asset_type)
        clothing.name = object_name
        color = (0.012, 0.012, 0.014) if "SHOES" not in object_name else (0.78, 0.78, 0.74)
        rename_object_materials(clothing, object_name + "_MATERIAL", color)
        clothing_objects.append(clothing)

    dressed_mesh_diagnostics = scene_mesh_diagnostics()

    all_meshes = [
        obj for obj in bpy.context.scene.objects if obj.type == "MESH"
    ]
    renders = {}
    for index, active_hair in enumerate(hair_objects, start=1):
        for hair in hair_objects:
            hair.hide_set(hair != active_hair)
            hair.hide_render = hair != active_hair
        # Frame from the body and clothing; include eyes and brows so close-ups
        # retain their full authored geometry in the evidence images.
        frame_meshes = [body, *clothing_objects, *eye_objects["left"], *eye_objects["right"], eyebrows, eyelashes]
        renders[str(index)] = render_views(
            character_id, index, frame_meshes, output_dir
        )

    contact_sheets = {
        "fullBody": save_contact_sheet(
            character_id, renders, ("front", "side", "threequarter"), output_dir, "fullbody"
        ),
        "face": save_contact_sheet(
            character_id, renders, ("front_face", "threequarter_face"), output_dir, "face"
        ),
    }
    blend_path = os.path.join(output_dir, f"{character_id}_dressed_inspection.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    return {
        "id": character_id,
        "blend": os.path.basename(blend_path),
        "hairAssets": hair_assets,
        "clothingAssets": [item[0] for item in clothing_assets],
        "renderViews": renders,
        "faceAssets": {
            "eyes": "MakeHuman system high-poly eye asset split into separate left/right sclera and iris meshes",
            "eyebrows": "eyebrow001",
            "eyelashes": "eyelashes01",
            "skinMaterial": skin_name,
        },
        "hairStyleCount": len(hair_assets),
        "contactSheets": contact_sheets,
        "sceneDiagnostics": {
            "afterBaseHumanAndRig": base_mesh_diagnostics,
            "afterFaceParts": face_mesh_diagnostics,
            "afterDressingAndMaterialOverrides": dressed_mesh_diagnostics,
        },
        "runtimeReady": False,
        "missingRequirements": [
            "animation clips: idle, walk, run, jump, fall, land, gather, interact, puzzle_use",
            "visual acceptance against approved WILDRUNE concept references",
            "GLB export and runtime deformation validation",
            "mobile mesh and texture budget measurements",
        ],
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--asset-dir",
        default=os.environ.get("WILDRUNE_ASSET_DIR"),
        required=not bool(os.environ.get("WILDRUNE_ASSET_DIR")),
    )
    parser.add_argument(
        "--output-dir",
        default=os.environ.get("WILDRUNE_OUTPUT_DIR"),
        required=not bool(os.environ.get("WILDRUNE_OUTPUT_DIR")),
    )
    blender_args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    args = parser.parse_args(blender_args)
    os.makedirs(args.output_dir, exist_ok=True)
    if not os.path.isdir(args.asset_dir):
        raise FileNotFoundError(args.asset_dir)

    report = {
        "generator": "Blender 4.2.3 + MPFB2",
        "purpose": "dressed character inspection only; not runtime-ready assets",
        "runtimeReady": False,
        "characters": [
            build_character("male", 0.0, args.asset_dir, args.output_dir),
            build_character("female", 1.0, args.asset_dir, args.output_dir),
        ],
        "assetLicenses": {
            "CC0": [
                "Cortu: cortu_short_messy_hair, cortu_shaggy_green_hair",
                "RehmanPolanski: rehmanpolanski_hair_bun_brown",
                "MargaretToigo: toigo_blunt_bob_with_bangs, toigo_camisole_top",
                "Elvaerwyn: elvs_crude_t-shirt_male",
            ],
            "CC-BY": [
                "Elvaerwyn: elvs_male_trouser_short_1, elvs_retro_girly_shorts1",
                "Culturalibre: culturalibre_sneakers",
            ],
        },
    }
    report_path = os.path.join(args.output_dir, "dressed-prototype-report.json")
    with open(report_path, "w", encoding="utf-8") as handle:
        json.dump(report, handle, indent=2)
    print("SCENE_DIAGNOSTICS:", json.dumps({item["id"]: item["sceneDiagnostics"] for item in report["characters"]}, sort_keys=True))
    print("DRESSED_PROTOTYPE_REPORT:", json.dumps(report, sort_keys=True))


if __name__ == "__main__":
    main()
