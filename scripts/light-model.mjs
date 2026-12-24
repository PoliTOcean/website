// Makes the light Nereo of the dive, see README.md. It needs packages that the site does not use:
// npm install --no-save @gltf-transform/core@4 @gltf-transform/functions@4 @gltf-transform/extensions@4 meshoptimizer@1
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, dequantize, flatten, join, meshopt, prune, unpartition, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

const [input, output, error = 0.003] = process.argv.slice(2);
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const model = await io.read(input);
const primitives = () => model.getRoot().listMeshes().flatMap(mesh => mesh.listPrimitives());

await model.transform(dequantize());
// Without normals the pieces of a part join up and can be simplified much further. The scene shades the faces flat.
// Colours move to the vertices, so the whole vehicle is a single material without textures.
const paint = model.createMaterial("nereo").setRoughnessFactor(0.75).setMetallicFactor(0);
const buffer = model.getRoot().listBuffers()[0];
const colours = new Map();
for (const primitive of primitives()) {
  const material = primitive.getMaterial(), [r, g, b] = material.getBaseColorTexture() ? [0.2, 0.2, 0.2] : material.getBaseColorFactor();
  for (const name of ["NORMAL", "TANGENT", "TEXCOORD_0"]) primitive.setAttribute(name, null);
  colours.set(primitive.setMaterial(paint), [r, g, b].map(value => Math.round(value * 255)));
}
await model.transform(weld());
for (const mesh of model.getRoot().listMeshes()) {
  // The error is in metres, and every node scales its mesh.
  const [scale] = mesh.listParents().find(parent => parent.propertyType === "Node").getWorldScale();
  for (const primitive of mesh.listPrimitives()) {
    const indices = primitive.getIndices(), points = primitive.getAttribute("POSITION");
    const [simple] = MeshoptSimplifier.simplify(new Uint32Array(indices.getArray()), new Float32Array(points.getArray()), 3, 0, Number(error) / scale, ["ErrorAbsolute", "Prune"]);
    if (!simple.length) { primitive.dispose(); continue; }
    indices.setArray(simple);
    const colour = new Uint8Array(points.getCount() * 3).map((_, i) => colours.get(primitive)[i % 3]);
    primitive.setAttribute("COLOR_0", model.createAccessor().setType("VEC3").setArray(colour).setNormalized(true).setBuffer(buffer));
  }
}
await model.transform(prune(), dedup(), flatten(), join(), prune(), unpartition(), meshopt({ encoder: MeshoptEncoder, level: "medium" }));
await io.write(output, model);
