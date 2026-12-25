import {
  Color3,
  Mesh,
  MeshBuilder,
  PBRMaterial,
  Scene,
  TransformNode,
  Vector3
} from "@babylonjs/core";

/**
 * Local-only mannequin for region development while the final GLBs are pending.
 * It deliberately has no release-art or acceptance status.
 */
export interface DevCharacterController {
  meshes: Mesh[];
  animate(kind: string, now: number): void;
}

export function createDevCharacter(scene: Scene, player: TransformNode): DevCharacterController {
  const skin = new PBRMaterial("WILDRUNE_SKIN", scene);
  skin.albedoColor = new Color3(0.68, 0.45, 0.32);
  skin.roughness = 0.82;
  const hair = new PBRMaterial("WILDRUNE_HAIR", scene);
  hair.albedoColor = new Color3(0.018, 0.016, 0.014);
  hair.roughness = 0.92;
  const clothes = new PBRMaterial("WILDRUNE_DEV_CLOTHING", scene);
  clothes.albedoColor = new Color3(0.025, 0.026, 0.03);
  clothes.roughness = 0.88;
  const pants = new PBRMaterial("WILDRUNE_DEV_PANTS",scene);
  pants.albedoColor=new Color3(0.16,0.17,0.19);
  pants.roughness=0.9;
  const shoes = new PBRMaterial("WILDRUNE_DEV_FOOTWEAR", scene);
  shoes.albedoColor = new Color3(0.78, 0.78, 0.74);
  shoes.roughness = 0.75;

  const meshes: Mesh[] = [];
  const attach = (mesh: Mesh, material: PBRMaterial, position: Vector3): Mesh => {
    mesh.material = material;
    mesh.position.copyFrom(position);
    mesh.parent = player;
    meshes.push(mesh);
    return mesh;
  };

  attach(MeshBuilder.CreateCylinder("dev fallback torso", {
    height:0.82, diameterTop:0.48, diameterBottom:0.38, tessellation:10
  }, scene), clothes, new Vector3(0,1.08,0));

  attach(MeshBuilder.CreateSphere("dev fallback head", {
    diameter:0.43, segments:10
  }, scene), skin, new Vector3(0,1.76,0));

  const leftArm = attach(MeshBuilder.CreateCylinder("dev fallback left arm", {
    height:0.72, diameter:0.13, tessellation:8
  }, scene), skin, new Vector3(-0.34,1.16,0));
  const rightArm = attach(MeshBuilder.CreateCylinder("dev fallback right arm", {
    height:0.72, diameter:0.13, tessellation:8
  }, scene), skin, new Vector3(0.34,1.16,0));
  leftArm.rotation.z = -0.35;
  rightArm.rotation.z = 0.35;

  const leftLeg = attach(MeshBuilder.CreateCylinder("dev fallback left leg", {
    height:0.72, diameter:0.17, tessellation:8
  }, scene), pants, new Vector3(-0.13,0.43,0));
  const rightLeg = attach(MeshBuilder.CreateCylinder("dev fallback right leg", {
    height:0.72, diameter:0.17, tessellation:8
  }, scene), pants, new Vector3(0.13,0.43,0));

  attach(MeshBuilder.CreateBox("dev fallback left shoe", {
    width:0.22,height:0.12,depth:0.34
  }, scene), shoes, new Vector3(-0.13,0.08,0.055));
  attach(MeshBuilder.CreateBox("dev fallback right shoe", {
    width:0.22,height:0.12,depth:0.34
  }, scene), shoes, new Vector3(0.13,0.08,0.055));

  const hairOne = attach(MeshBuilder.CreateSphere("WILDRUNE_HAIR_STYLE_1", {
    diameter:0.48, segments:10
  }, scene), hair, new Vector3(0,1.91,-0.015));
  hairOne.scaling.set(1,0.55,1);
  const hairTwo = attach(MeshBuilder.CreateSphere("WILDRUNE_HAIR_STYLE_2", {
    diameter:0.5, segments:10
  }, scene), hair, new Vector3(0,1.88,-0.04));
  hairTwo.scaling.set(1.04,0.78,1.08);
  hairTwo.setEnabled(false);
  const hairThree = attach(
    MeshBuilder.CreateSphere("WILDRUNE_HAIR_STYLE_3", {diameter:0.52, segments:10}, scene),
    hair, new Vector3(0,1.9,-0.01)
  );
  hairThree.scaling.set(0.96,0.62,1.06);
  hairThree.setEnabled(false);
  const hairFour = attach(
    MeshBuilder.CreateSphere("WILDRUNE_HAIR_STYLE_4", {diameter:0.49, segments:10}, scene),
    hair, new Vector3(0,1.92,-0.015)
  );
  hairFour.scaling.set(1.08,0.48,0.96);
  hairFour.setEnabled(false);

  return {
    meshes,
    animate(kind: string, now: number): void {
      const running = kind === "run";
      const moving = kind === "walk" || running;
      const swing = moving ? Math.sin(now * (running ? 0.014 : 0.009)) * (running ? 0.62 : 0.38) : 0;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.72;
      rightArm.rotation.x = swing * 0.72;
    }
  };
}
