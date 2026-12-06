"use client";

import { Center, Environment, Html, TrackballControls, useGLTF } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Box3, MathUtils, NeutralToneMapping, PMREMGenerator, Spherical, Vector3 } from "three";
import ModelLoading from "./ModelLoading";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Neutral studio reflections generated locally (drei's presets download HDRs from a third-party CDN).
function StudioEnvironment({ intensity }) {
    const gl = useThree((state) => state.gl);
    const env = useMemo(() => {
        const pmrem = new PMREMGenerator(gl);
        const texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        pmrem.dispose();
        return texture;
    }, [gl]);
    useEffect(() => () => env.dispose(), [env]);
    return <Environment map={env} environmentIntensity={intensity} />;
}

// Keyboard access for the orbit: the controls only react to a pointer, so expose the camera to the wrapper.
function KeyboardOrbit({ apiRef }) {
    const camera = useThree((state) => state.camera);
    useEffect(() => {
        const sph = new Spherical();
        apiRef.current = (dTheta, dPhi, zoom) => {
            sph.setFromVector3(camera.position);
            sph.theta += dTheta;
            sph.phi = MathUtils.clamp(sph.phi + dPhi, 0.15, Math.PI - 0.15);
            sph.radius = MathUtils.clamp(sph.radius * zoom, 1.2, 5.5);
            camera.position.setFromSpherical(sph);
            camera.lookAt(0, 0, 0);
        };
        return () => { apiRef.current = null; };
    }, [camera, apiRef]);
    return null;
}

function Model({ url, rotation }) {
    const { scene } = useGLTF(url);
    // CAD exports come in arbitrary units and origins: normalize to ~2 units, centered.
    const [model, scale] = useMemo(() => {
        const cloned = scene.clone();
        const size = new Box3().setFromObject(cloned).getSize(new Vector3());
        return [cloned, 2 / Math.max(size.x, size.y, size.z)];
    }, [scene]);
    return (
        <Center>
            <primitive object={model} scale={scale} rotation={rotation} />
        </Center>
    );
}

export default function ModelViewer({ modelUrl, modelRotation }) {
    const orbit = useRef(null);
    const onKeyDown = (e) => {
        const step = 0.15;
        const moves = {
            ArrowLeft: [-step, 0, 1], ArrowRight: [step, 0, 1],
            ArrowUp: [0, -step, 1], ArrowDown: [0, step, 1],
            "+": [0, 0, 0.9], "=": [0, 0, 0.9], "-": [0, 0, 1.1],
        };
        const m = moves[e.key];
        if (!m || !orbit.current) return;
        e.preventDefault();
        orbit.current(...m);
    };

    if (!modelUrl) {
        return (
            <div className="h-full w-full grid place-items-center text-sea-light/70 bg-gradient-to-br from-viewer-a to-viewer-b">
                <div className="text-center">
                    <div className="text-sm uppercase tracking-widest">3D model</div>
                    <div className="text-lg font-semibold mt-2">Coming soon</div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full h-full" role="group" tabIndex={0} onKeyDown={onKeyDown} aria-label="Interactive 3D model: drag or use the arrow keys to rotate, scroll or use plus and minus to zoom">
            <Canvas camera={{ position: [2.3, 1.3, 2.3], fov: 40, near: 0.3, far: 20 }} dpr={[1, 2]} gl={{ antialias: true, toneMapping: NeutralToneMapping }} >
                {/* Lighting knobs: raise/lower these if the model looks too dark/washed out. */}
                <StudioEnvironment intensity={0.4} />
                <directionalLight position={[4, 6, 4]} intensity={0.25} />

                <KeyboardOrbit apiRef={orbit} />
                <Suspense fallback={<Html fullscreen><ModelLoading /></Html>}>
                    <Model url={modelUrl} rotation={modelRotation} />
                </Suspense>

                <TrackballControls
                    noPan
                    rotateSpeed={2.5}
                    staticMoving
                    minDistance={1.2}
                    maxDistance={5.5}
                />
            </Canvas>
            <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs text-sea-light/70">Drag or arrow keys to rotate · scroll or +/- to zoom</p>
        </div>
    );
}