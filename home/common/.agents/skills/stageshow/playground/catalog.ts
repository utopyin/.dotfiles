// Built from SKILL.md's example tables: Gold under Scenes, Product studies
// under Real products, Specimen and reference sheets under Kit. Keep the
// names and notes in step with SKILL.md when either changes.
const curated = [
  {
    id: "static-card",
    kind: "Scene",
    name: "Static card",
    note: "Quiet hierarchy, a hard crop, one satellite, real words only on the selected customer, its neighbors and the total.",
  },
  {
    id: "dark-bento",
    kind: "Scene",
    name: "Dark card",
    note: "One signal said once; album art keeps it a music app.",
  },
  {
    id: "hero-demo",
    kind: "Scene",
    name: "Hero demo",
    note: "Five beats, named targets, an annotation, a terminal coming forward.",
  },
  {
    id: "payout-flow",
    kind: "Scene",
    name: "Payout flow",
    note: "Slow overlapping arrivals, reading time, a payoff that holds.",
  },
  {
    id: "choreography",
    kind: "Scene",
    name: "Changing markets",
    note: "Retained tracks, soft masks, dependent timing.",
  },
  {
    id: "ai-chat",
    kind: "Scene",
    name: "AI answer",
    note: "The question sent, Thinking, the answer streaming in with its height, sources last; no sparkles, no purple.",
  },
  {
    id: "ai-cards",
    kind: "Scene",
    name: "AI with cards",
    note: "A multiple-choice card answered and kept as the record, a card of options opening in the thread, booked from its own button.",
  },
  {
    id: "form-error",
    kind: "Scene",
    name: "Form validation",
    note: "An error on the field that caused it, cleared by fixing it, then the button confirms on itself.",
  },
  {
    id: "reorder",
    kind: "Scene",
    name: "Drag to reorder",
    note: "A row lifted by its grip, the others making room, dropped into place.",
  },
  {
    id: "chart-scrub",
    kind: "Scene",
    name: "Chart scrub",
    note: "A hairline and dot that follow the pointer, the headline value rolling to the day under it.",
  },
  {
    id: "table-edit",
    kind: "Scene",
    name: "Edit in a table",
    note: "A cell edited in place, then the total it feeds rolls a beat later.",
  },
  {
    id: "loading",
    kind: "Scene",
    name: "Loading to content",
    note: "A skeleton at the content's own geometry, rows resolving top to bottom, real chrome throughout.",
  },
  {
    id: "dark-hero",
    kind: "Scene",
    name: "Dark hero",
    note: "Depth from surface steps on black, one lit color, a status that changes on its own pill.",
  },
  {
    id: "presence",
    kind: "Scene",
    name: "Live collaborators",
    note: "Each person one color everywhere, names riding their cursors, work shown in the doc's own marks.",
  },
  {
    id: "subscriptions",
    kind: "Scene",
    name: "Subscription handoff",
    note: "A chip flies into a row, MRR rolls, a second scene is the reset.",
  },
  {
    id: "close-up",
    kind: "Scene",
    name: "Close-up",
    note: "One control at 1.4x with its window's chrome, the row whole, a large cursor to match.",
  },
  {
    id: "many-of-one",
    kind: "Scene",
    name: "Many of one",
    note: "A grid of one thing off every edge, one tile in focus by depth, the only one with words.",
  },
  {
    id: "fade-crop",
    kind: "Scene",
    name: "Fade crop",
    note: "A window fading out at its foot, over filler, instead of running off an edge.",
  },
  {
    id: "panel-annotation",
    kind: "Scene",
    name: "Panel over product",
    note: "A settings panel over the product's margin, one leader from the setting to what it changed.",
  },
  {
    id: "overlap",
    kind: "Scene",
    name: "Overlapping windows",
    note: "A card in front of a window, its edge on the window's sidebar line.",
  },
  {
    id: "stacked-cards",
    kind: "Scene",
    name: "Stacked cards",
    note: "Two components at one width, a small gap, the lower one off the bottom.",
  },
  {
    id: "opposite-corners",
    kind: "Scene",
    name: "Opposite corners",
    note: "A bento tile: copy bottom-left, the product hung from the top-right corner.",
  },
  {
    id: "tilted-stack",
    kind: "Scene",
    name: "Tilted stack",
    note: "A loose pile of paper, small alternating angles, only the top card has words.",
  },
  {
    id: "corner-chip",
    kind: "Scene",
    name: "Corner chip",
    note: "A small chip centered on a window's corner, half outside.",
  },
  {
    id: "monochrome",
    kind: "Scene",
    name: "Monochrome",
    note: "Other companies' products in a row, grayscale, faded at the foot.",
  },
  {
    id: "window-row",
    kind: "Scene",
    name: "Row of windows",
    note: "Sessions side by side at one height: focus by depth, neighbors cut by the stage, only filler cropped.",
  },
  {
    id: "device-pair",
    kind: "Scene",
    name: "Window and phone",
    note: "A dashboard and a lock screen telling one event; the phone straddles over margin, never over the figure.",
  },
  {
    id: "story",
    kind: "Scene",
    name: "Invoice story",
    note: "An invoice, a plan, a connector, rolling totals.",
  },
  {
    id: "calendar",
    kind: "Scene",
    name: "Calendar drag",
    note: "A populated week, one focal event, a measured pickup.",
  },
  {
    id: "freeform-drag",
    kind: "Scene",
    name: "Drag and drop",
    note: "Grab offset, a measured grid, a drop slot that snaps.",
  },
  {
    id: "phone-touch",
    kind: "Scene",
    name: "Card expansion",
    note: "A card opens into its screen as one object, and the loop folds back.",
  },
  {
    id: "dynamic-island",
    kind: "Scene",
    name: "Dynamic Island",
    note: "One black shape, its content a separate layer.",
  },
  {
    id: "messages",
    kind: "Scene",
    name: "Messages",
    note: "Composer, typing, receipts, a bubble's lifetime.",
  },
  {
    id: "cursors",
    kind: "Specimen",
    name: "Cursor kinds",
    note: "Cursor kinds and direct feedback across common interactions.",
  },
  {
    id: "cursor-morph",
    kind: "Morph",
    name: "Cursor morph",
    note: "One outline becomes four cursor styles. Position, press feedback, and shape share the same stage.",
  },
  {
    id: "cursor-resize",
    kind: "Scene",
    name: "Resize cursors",
    note: "Resize edges and corners, the cursor changing kind as it crosses them.",
  },
  {
    id: "annotations",
    kind: "Scene",
    name: "Annotations and lines",
    note: "Leaders, dimensions, flows and a moving target.",
  },
  {
    id: "bento",
    kind: "Scene",
    name: "Feature grid",
    note: "One hero, one window, a stat, an object, a diagram.",
  },
  {
    id: "ruled-bento",
    kind: "Scene",
    name: "Technical grid",
    note: "Shared rules and technical imagery.",
  },
  {
    id: "staggered-bento",
    kind: "Scene",
    name: "Consumer grid",
    note: "Offset tiles, graphic art, physical objects.",
  },
  {
    id: "hero-grid",
    kind: "Scene",
    name: "Hero grid",
    note: "Different grounds and materials composed as one picture.",
  },
  {
    id: "upload",
    kind: "Scene",
    name: "Upload",
    note: "A file dragged in from the desktop, an upload row with progress that settles as a file row.",
  },
  {
    id: "share",
    kind: "Scene",
    name: "Share",
    note: "A share popover over a document: an email becomes a chip, a role menu, a person added to the list.",
  },
  {
    id: "swipe",
    kind: "Scene",
    name: "Swipe",
    note: "A phone swipe to archive: press, swipe, a throw at the finger's speed, the gap closes.",
  },
  {
    id: "contrasts",
    kind: "Teaching",
    name: "Comparisons",
    note: "Paired studies of motion, framing, hierarchy and restraint. Choose a principle to inspect.",
  },
] as const;

