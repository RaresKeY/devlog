// Historical names retain their project identity in cards, search, and filters.
const PROJECT_GROUPS = [
  ["3D Art", "3d-work"],
  ["AIA Tennis"],
  ["Asset Showcase Studio"],
  ["Charge Grid"],
  ["Charge Knights"],
  ["Code Review Simulator", "CRS", "Godot Asset Authoring"],
  ["Conventional Space Fleet"],
  ["Hallowmere"],
  ["Hold the Line"],
  ["Horizon Charge"],
  ["Horizon Charge II: Sunward", "horizon-charge-ii", "horizon-charge-2"],
  ["Incremental Framework", "incremental_framework", "Upgrade Loop", "Pebble Run"],
  ["Jev"],
  ["Material Atlas"],
  ["Plug & Prosper", "plug-charge", "Plug and Prosper"],
  ["Rogue Diner Coop"],
  ["Supper Guard"],
  ["The Hollow Signal"],
  ["Unnamed Card Game", "unnamed-game"],
  ["Wheat Sway Lab"],
  ["White Approach", "fog-mountain"],
  ["Who Put Sugar in the Sky?", "Odd Spark"],
  ["World State Simulator"],
];

const OTHER_PROJECTS = "Other Projects";
const PROJECT_FILTERS = [
  ["Code Review Simulator"],
  ["Conventional Space Fleet"],
  ["Plug & Prosper"],
  ["White Approach"],
  ["Games & Prototypes", "AIA Tennis", "Charge Grid", "Charge Knights", "Co-op Side Scroller",
    "Halloween game", "Hallowmere", "Hold the Line", "Horizon Charge", "Horizon Charge II: Sunward",
    "Incremental Framework", "Moon Sweepers", "Rogue Diner Coop", "Supper Guard", "The Hollow Signal",
    "The World", "Unnamed Card Game", "Who Put Sugar in the Sky?", "World State Simulator"],
  ["3D Art & Animation", "3D Art", "3D Asset Pipeline", "CAD Modeling", "Character Foundry",
    "Material Atlas", "Worn Office Chair"],
  ["Tools & Experiments", "Asset Showcase Studio", "Jev", "Texture Budget Lab", "Wheat Sway Lab"],
  [OTHER_PROJECTS],
];

function nameKey(value) {
  return value.normalize("NFKC").trim().toLowerCase().replace(/[\s_-]+/g, " ");
}

const projectsByName = new Map();
PROJECT_GROUPS.forEach((group) => {
  group.forEach((name) => projectsByName.set(nameKey(name), group));
});

const filtersByProject = new Map();
const filterOptions = PROJECT_FILTERS.map(([label, ...projects]) => {
  const key = nameKey(label);
  for (const project of [label, ...projects]) filtersByProject.set(nameKey(project), key);
  return [key, label];
});

export function displayProject(project) {
  const known = projectsByName.get(nameKey(project));
  if (known) return known[0];
  return project.trim().replace(/[-_]+/g, " ").replace(/\s+/g, " ");
}

export function projectKey(project) {
  return nameKey(displayProject(project));
}

export function projectSearchText(project) {
  return (projectsByName.get(nameKey(project)) || [project])
    .flatMap((name) => [name, nameKey(name), nameKey(name).replaceAll(" ", "-")])
    .join(" ");
}

export function projectFilterKey(project) {
  return filtersByProject.get(projectKey(project)) ?? nameKey(OTHER_PROJECTS);
}

export function projectOptions(posts) {
  const available = new Set(posts.map((post) => projectFilterKey(post.project)));
  return filterOptions.filter(([key]) => available.has(key));
}
