import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { framed, LENS, rocks, seabed, sight, start, step, targets } from "./dynamics";

const { clamp, damp, smootherstep } = THREE.MathUtils;
const MODEL = "/models/NEREO_drive.glb";
// Seconds a target has to stay in the picture.
const HOLD = 1.4;

const sea = `
uniform float uTime;
varying vec3 vSea;
float seabed(vec2 p) { return -7. + .55 * sin(p.x * .13 + 1.) * cos(p.y * .11) + .3 * sin(p.x * .31 - p.y * .27) + .1 * sin(p.y * .7 + p.x * .5); }
uniform vec2 uClear[${targets.length}];
float meadow(vec2 p) {
  float grown = smoothstep(-.5, .35, sin(p.x * .37 + 2.) + sin(p.y * .41 - 1.) + sin((p.x + p.y) * .23) + .35 * sin(p.x * 1.7 - p.y * 1.3));
  for (int i = 0; i < ${targets.length}; i++) grown *= smoothstep(.7, 1.7, distance(p, uClear[i]));
  return grown;
}`;
// Light focused by the waves: "Tileable Water Caustic" by joltz0r and Dave Hoskins, reduced to three steps.
const light = `
float caustic(vec2 at, float t) {
  vec2 p = mod(at * 1.1, 6.28318) - 250., i = p;
  float c = 1.;
  for (int n = 1; n < 4; n++) {
    float s = t * (1. - 3.5 / float(n));
    i = p + vec2(cos(s - i.x) + sin(s + i.y), sin(s - i.y) + cos(s + i.x));
    c += 1. / length(vec2(p.x / (sin(i.x + s) * 200.), p.y / (cos(i.y + s) * 200.)));
  }
  return pow(abs(1.17 - pow(c / 3., 1.4)), 8.);
}
vec3 haze(vec3 ray) { return ray.y > 0. ? mix(vec3(.043, .45, .45), vec3(.42, .93, .84), pow(ray.y, .8)) : mix(vec3(.043, .45, .45), vec3(.01, .2, .25), pow(-ray.y, .6)); }`;

