export const openAt = 0.65;

// Render only when the scroll position changes. Any failure leaves the still images in place.
export function sequence(canvas, vehicle, progress, idle) {
  if (navigator.connection?.saveData) return;
  const controller = new AbortController();
  const { signal } = controller;
  let assembly, compiling, resize, unsubscribe;
  const stop = () => {
    controller.abort();
    canvas.hidden = true;
    unsubscribe?.();
    resize?.disconnect();
    // Three keeps polling the shaders it compiles, so free them only once it has finished.
    const { dispose } = assembly ?? {};
    if (dispose) Promise.resolve(compiling).finally(dispose);
    assembly = undefined;
  };
  canvas.addEventListener("webglcontextlost", stop, { signal });

  import("./assembly")
    .then(({ createAssembly }) => createAssembly(canvas, vehicle, signal))
    .then(async created => {
      if (signal.aborted) return created.dispose();
      assembly = created;
      // The drawing wipes over a stationary pose after the explosion.
      let lastPose;
      const draw = () => {
        // On a phone the other vehicle has faded out by now.
        if (idle.get() && progress.get() > 0.16) return;
        const pose = Math.min(progress.get() / openAt, 1);
        if (pose === lastPose) return;
        assembly.render(pose);
        lastPose = pose;
      };
      // Compile the shaders off the main thread, before the canvas replaces the still.
      compiling = assembly.renderer.compileAsync(assembly.scene, assembly.camera);
      await compiling;
      if (signal.aborted) return;
      const fit = () => {
        const width = Math.min(1200, Math.round(canvas.parentElement.clientWidth * Math.min(devicePixelRatio, 1.5)));
        if (width === canvas.width && lastPose !== undefined) return;
        assembly.renderer.setSize(width, Math.round(width * 0.8), false);
        lastPose = undefined;
        draw();
      };
      fit();
      canvas.hidden = false;
      resize = new ResizeObserver(fit);
      resize.observe(canvas.parentElement);
      const stops = [progress.on("change", draw), idle.on("change", draw)];
      unsubscribe = () => stops.forEach(end => end());
    })
    .catch(error => {
      if (signal.aborted) return;
      console.warn(vehicle.name + " 3D unavailable, showing stills.", error);
      stop();
    });
  return stop;
}
