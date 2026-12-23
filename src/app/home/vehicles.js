// Plain data shared by the page, the live scene and render-flow.mjs.
export const vehicles = [
  {
    id: "nereo", name: "Nereo", model: "/models/NEREO_scroll.glb", detailModel: "/models/NEREO.glb", transforms: "/models/NEREO_transforms.json", zUp: false, side: -1,
    view: { from: [0, 0.12, 0.02], to: [0, 0.14, 0.2], near: 1.36, far: 3.3, lift: 0, exposure: 0.55 },
    parts: [
      { name: "Camera", node: "Tubo_elettronica_completo__Camera_frontale", label: [94, 6], touch: [14, -8],
        text: "Nereo has two exploreHD cameras by DeepWater Exploration. One looks ahead, the other looks down." },
      { name: "Ping1D altimeter", node: "Sonar_e_camera_inferiore__Ping_1D", label: [94, 94], touch: [-14, 20], near: 0.26,
        text: "A Ping1D by Blue Robotics. It times the echo of a sound pulse to measure how far Nereo is from the bottom." },
      { name: "Thrusters", node: "Propulsione__Motore_T200_5", label: [6, 50],
        text: "Eight T200 thrusters by Blue Robotics give us control over all six degrees of freedom. Nereo can move and rotate along every axis." },
      { name: "Flight controller", node: "Tubo_elettronica_completo__FC", label: [6, 6], still: "board-fc",
        text: "A custom board that we designed. It takes speed commands from the onboard Raspberry Pi and drives the eight thrusters." },
      { name: "Battery", node: "Batteria__Batteria", label: [94, 52], touch: [22, -14],
        text: "A lithium-ion pack by Blue Robotics: 14.8 V, 18 Ah, 4S6P. It has a tube of its own, separate from the electronics." },
    ],
    // render-flow.mjs draws every board with `node`. A `hidden` board stays off the page.
    boards: [
      { id: "fc", back: "fcback", name: "Flight controller", node: "Tubo_elettronica_completo__FC", text: "Takes speed commands from the onboard Raspberry Pi and drives Nereo’s eight thrusters." },
    ],
  },
  {
    id: "eva", name: "EVA", model: "/models/EVA_scroll.glb", detailModel: "/models/EVA.glb", transforms: "/models/EVA_transforms.json", zUp: true, side: 1,
    view: { from: [0.098, 0.25, 0.27], to: [0.098, 0.41, 0.3], near: 1.5, far: 3.05, lift: 0.055, exposure: 0.7 },
    parts: [
      { name: "Camera", node: "exploreHD-2", label: [2, 38], near: 0.3,
        text: "Four cameras let us see around the robot. Three are exploreHD by DeepWater Exploration, the fourth is custom." },
      { name: "Gripper", node: "Braccio - ok-1", label: [2, 74],
        text: "We built this arm ourselves. From the surface, the pilot guides the gripper into position and closes the jaws around an object." },
      { name: "Thrusters", node: "Assieme telaio-3/Assieme motore e coprimotore-4", label: [98, 34], near: 0.36,
        text: "T200 thrusters by Blue Robotics give us control over all six degrees of freedom. A protective shroud surrounds each propeller." },
    ],
    boards: [
      { id: "main", hidden: true, name: "Main board", node: "Assieme scatola-1/Nucleo_shield_v1.2-1", size: "143 × 78 mm",
        text: "Holds the microcontroller module. Optocouplers isolate its signals from the rest of the vehicle." },
      { id: "arm", hidden: true, name: "Arm board", node: "Assieme scatola-1/ARM 1.5-1", size: "78 × 50 mm",
        text: "Drives the gripper arm." },
      { id: "power", hidden: true, name: "Power board", size: "163 × 133 mm", text: "Distributes power inside the electronics box." },
      { id: "sensors", hidden: true, name: "Sensor board", text: "Connects EVA’s sensors." },
    ],
  },
];

// Drawn with kicad-cli from the KiCad project, see README.md.
export const nextBoards = [
  { id: "power", name: "Power board", back: "powerback",
    text: "Turns a 48 V supply into 12 V, 5 V and 3.3 V. The two large 12 V converters sit on the back.", note: "Three of the converters are simplified models, drawn from their datasheets." },
];