export function createDive(canvas, { still, pilot, onShot, onModel, onLost }) {
  const coarse = matchMedia("(pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.06, 90);
  scene.fog = new THREE.FogExp2(0x0b7373, 0.078);
  const uniforms = { uTime: { value: 0 }, uEye: { value: camera.position }, uClear: { value: targets.map(({ x, z }) => new THREE.Vector2(x, z)) } };

  // Every material gets the same water: ripples of light from above, and a haze that is brighter towards the surface.
  function wet(material, { vertex = "", colour = "", ripples = 1, upright = false } = {}) {
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${sea}\nuniform vec3 uEye;\nattribute vec3 spot;`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>\n${vertex}`)
        .replace("#include <project_vertex>", `#include <project_vertex>
          vec4 inSea = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            inSea = instanceMatrix * inSea;
          #endif
          vSea = (modelMatrix * inSea).xyz;`);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\n${sea}\n${light}`)
        .replace("#include <color_fragment>", `#include <color_fragment>\n${colour}`)
        // Both sides of a blade catch the light from above.
        .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>" + (upright ? "\nnormal = normalize(vNormal);" : ""))
        .replace("#include <opaque_fragment>", `outgoingLight *= 1. + ${ripples.toFixed(2)} * caustic(vSea.xz, uTime * .7);\n#include <opaque_fragment>`)
        .replace("#include <fog_fragment>", `float murk = 1. - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, haze(normalize(vSea - cameraPosition)), murk);`);
    };
    material.customProgramCacheKey = () => vertex + colour + ripples;
    return material;
  }

  scene.add(new THREE.HemisphereLight(0xd3f3e8, 0x1c5a58, 2));
  const sun = new THREE.DirectionalLight(0xfff6e0, 1.7);
  sun.position.set(3, 10, 4);
  scene.add(sun);

  // Open water, seen wherever nothing else is.
  const open = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: "varying vec3 vRay; void main() { vRay = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 vRay; ${light} void main() { gl_FragColor = vec4(haze(normalize(vRay)), 1.); }`,
  }));
  open.renderOrder = -1;
  scene.add(open);

  const surface = new THREE.Mesh(new THREE.PlaneGeometry(120, 120).rotateX(Math.PI / 2), wet(new THREE.MeshBasicMaterial({ color: 0x5fd9c4 }), { ripples: 1.6 }));
  scene.add(surface);

  const floor = new THREE.PlaneGeometry(100, 100, 110, 110).rotateX(-Math.PI / 2);
  const { position } = floor.attributes;
  for (let i = 0; i < position.count; i++) position.setY(i, seabed(position.getX(i), position.getZ(i)));
  floor.computeVertexNormals();
  scene.add(new THREE.Mesh(floor, wet(new THREE.MeshLambertMaterial({ color: 0xd2cbb2 }), { colour: `
    float grains = fract(sin(dot(floor(vSea.xz * 150.), vec2(12.9898, 78.233))) * 43758.5453);
    float ridge = sin(vSea.x * 21. + sin(vSea.z * 3.) * 2.2 + sin(vSea.x * 1.3) * 3.);
    diffuseColor.rgb *= .9 + .12 * grains + .08 * ridge;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.045, .09, .05), .85 * meadow(vSea.xz));
    for (int i = 0; i < ${targets.length}; i++) diffuseColor.rgb *= mix(.3, 1., smoothstep(.12, .52, distance(vSea.xz, uClear[i])));` })));

  // The seagrass is one patch that follows the camera: every tuft wraps around to the other side.
  const blades = [], faces = [], ROWS = 4, BLADES = 7;
  for (let b = 0; b < BLADES; b++) {
    const angle = b * 2.4, bend = 0.1 + 0.26 * ((b * 0.37) % 1), tall = 0.36 + 0.3 * ((b * 0.61) % 1), away = 0.14 * Math.sqrt(b / BLADES);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)], first = blades.length / 3;
    for (let row = 0; row <= ROWS; row++) {
      const t = row / ROWS, out = away + bend * t * t, half = 0.013 * (1 - 0.75 * t * t);
      for (const side of [-half, half]) blades.push(cos * out - sin * side, tall * t, sin * out + cos * side);
      if (row) faces.push(...[0, 1, 2, 2, 1, 3].map(i => first + (row - 1) * 2 + i));
    }
  }
  const tufts = coarse ? 3800 : 7000;
  const PATCH = 26;
  const tuft = new THREE.InstancedBufferGeometry();
  tuft.setAttribute("position", new THREE.Float32BufferAttribute(blades, 3));
  tuft.setAttribute("normal", new THREE.Float32BufferAttribute(blades.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  tuft.setAttribute("spot", new THREE.InstancedBufferAttribute(Float32Array.from({ length: tufts * 3 }, (_, i) => i % 3 === 2 ? 0.6 + Math.random() * 0.6 : Math.random() * PATCH), 3));
  tuft.setIndex(faces);
  tuft.instanceCount = tufts;
  const grass = new THREE.Mesh(tuft, wet(new THREE.MeshLambertMaterial({ color: 0x3d8a5c, side: THREE.DoubleSide }), {
    upright: true,
    vertex: `
      vec2 at = mod(spot.xy - uEye.xz + ${PATCH / 2}., ${PATCH}.) - ${PATCH / 2}. + uEye.xz;
      float turned = spot.x * 40., high = position.y;
      transformed.xz = mat2(cos(turned), sin(turned), -sin(turned), cos(turned)) * transformed.xz;
      vec2 swell = vec2(sin(uTime * .9 + at.x * .5 + at.y * .3), cos(uTime * .7 + at.y * .45)) * .3 + vec2(.4, .16);
      transformed.xz += swell * high * high;
      transformed *= spot.z * smoothstep(.12, .6, meadow(at));
      transformed += vec3(at.x, seabed(at) - .02, at.y);`,
    colour: `
      float tip = clamp((vSea.y - seabed(vSea.xz)) * 1.7, 0., 1.);
      diffuseColor.rgb *= mix(.12, 1.1, tip);
      diffuseColor.rgb += vec3(.12, .3, .24) * smoothstep(.6, 1., tip);`,
  }));
  grass.frustumCulled = false;
  scene.add(grass);

  // Specks in the water: without them you cannot tell whether you are moving.
  const SNOW = 9, snow = new THREE.Points(new THREE.BufferGeometry(), wet(new THREE.PointsMaterial({ color: 0xc9fff0, size: 0.024, transparent: true, opacity: 0.7, depthWrite: false }), {
    ripples: 0, colour: "diffuseColor.a *= smoothstep(.5, .15, distance(gl_PointCoord, vec2(.5)));", vertex: `transformed = mod(position + uTime * vec3(.09, -.03, .035) - uEye + ${SNOW / 2}, ${SNOW}.) - ${SNOW / 2} + uEye;` }));
  snow.geometry.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: (coarse ? 500 : 900) * 3 }, () => Math.random() * SNOW), 3));
  snow.frustumCulled = false;
  scene.add(snow);

  const stone = wet(new THREE.MeshLambertMaterial({ color: 0x7d8270 }), { colour: `
    float weed = sin(vSea.x * 5. + sin(vSea.z * 4.) * 2.) * sin(vSea.z * 6. + sin(vSea.y * 7.) * 1.6) + .5 * sin(vSea.x * 19. + vSea.y * 13.) * sin(vSea.z * 17.);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.07, .12, .07), smoothstep(-.3, .6, weed) * .75);` });
  for (const { x, y, z, r } of rocks) {
    const shape = new THREE.SphereGeometry(r, 44, 26), points = shape.attributes.position, p = new THREE.Vector3();
    for (let i = 0; i < points.count; i++) {
      p.fromBufferAttribute(points, i);
      const bump = Math.sin(p.x * 3.1 / r + x) * Math.sin(p.y * 2.7 / r + z) * 0.16 + Math.sin(p.z * 6.3 / r + x) * Math.sin(p.x * 5.1 / r) * 0.07 + Math.sin(p.y * 13 / r + p.x * 11 / r) * 0.02;
      points.setXYZ(i, p.x * (1 + bump) * 1.15, p.y * (1 + bump) * 0.75, p.z * (1 + bump));
    }
    shape.computeVertexNormals();
    const rock = new THREE.Mesh(shape, stone);
    rock.position.set(x, y - r * 0.2, z);
    scene.add(rock);
  }

  const things = [amphora, mussel, tyre].map((make, i) => {
    const thing = make(wet);
    thing.position.set(targets[i].x, targets[i].y, targets[i].z);
    scene.add(thing);
    return thing;
  });

  const school = new THREE.InstancedMesh(new THREE.BufferGeometry(), wet(new THREE.MeshLambertMaterial({ color: 0x26343f, side: THREE.DoubleSide, flatShading: true })), 34);
  school.geometry.setAttribute("position", new THREE.Float32BufferAttribute([
    0, 0, 0.09, 0.012, 0, 0.02, 0, 0.035, 0.01, 0, 0, 0.09, 0, 0.035, 0.01, -0.012, 0, 0.02,
    0, 0, 0.09, 0, -0.03, 0.01, 0.012, 0, 0.02, 0, 0, 0.09, -0.012, 0, 0.02, 0, -0.03, 0.01,
    0.012, 0, 0.02, 0, 0, -0.07, 0, 0.035, 0.01, -0.012, 0, 0.02, 0, 0.035, 0.01, 0, 0, -0.07,
    0.012, 0, 0.02, 0, -0.03, 0.01, 0, 0, -0.07, -0.012, 0, 0.02, 0, 0, -0.07, 0, -0.03, 0.01,
    0, 0, -0.06, 0, 0.04, -0.12, 0, -0.04, -0.12], 3));
  school.geometry.computeVertexNormals();
  school.frustumCulled = false;
  scene.add(school);
  const swimmer = new THREE.Object3D();
  function swim(t) {
    for (let i = 0; i < school.count; i++) {
      const lane = t * 0.16 + i * 0.09 + Math.sin(i * 7.3) * 0.25, wide = 3 + Math.sin(i * 3.7) * 0.9;
      swimmer.position.set(1 + Math.cos(lane) * wide * 1.4, -4.6 + Math.sin(i * 5.1) * 0.6 + Math.sin(t * 0.5 + i) * 0.08, 8.5 + Math.sin(lane) * wide);
      swimmer.rotation.set(0, -lane + Math.sin(t * 7 + i * 2) * 0.14, 0);
      swimmer.scale.setScalar(1 + Math.sin(i * 9.1) * 0.25);
      swimmer.updateMatrix();
      school.setMatrixAt(i, swimmer.matrix);
    }
    school.instanceMatrix.needsUpdate = true;
  }

  // Nereo, its lamp and its cable.
  const nereo = new THREE.Group();
  const lamp = new THREE.SpotLight(0xfff6e4, 10, 9, 0.62, 0.9, 1.5);
  lamp.position.set(0, 0.1, 0.3);
  lamp.target.position.set(0, -0.6, 3);
  nereo.add(lamp, lamp.target);
  scene.add(nereo);
  const rope = new THREE.CubicBezierCurve3(new THREE.Vector3(-1.5, 0.5, -3), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3());
  const tie = new THREE.Vector3(0, 0.12, -0.2);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(rope, 96, 0.004, 6), wet(new THREE.MeshLambertMaterial({ color: 0xf0c53a, emissive: 0x5a4408 })));
  cable.frustumCulled = false;
  scene.add(cable);
  function hang() {
    const [from, high, low, end] = [rope.v0, rope.v1, rope.v2, rope.v3];
    end.copy(tie).applyMatrix4(nereo.matrixWorld);
    high.lerpVectors(from, end, 0.4).y = Math.max(end.y, -2) * 0.5;
    low.copy(end).y += Math.min(-end.y * 0.6, 2.4);
    rope.updateArcLengths();
    const next = new THREE.TubeGeometry(rope, 96, 0.004, 6);
    cable.geometry.attributes.position.copy(next.attributes.position).needsUpdate = true;
    next.dispose();
  }

  let ended = false, compiling;
  const controller = new AbortController();
  (async () => {
    const response = await fetch(MODEL, { signal: controller.signal });
    if (!response.ok) throw new Error("Missing " + MODEL);
    const { scene: model } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await response.arrayBuffer(), "");
    if (ended) return;
    // The light model has no normals, see scripts/light-model.mjs.
    model.traverse(({ material }) => { if (material) wet(Object.assign(material, { flatShading: true }), { ripples: 0.5 }); });
    model.position.y = -0.14;
    nereo.add(model);
    nereo.userData.model = model;
    compiling = renderer.compileAsync(scene, camera);
    await compiling;
    if (ended) return;
    dirty = true;
    onModel();
  })().catch(error => { if (!ended) console.warn("Nereo's model is unavailable, the dive goes on without the outside view.", error); });

  let s = start(), mode = "idle", outside = false, clock = 0, last = 0, frame = 0, dirty = true;
  let filmed = [], held = 0, began = 0, fly = null, slow = 0, ratio = Math.min(devicePixelRatio, coarse ? 1.5 : 2);
  const forward = new THREE.Vector3(), aim = new THREE.Vector3(), spot = new THREE.Vector3();
  const pose = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion() }, gaze = new THREE.Object3D();
  const chase = new THREE.Vector3();

  function through(lens) {
    lens.position.set(0, LENS.up, LENS.ahead).applyMatrix4(nereo.matrixWorld);
    lens.quaternion.setFromEuler(new THREE.Euler(-LENS.tilt, Math.PI, 0, "YXZ")).premultiply(nereo.quaternion);
  }
  let tall = 844;
  // Where the camera belongs in the current view. A change of view flies there.
  function place(dt) {
    forward.set(Math.sin(s.yaw), 0, Math.cos(s.yaw));
    if (mode === "idle") {
      const wide = camera.aspect > 1, around = 0.62 + (still ? 0 : Math.sin(clock * 0.12) * 0.22), far = wide ? 1.75 : 1.95;
      gaze.position.set(s.x + Math.sin(around) * far, s.y + 0.32, s.z + Math.cos(around) * far);
      // Nereo stays right of the words, which end about 390 pixels in on a sideways phone.
      const aside = wide ? Math.max(0.5, (398 + tall * (0.163 - camera.aspect / 2)) / (tall * 0.515)) : 0;
      aim.set(-Math.cos(around), 0, Math.sin(around)).multiplyScalar(aside).add(nereo.position);
      // On a short upright screen the words reach higher, so Nereo moves up too.
      aim.y -= wide ? 0.04 : 0.12 + clamp((844 - tall) * 0.0025, 0, 0.75);
    } else if (outside) {
      spot.copy(nereo.position).addScaledVector(forward, -1.55);
      spot.y += 0.7;
      for (const axis of ["x", "y", "z"]) chase[axis] = damp(chase[axis], spot[axis], still ? 60 : 5, dt);
      gaze.position.copy(chase);
      gaze.position.y = Math.max(gaze.position.y, seabed(chase.x, chase.z) + 0.4);
      aim.copy(nereo.position).addScaledVector(forward, 0.7);
    } else return through(pose);
    // Object3D.lookAt points +Z at the target and a camera looks along -Z.
    gaze.up.set(0, 1, 0);
    pose.position.copy(gaze.position);
    pose.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(gaze.position, aim, gaze.up));
  }
  function change(next) {
    fly = still ? null : { position: camera.position.clone(), quaternion: camera.quaternion.clone(), t: 0 };
    next();
    chase.copy(nereo.position).addScaledVector(forward, -1.55).y += 0.7;
    dirty = true;
  }
  const inside = () => mode !== "idle" && !outside;

  // Whatever view is on screen, the photo comes from Nereo's camera, cropped around the find.
  function photograph(thing) {
    const kept = [camera.position.clone(), camera.quaternion.clone()], { model } = nereo.userData;
    through(camera);
    camera.lookAt(thing.position);
    camera.zoom = 1.35;
    camera.updateProjectionMatrix();
    if (model) model.visible = cable.visible = false;
    renderer.render(scene, camera);
    const photo = document.createElement("canvas"), { width, height } = canvas, w = Math.min(width, height * 4 / 3), h = w * 3 / 4;
    photo.width = 640; photo.height = 480;
    photo.getContext("2d").drawImage(canvas, (width - w) / 2, (height - h) / 2, w, h, 0, 0, 640, 480);
    camera.position.copy(kept[0]); camera.quaternion.copy(kept[1]);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    return photo.toDataURL("image/jpeg", 0.82);
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const passed = (now - (last || now)) / 1000, dt = Math.min(passed, 0.05);
    last = now;
    // The open menu covers the sea, and Nereo swims there too.
    if (mode === "idle" && document.querySelector(".w-menu[open]")) return;
    if (still && mode === "idle" && !dirty) return;
    dirty = false;
    clock += dt;
    if (!still) uniforms.uTime.value = clock;

    let seen = -1, sights;
    if (mode === "dive") {
      const command = pilot.command(dt), flow = { x: 0.07 + 0.03 * Math.sin(clock * 0.21), z: 0.03 * Math.cos(clock * 0.17) };
      for (let left = dt; left > 1e-6; left -= 1 / 120) step(s, command, Math.min(left, 1 / 120), flow);
      sights = targets.map(target => sight(s, target));
      seen = sights.findIndex((view, i) => !filmed[i] && framed(view));
      held = seen < 0 ? 0 : held + dt;
    }
    nereo.position.set(s.x, s.y + (mode === "idle" && !still ? Math.sin(clock * 1.1) * 0.02 : 0), s.z);
    nereo.rotation.set(s.pitch, s.yaw, s.roll, "YXZ");
    nereo.updateMatrixWorld();

    place(dt);
    if (fly && (fly.t += dt / 1.25) < 1) {
      const t = smootherstep(fly.t, 0, 1);
      camera.position.lerpVectors(fly.position, pose.position, t);
      camera.quaternion.slerpQuaternions(fly.quaternion, pose.quaternion, t);
    } else { fly = null; camera.position.copy(pose.position); camera.quaternion.copy(pose.quaternion); }
    camera.updateMatrixWorld();
    open.position.copy(camera.position);
    const { model } = nereo.userData;
    // The lens sits inside the dome, so the shell would cover the picture.
    if (model) model.visible = !inside() || Boolean(fly && fly.t < 0.86);
    cable.visible = !inside() || Boolean(fly);
    if (cable.visible) hang();
    swim(still ? 0 : clock);

    if (mode === "dive") {
      if (seen >= 0 && held >= HOLD) {
        held = 0;
        filmed[seen] = photograph(things[seen]);
        onShot(seen, filmed[seen], clock - began);
        seen = -1;
      }
      spot.set(0, 0, 2);
      if (seen >= 0) spot.copy(things[seen].position).project(camera);
      pilot.draw({ state: s, altitude: s.y - seabed(s.x, s.z), sights, filmed, seen, held: held / HOLD, x: spot.x, y: spot.y, onScreen: spot.z < 1 });
    }
    renderer.render(scene, camera);

    // Trade sharpness for smoothness on slow devices.
    slow = passed > 0.024 && passed < 0.3 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 45 && ratio > 0.7) { ratio = Math.max(0.7, ratio * 0.8); slow = 0; fit(); tuft.instanceCount = Math.max(2400, Math.round(tuft.instanceCount * 0.75)); }
  }
  function fit() {
    const { clientWidth: width, clientHeight: height } = canvas.parentElement;
    if (!width || !height) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    tall = height;
    // Keep the picture wide enough on an upright phone.
    camera.fov = clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(29)) / camera.aspect)), 58, 78);
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const size = new ResizeObserver(fit);
  size.observe(canvas.parentElement);
  fit();
  const lost = event => { event.preventDefault(); cancelAnimationFrame(frame); onLost(); };
  canvas.addEventListener("webglcontextlost", lost);
  frame = requestAnimationFrame(tick);

  return {
    dive() { change(() => { s = start(); s.yaw = 0; filmed = []; held = 0; began = clock; outside = false; mode = "dive"; }); },
    rest() { change(() => { s = start(); outside = false; mode = "idle"; }); },
    finish() { mode = "done"; },
    look(value) { change(() => { outside = value; }); },
    dispose() {
      ended = true;
      controller.abort();
      cancelAnimationFrame(frame);
      size.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      // Three keeps polling the shaders it compiles, so free them only once it has finished.
      Promise.resolve(compiling).finally(() => {
        scene.traverse(({ geometry, material }) => { geometry?.dispose(); material?.dispose(); });
        renderer.dispose();
      });
    },
  };
}