const products = [
  ["figma", "Figma", "Canvas selection, a color picker, a second cursor."],
  ["linear", "Linear", "Command menu and assignment."],
  ["slack", "Slack", "Messages, a reaction, a thread reply."],
  [
    "raycast",
    "Raycast",
    "Search and clipboard history over a blurred desktop.",
  ],
  [
    "finder",
    "Finder",
    "Quick Look over a file list; a file moved into a folder; the same window in frosted glass.",
  ],
  [
    "finder-glass",
    "Finder · glass",
    "Quick Look over a file list; a file moved into a folder; the same window in frosted glass.",
  ],
  ["spotify", "Spotify", "A dark desktop app with album art."],
  ["notion", "Notion", "A slash command; a comment and its reply."],
  ["google-docs", "Google Docs", "A slash command; a comment and its reply."],
  ["gmail", "Gmail", "Hover actions, archive, an undo toast."],
  [
    "google-calendar",
    "Google Calendar",
    "Drag to create an event, the quick-create popup.",
  ],
  ["powerpoint", "PowerPoint", "Slide editing; AutoSum and a chart."],
  ["excel", "Excel", "Slide editing; AutoSum and a chart."],
  ["wikipedia", "Wikipedia", "Search suggestions in a browser."],
  ["telegram", "Telegram", "Native chat apps on an iPhone."],
  ["imessage", "iMessage", "Native chat apps on an iPhone."],
].map(([id, name, note]) => ({
  group: "Real products",
  id,
  kind: "Product",
  name,
  note,
}));

