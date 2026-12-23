// Rebuild the stills and the drawing with the same scene that Flow renders live.
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { vehicles } from "../src/app/home/vehicles.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const output = resolve(process.argv[2] ?? resolve(root, "src/app/home"));
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on("console", (message) => console.log(message.text()));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== "http://scene.test") return route.abort();
    const file = url.pathname;
    if (file === "/")
      return route.fulfill({
        contentType: "text/html",
        body: '<script type="importmap">{"imports":{"three":"/build/three.module.js","three/addons/":"/examples/jsm/"}}</script>',
      });
    if (file === "/assembly.js") return route.fulfill({ path: resolve(root, "src/app/home/assembly.js") });
    if (/^\/(models|ROVs)\/[\w]+\.(glb|json)$/.test(file)) return route.fulfill({ path: resolve(root, "public", file.slice(1)) });
    if (!file.match(/^\/(examples\/jsm|build)\/[a-zA-Z0-9._/-]+\.js$/)) return route.abort();
    return route.fulfill({ path: resolve(root, "node_modules/three", file.slice(1)) });
  });
  await page.goto("http://scene.test/");
  await page.exposeFunction("save", async (name, base64) => {
    if (!/^(nereo|eva)-(start|end|drawing|part[0-4]|board-[a-z]+)$/.test(name)) throw Error("Invalid output");
    await writeFile(resolve(output, name + ".webp"), Buffer.from(base64, "base64"));
  });
  const anchors = {};
  for (const vehicle of vehicles) {
    anchors[vehicle.id] = await page.evaluate(draw, { ...vehicle, model: vehicle.detailModel });
  }
  await writeFile(resolve(output, "anchors.json"), JSON.stringify(anchors, null, 2) + "\n");
} finally {
  await browser.close();
}

// Runs in the page.
async function draw(vehicle) {
    const T = await import("three");
    const { createAssembly } = await import("/assembly.js");
    const { renderer, scene, camera, render, parts, dispose } = await createAssembly(document.createElement("canvas"), vehicle);
    const save = (name, q) => window.save(vehicle.id + "-" + name, webp(renderer.domElement, q));
    const webp = (canvas, q) => canvas.toDataURL("image/webp", q).split(",")[1];
    renderer.setSize(1500, 1200);
    render(0);
    await save("start", 0.94);
    renderer.setSize(1600, 1280);
    render(1);
    await save("end", 0.94);
    const points = parts();
    const screen = points.map((point) => {
      const { x, y } = point.clone().project(camera);
      return [Math.round(500 * (1 + x)), Math.round(400 * (1 - y))];
    });
    const view = [camera.position.clone(), camera.quaternion.clone()];
    for (const [i, point] of points.entries()) {
      if (vehicle.parts[i].still) continue;
      camera.position.copy(point).add(view[0].clone().sub(point).setLength(vehicle.parts[i].near ?? 0.5));
      camera.lookAt(point);
      renderer.render(scene, camera);
      await save("part" + i, 0.9);
    }
    camera.position.copy(view[0]);
    camera.quaternion.copy(view[1]);
    const buffer = new T.WebGLRenderTarget(2400, 1920, { depthTexture: new T.DepthTexture(2400, 1920) });
    // Trace boundaries in both the depth and normal buffers so coplanar faces stay clean.
    scene.overrideMaterial = new T.MeshNormalMaterial();
    renderer.setRenderTarget(buffer);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    const flat = new T.Scene(),
      lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    flat.add(
      new T.Mesh(
        new T.PlaneGeometry(2, 2),
        new T.ShaderMaterial({
          uniforms: { normals: { value: buffer.texture }, depth: { value: buffer.depthTexture } },
          vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
          fragmentShader: `varying vec2 v;
uniform sampler2D normals;
uniform sampler2D depth;
void main(){
  vec4 n=texture2D(normals,v);
  float z=texture2D(depth,v).x;
  float edge=0.;
  for(int i=0;i<4;i++){
    vec2 shift=vec2(i==0?1.:i==1?-1.:0.,i==2?1.:i==3?-1.:0.)/vec2(2100.,1680.);
    edge=max(edge,length(texture2D(normals,v+shift).rgb-n.rgb));
    edge=max(edge,abs(texture2D(depth,v+shift).x-z)*8000.);
  }
  float ink=smoothstep(.15,.55,edge);
  vec3 paper=mix(vec3(.73,.82,.84),vec3(.99,1.,1.),n.g);
  gl_FragColor=vec4(mix(paper,vec3(.025,.146,.204),ink),max(ink,n.a));
}`,
        }),
      ),
    );
    renderer.render(flat, lens);
    await save("drawing", 0.96);
    // Show each circuit board on its own.
    const meshes = [];
    scene.traverse((node) => node.isMesh && meshes.push(node));
    scene.overrideMaterial = null;
    renderer.toneMappingExposure = 0.72;
    for (const { id, node, back } of vehicle.boards.filter((board) => board.node)) {
      for (const mesh of meshes) mesh.visible = false;
      let board;
      scene.traverse((item) => {
        if (item.userData.id === node) board = item;
      });
      board.traverse((item) => {
        item.visible = true;
      });
      const box = new T.Box3().setFromObject(board);
      const centre = box.getCenter(new T.Vector3());
      const reach = box.getSize(new T.Vector3()).length();
      for (const [name, angle] of [[id, 0.72], [back, Math.PI - 0.72]]) {
        if (!name) continue;
        renderer.toneMappingExposure = name === back ? 1.7 : 0.72; // the lights are above
        camera.position.setFromSphericalCoords(reach * 1.95, angle, 0.42).add(centre);
        camera.lookAt(centre);
        renderer.render(scene, camera);
        await save("board-" + name, 0.92);
      }
    }
    dispose();
    return screen;
}
