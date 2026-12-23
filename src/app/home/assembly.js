import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const { clamp, lerp, smoothstep } = THREE.MathUtils;
// Overlap consecutive groups so the motion continues across step boundaries.
const timing = (order, last, span, t) => {
  if (!order) return 0;
  const from = (order - 1) / (last - 1) * (1 - span);
  return smoothstep(t, from, from + span);
};

async function get(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("Missing " + url);
  return response;
}

// Nereo lists its moves step by step, and a part can appear in several. EVA has one offset per part,
// relative to the root: subtract what the parent already moved, then turn the rest into the parent's axes.
function rig(model, { components = [], steps }) {
  const byId = new Map(components.map(part => [part.id, part]));
  const nodes = new Map();
  model.traverse(node => { if (byId.has(node.userData.id)) nodes.set(node.userData.id, node); });
  if (nodes.size !== byId.size) throw new Error("The model and its transforms do not match");

  const moves = steps
    ? steps.flatMap(({ order, moves }) => moves.map(({ id, offset_m }) => ({ id, order, by: new THREE.Vector3(...offset_m) })))
    : components.flatMap(({ id, parent, order, offset_m }) => {
      const above = byId.get(parent);
      if (!above) return [{ id, order, by: new THREE.Vector3(...offset_m) }];
      const axes = new THREE.Matrix4().fromArray(above.assembled).setPosition(0, 0, 0).transpose();
      return [
        { id, order, by: new THREE.Vector3(...offset_m).applyMatrix4(axes) },
        { id, order: above.order, by: new THREE.Vector3(...above.offset_m).applyMatrix4(axes).negate() },
      ];
    });
  const last = Math.max(...moves.map(({ order }) => order));
  // EVA needs a longer overlap for the plates to clear the vertical thrusters.
  const span = steps ? 0.22 : 0.34;
  const homes = [...nodes.values()].map(node => [node, node.position.clone()]);
  return {
    nodes,
    explode(t) {
      for (const [node, home] of homes) node.position.copy(home);
      for (const { id, order, by } of moves) nodes.get(id).position.addScaledVector(by, timing(order, last, span, t));
    },
  };
}

export async function createAssembly(canvas, vehicle, signal) {
  const { view, side } = vehicle;
  const [file, transforms] = await Promise.all([
    get(vehicle.model, signal).then(response => response.arrayBuffer()),
    get(vehicle.transforms, signal).then(response => response.json()),
  ]);
  const { scene: model } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(file, "");
  const { nodes, explode } = rig(model, transforms);
  // Avoid a second full render pass for refractive glass on these dense CAD meshes.
  if (vehicle.zUp) model.traverse(({ material }) => {
    if (material?.transmission) {
      Object.assign(material, { transmission: 0, transparent: true, opacity: 0.27, depthWrite: false });
    }
  });

  // SolidWorks exports are Z up and Y forward. The turntable then points the front at the viewer.
  const turntable = new THREE.Group();
  if (vehicle.zUp) {
    model.rotation.x = -Math.PI / 2;
    turntable.rotation.y = Math.PI;
  }
  turntable.add(model);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = view.exposure;
  const scene = new THREE.Scene();
  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.7;
  const nereo = vehicle.id === "nereo";
  // EVA's black panels are flat and glossy: strong light from behind would turn them white.
  for (const [color, power, ...position] of [
    [nereo ? 0xffe6bf : 0xe2f4ff, 2.4, -1.2, 3, 1.6],
    [nereo ? 0xffedce : 0x74e7ff, nereo ? 4.1 : 0.2, 1.35, 1.5, -3],
    [0xa6caff, nereo ? 1.2 : 0.25, -2, 0.3, -1],
    [0xffe6c6, 0.9, 1.6, 0.4, 1.2],
  ]) {
    const light = new THREE.DirectionalLight(color, power);
    light.position.set(...position);
    scene.add(light);
  }
  scene.add(turntable);

  const camera = new THREE.PerspectiveCamera(29, 1.25, 0.05, 12);
  const target = new THREE.Vector3();
  const end = new THREE.Vector3(...view.to);
  const highlights = transforms.highlights;
  const focus = new THREE.Vector3();
  function render(progress) {
    const p = clamp(progress, 0, 1);
    // Step back before the gripper travels towards the viewer.
    const open = smoothstep(p, 0.02, 0.66);
    const t = clamp((p - 0.1) / 0.9, 0, 1);
    explode(t);
    target.fromArray(view.from).lerp(end, open);
    target.y -= view.lift * Math.sin(Math.PI * p);
    let distance = lerp(view.near, view.far, open);
    if (highlights) {
      // Follow Nereo's boards and battery without losing the surrounding assembly.
      const step = t * 8;
      const zoom = smoothstep(step, 3, 5) * (1 - smoothstep(step, 6, 8));
      const controller = nodes.get(highlights.flightController[0]);
      const battery = nodes.get(highlights.battery[0]);
      focus.copy(controller.position).lerp(battery.position, smoothstep(step, 5, 6.5));
      target.lerp(focus, zoom * 0.38);
      distance *= 1 - zoom * 0.22;
    }
    // The two vehicles turn as mirror images, so neither faces away from the other.
    camera.position.setFromSphericalCoords(
      distance, 1.2 - 0.16 * Math.sin(Math.PI * p),
      side * lerp(-0.55, 0.72, smoothstep(p, -0.1, 1)),
    ).add(target);
    camera.lookAt(target);
    renderer.render(scene, camera);
  }

  return {
    renderer, scene, camera, render,
    // World position of each labelled part in the current pose.
    parts: () => vehicle.parts.map(({ node, point }) => node
      ? new THREE.Box3().setFromObject(nodes.get(node)).getCenter(new THREE.Vector3())
      : new THREE.Vector3(...point)),
    dispose() {
      model.traverse(({ geometry, material }) => {
        geometry?.dispose();
        for (const value of Object.values(material ?? {})) if (value?.isTexture) value.dispose();
        material?.dispose();
      });
      environment.dispose();
      renderer.dispose();
    },
  };
}