const specimens = [
  [
    "backgrounds",
    "Backgrounds",
    "One interface over twenty grounds: colorful gradients, light, linework and material.",
  ],
  [
    "looks",
    "Visual styles",
    "Type, shape and color working together. Treat the kit defaults as a starting point.",
  ],
  [
    "brand-marks",
    "Brand marks",
    "Common payment, app, bank and crypto marks, with original artwork on light and dark surfaces.",
  ],
  [
    "chrome",
    "Window chrome",
    "Twelve window frames, including glass with an inset page, card, hairline and native browser variants.",
  ],
  ["phones", "Phones", "Every phone frame in the kit."],
  [
    "controls",
    "Controls",
    "Field, Segmented, Toggle, Tabs, Code, Chart, Slot, Scroll and a Camera push-in.",
  ],
  [
    "parts",
    "Parts",
    "States, Check, Meter, Stream, Connector arrows, Popover and Menu, the satellite lock screen.",
  ],
  [
    "buttons",
    "Buttons",
    "Every Button variant and size, labels that change width beside neighbors, an icon that arrives later.",
  ],
  [
    "cards",
    "Cards",
    "Card padding and nested radius, Divider in a card and a toolbar, Kbd shortcuts.",
  ],
  [
    "kit-extras",
    "Kit extras",
    "Chip, Swap, Avatar rings, Meter tones, Menu hover, Expand, solid glyphs, BrandMark.",
  ],
  ["glass", "Glass", "The glass theme on a window, a chip and a popover."],
].map(([id, name, note]) => ({
  group: "Kit",
  id,
  kind: "Reference",
  name,
  note,
}));

// A new example directory shows up at the end of Kit until it is listed above.
// Vite updates this glob when a file is added; no restart needed.
const listed = new Set<string>(
  [...curated, ...products, ...specimens].map((example) => example.id)
);
const extra = Object.keys(import.meta.glob("../examples/*/index.tsx"))
  .map((path) => path.split("/").at(-2)!)
  .filter((id) => !listed.has(id))
  .toSorted()
  .map((id) => ({
    group: "Kit",
    id,
    kind: "Reference",
    name: id
      .split("-")
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(" "),
    note: "A new example, not yet listed in the catalog.",
  }));
export const examples = [
  ...curated.map((example) => ({
    ...example,
    group: example.id === "contrasts" ? "Comparisons" : "Scenes",
  })),
  ...products,
  ...specimens,
  ...extra,
];
export const groups = ["Scenes", "Real products", "Comparisons", "Kit"];
