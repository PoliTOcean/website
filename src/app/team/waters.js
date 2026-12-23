// One entry per outing, oldest first. Files live in public/AboutUsAssets/tests.
// Images: any web format. Video: .mp4 in `src`, plus a `poster` image. `alt` says what is happening.
// `focus` is the CSS object-position that keeps the subject inside a narrow panel.
// An empty `src` shows a placeholder. Leave `date`, `vehicle` or `text` empty until confirmed.
const files = "/AboutUsAssets/tests/";

export const waters = [
  { id: "orfu", place: "Orfù", kind: "Lake", src: files + "orfu-eva.webp", focus: "50% 62%",
    alt: "EVA at the surface of a clear green lake, its yellow gripper pointing at the camera",
    date: "May 2025", vehicle: "EVA", text: "EVA’s test before the 2025 competition." },
  { id: "po", place: "Po", kind: "River", src: files + "po.webp", focus: "38% 60%",
    alt: "An inflatable boat with the team aboard, beside a brick bridge over the Po",
    date: "December 2025", vehicle: "Nereo", text: "A test with the river police of Turin." },
  { id: "avigliana-1", place: "Avigliana", kind: "Lake, first visit", src: files + "avigliana-dive.webp", focus: "32% 62%",
    alt: "Nereo sinking below the surface of a clear green lake, its yellow tether trailing behind",
    date: "April 2026", vehicle: "Nereo", text: "Nereo starting a dive." },
  { id: "liguria", place: "Liguria", kind: "Sea", src: files + "liguria-posidonia.webp", focus: "45% 50%",
    alt: "Long green blades of seagrass filling the view of Nereo’s camera",
    date: "May 2026", vehicle: "Nereo", text: "Posidonia seagrass 23 metres down, seen by Nereo." },
  { id: "avigliana-2", place: "Avigliana", kind: "Lake, second visit", src: files + "avigliana-dinghy.webp", focus: "75% 22%",
    alt: "Three team members in life jackets on a civil protection boat, heading out on the lake",
    date: "November 2026", vehicle: "Nereo", text: "A test with the civil protection divers of the Nucleo Sommozzatori Lorenzo Cravanzola." },
];