function amphora(wet) {
  const outline = [[0, -0.42], [0.035, -0.4], [0.05, -0.33], [0.13, -0.2], [0.175, -0.02], [0.165, 0.1], [0.11, 0.2], [0.055, 0.25], [0.048, 0.38], [0.07, 0.4], [0.07, 0.425], [0.045, 0.425], [0.036, 0.36], [0.03, 0.25]];
  const clay = wet(new THREE.MeshLambertMaterial({ color: 0xa5674a, side: THREE.DoubleSide }));
  const jar = new THREE.Group();
  jar.add(new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(outline.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48), 28), clay));
  for (const side of [-1, 1]) {
    const handle = new THREE.CubicBezierCurve3(new THREE.Vector3(side * 0.05, 0.36, 0), new THREE.Vector3(side * 0.17, 0.4, 0), new THREE.Vector3(side * 0.17, 0.26, 0), new THREE.Vector3(side * 0.12, 0.17, 0));
    jar.add(new THREE.Mesh(new THREE.TubeGeometry(handle, 14, 0.015, 7), clay));
  }
  jar.rotation.set(0.35, 0.5, 1.18);
  jar.scale.setScalar(1.15);
  return jar;
}

// Pinna nobilis: two fan-shaped shells standing in the sand.
function mussel(wet) {
  const shell = new THREE.SphereGeometry(1, 40, 28), points = shell.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i), up = (y + 1) / 2;
    const fan = 0.22 + 0.78 * Math.pow(up, 0.75), ribs = 1 + 0.09 * Math.sin(Math.atan2(x, y + 1.4) * 34) * up;
    points.setXYZ(i, x * fan * 0.23, y * 0.33, z * fan * 0.062 * ribs + Math.sign(z) * 0.012 * up);
  }
  const bands = Array.from({ length: points.count }, (_, i) => {
    const up = points.getY(i) / 0.66 + 0.5, pale = 0.5 + 0.5 * Math.sin(up * 46) * up;
    return [0.3 + 0.36 * pale * up, 0.17 + 0.3 * pale * up, 0.13 + 0.22 * pale * up];
  });
  shell.setAttribute("color", new THREE.Float32BufferAttribute(bands.flat(), 3));
  shell.computeVertexNormals();
  const fan = new THREE.Group(), body = new THREE.Mesh(shell, wet(new THREE.MeshLambertMaterial({ vertexColors: true })));
  body.rotation.set(0.1, 2.4, 0.14);
  fan.add(body);
  return fan;
}

function tyre(wet) {
  const rubber = new THREE.TorusGeometry(0.25, 0.1, 16, 72), points = rubber.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i), r = Math.hypot(x, y), turn = Math.atan2(y, x);
    // Square the profile and cut the tread into the outer edge.
    const wide = r > 0.31 ? r - (Math.sin(turn * 36 + Math.sign(z) * 0.8) > 0.3 ? 0.012 : 0) : r;
    points.setXYZ(i, x / r * wide, y / r * wide, clamp(z * 1.25, -0.095, 0.095));
  }
  rubber.computeVertexNormals();
  const wheel = new THREE.Mesh(rubber, wet(new THREE.MeshLambertMaterial({ color: 0x3a4042 })));
  wheel.rotation.set(-1.05, 0.35, 0);
  return wheel;
}
