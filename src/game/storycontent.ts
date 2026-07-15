import type { LevelId, StoryNodeId } from "./config";
import type { StoryRunState } from "./storyState";

export interface RewriteOption {
  id: string;
  label: string;
  consequence: string;
  affinity: "kind" | "cunning" | "wonder";
}

export interface StoryNode {
  id: StoryNodeId;
  levelId: LevelId;
  title: string;
  sentence: string;
  objectLabel: string;
  worldLabel: string;
  position: { x: number; y: number };
  options: RewriteOption[];
  visibleWhen?: (state: StoryRunState) => boolean;
}

const hasChoice = (state: StoryRunState, nodeId: StoryNodeId) =>
  Boolean(state.selectedChoices[nodeId]);
const picked = (state: StoryRunState, nodeId: StoryNodeId, optionId: string) =>
  state.selectedChoices[nodeId] === optionId;

export const STORY_NODES: StoryNode[] = [
  {
    id: "forest.bridge",
    levelId: "forest",
    title: "Bridge Sentence",
    sentence: "The bridge is broken.",
    objectLabel: "Bridge Page",
    worldLabel: "The ravine crossing",
    position: { x: 172, y: 764 },
    options: [
      { id: "broken", label: "Leave it broken", consequence: "The crossing stays dangerous.", affinity: "cunning" },
      { id: "repaired", label: "Repair Bridge", consequence: "Wooden planks rebuild in a shimmer.", affinity: "kind" },
      { id: "ice", label: "Make it of ice", consequence: "A glittering frost bridge forms.", affinity: "wonder" },
    ],
  },
  {
    id: "forest.river",
    levelId: "forest",
    title: "River Sentence",
    sentence: "The river runs wild.",
    objectLabel: "River Page",
    worldLabel: "The river",
    position: { x: 318, y: 690 },
    visibleWhen: (state) => hasChoice(state, "forest.bridge"),
    options: [
      { id: "quiet", label: "Quiet the current", consequence: "The water softens into a calm ribbon.", affinity: "kind" },
      { id: "mist", label: "Turn it into mist", consequence: "The river becomes drifting fog.", affinity: "wonder" },
      { id: "diverted", label: "Divert it away", consequence: "The flow cuts a new channel.", affinity: "cunning" },
    ],
  },
  {
    id: "forest.guard",
    levelId: "forest",
    title: "Guard Sentence",
    sentence: "The guard notices movement.",
    objectLabel: "Guard Page",
    worldLabel: "The watchman",
    position: { x: 470, y: 772 },
    visibleWhen: (state) => hasChoice(state, "forest.bridge"),
    options: [
      { id: "asleep", label: "Guard is asleep", consequence: "His spear lowers and a snore escapes.", affinity: "cunning" },
      { id: "helping", label: "Guard helps villagers", consequence: "He waves people safely through.", affinity: "kind" },
      { id: "distracted", label: "Guard chases a phantom", consequence: "He stares at impossible lights.", affinity: "wonder" },
    ],
  },
  {
    id: "forest.path",
    levelId: "forest",
    title: "Path Sentence",
    sentence: "The forest path is overgrown.",
    objectLabel: "Path Page",
    worldLabel: "The thorn path",
    position: { x: 564, y: 914 },
    visibleWhen: (state) => hasChoice(state, "forest.river"),
    options: [
      { id: "clear", label: "Clear the path", consequence: "Roots withdraw and reveal a safe trail.", affinity: "kind" },
      { id: "hidden", label: "Hide it in illusion", consequence: "The path flickers between worlds.", affinity: "wonder" },
      { id: "shortcut", label: "Cut a shortcut", consequence: "A sharp hidden route opens.", affinity: "cunning" },
    ],
  },
  {
    id: "forest.signpost",
    levelId: "forest",
    title: "Signpost Sentence",
    sentence: "The signpost points nowhere.",
    objectLabel: "Signpost Page",
    worldLabel: "The old sign",
    position: { x: 164, y: 980 },
    visibleWhen: (state) => hasChoice(state, "forest.guard"),
    options: [
      { id: "village", label: "Point to the village", consequence: "Lost travelers regain hope.", affinity: "kind" },
      { id: "vault", label: "Point to the vault", consequence: "A hidden cache is implied nearby.", affinity: "cunning" },
      { id: "stars", label: "Point to the stars", consequence: "The wood aligns with constellations.", affinity: "wonder" },
    ],
  },
  {
    id: "forest.campfire",
    levelId: "forest",
    title: "Campfire Sentence",
    sentence: "The campfire burns low.",
    objectLabel: "Campfire Page",
    worldLabel: "The travelers' fire",
    position: { x: 314, y: 1008 },
    visibleWhen: (state) => hasChoice(state, "forest.signpost"),
    options: [
      { id: "warm", label: "Make it warm", consequence: "Villagers gather and share food.", affinity: "kind" },
      { id: "signal", label: "Make it a signal fire", consequence: "A coded plume rises toward the tower.", affinity: "cunning" },
      { id: "blue", label: "Make it burn blue", consequence: "Arcane sparks dance into the night.", affinity: "wonder" },
    ],
  },
  {
    id: "watch.gate",
    levelId: "watch",
    title: "Gate Sentence",
    sentence: "The watchtower gate is sealed.",
    objectLabel: "Gate Page",
    worldLabel: "The tower gate",
    position: { x: 188, y: 752 },
    options: [
      { id: "open", label: "Open the gate", consequence: "The bars unlace and slide aside.", affinity: "kind" },
      { id: "cracked", label: "Crack the lock", consequence: "The mechanism yields to precision.", affinity: "cunning" },
      { id: "moonlit", label: "Make it moonlight", consequence: "The gate becomes passable light.", affinity: "wonder" },
    ],
    visibleWhen: (state) => hasChoice(state, "forest.bridge"),
  },
  {
    id: "watch.bell",
    levelId: "watch",
    title: "Bell Sentence",
    sentence: "The warning bell rings.",
    objectLabel: "Bell Page",
    worldLabel: "The bell rope",
    position: { x: 352, y: 686 },
    visibleWhen: (state) => hasChoice(state, "watch.gate"),
    options: [
      { id: "silent", label: "Silence the bell", consequence: "The courtyard exhales in relief.", affinity: "cunning" },
      { id: "festival", label: "Turn it into a festival bell", consequence: "The guard posts turn celebratory.", affinity: "kind" },
      { id: "echo", label: "Turn it into an echo bell", consequence: "Its tone opens hidden chambers.", affinity: "wonder" },
    ],
  },
  {
    id: "watch.vines",
    levelId: "watch",
    title: "Vine Sentence",
    sentence: "Vines choke the stair.",
    objectLabel: "Vine Page",
    worldLabel: "The stairwell",
    position: { x: 528, y: 740 },
    visibleWhen: (state) => hasChoice(state, "watch.bell"),
    options: [
      { id: "bloom", label: "Make them bloom", consequence: "Flowers mark each step upward.", affinity: "kind" },
      { id: "knotted", label: "Knot them into a ladder", consequence: "The vines become a useful rig.", affinity: "cunning" },
      { id: "glass", label: "Turn them to glass", consequence: "The climb gleams like frozen light.", affinity: "wonder" },
    ],
  },
  {
    id: "watch.scribe",
    levelId: "watch",
    title: "Scribe Sentence",
    sentence: "The tower scribe has lost the map.",
    objectLabel: "Scribe Page",
    worldLabel: "The anxious scribe",
    position: { x: 164, y: 938 },
    visibleWhen: (state) => hasChoice(state, "watch.gate"),
    options: [
      { id: "found", label: "He finds the map", consequence: "He offers a grateful shortcut.", affinity: "kind" },
      { id: "forged", label: "He forges a better map", consequence: "A riskier but faster route appears.", affinity: "cunning" },
      { id: "living", label: "The map is alive", consequence: "It rearranges corridors while glowing.", affinity: "wonder" },
    ],
  },
  {
    id: "watch.lantern",
    levelId: "watch",
    title: "Lantern Sentence",
    sentence: "The lantern room is dark.",
    objectLabel: "Lantern Page",
    worldLabel: "The lantern room",
    position: { x: 324, y: 1018 },
    visibleWhen: (state) => hasChoice(state, "watch.scribe"),
    options: [
      { id: "lit", label: "Light the room", consequence: "Safe pathways appear in the rafters.", affinity: "kind" },
      { id: "coded", label: "Make it signal in code", consequence: "A hidden winch unlocks below.", affinity: "cunning" },
      { id: "starlit", label: "Fill it with starlight", consequence: "Constellations sketch a secret route.", affinity: "wonder" },
    ],
  },
  {
    id: "watch.winches",
    levelId: "watch",
    title: "Winch Sentence",
    sentence: "The bridge winches are rusted.",
    objectLabel: "Winch Page",
    worldLabel: "The tower machinery",
    position: { x: 540, y: 962 },
    visibleWhen: (state) => hasChoice(state, "watch.lantern"),
    options: [
      { id: "oiled", label: "Oil the gears", consequence: "The final bridge lowers smoothly.", affinity: "kind" },
      { id: "rewired", label: "Rewire the gears", consequence: "The mechanism obeys only you.", affinity: "cunning" },
      { id: "sung", label: "Make them sing open", consequence: "Music pulls the bridge into place.", affinity: "wonder" },
    ],
  },
  {
    id: "citadel.library",
    levelId: "citadel",
    title: "Library Sentence",
    sentence: "The library doors are barred.",
    objectLabel: "Library Page",
    worldLabel: "The archive doors",
    position: { x: 186, y: 758 },
    options: [
      { id: "welcoming", label: "Make them welcoming", consequence: "Scholars stream in beside you.", affinity: "kind" },
      { id: "secret", label: "Make them secret", consequence: "A hidden side entrance opens.", affinity: "cunning" },
      { id: "weightless", label: "Make them weightless", consequence: "The doors drift apart like paper.", affinity: "wonder" },
    ],
  },
  {
    id: "citadel.mirror",
    levelId: "citadel",
    title: "Mirror Sentence",
    sentence: "The mirror tells only one truth.",
    objectLabel: "Mirror Page",
    worldLabel: "The truth mirror",
    position: { x: 350, y: 674 },
    visibleWhen: (state) => hasChoice(state, "citadel.library"),
    options: [
      { id: "many", label: "Let it tell many truths", consequence: "People see one another more clearly.", affinity: "kind" },
      { id: "hidden", label: "Let it hide one truth", consequence: "A strategic secret remains yours.", affinity: "cunning" },
      { id: "future", label: "Let it show possible futures", consequence: "Impossible pathways bloom.", affinity: "wonder" },
    ],
  },
  {
    id: "citadel.throne",
    levelId: "citadel",
    title: "Throne Sentence",
    sentence: "The throne room awaits a ruler.",
    objectLabel: "Throne Page",
    worldLabel: "The throne room",
    position: { x: 536, y: 742 },
    visibleWhen: (state) => hasChoice(state, "citadel.mirror"),
    options: [
      { id: "council", label: "It awaits a council", consequence: "Power spreads across many hands.", affinity: "kind" },
      { id: "scribe", label: "It awaits a scribe", consequence: "The sharpest storyteller takes command.", affinity: "cunning" },
      { id: "noone", label: "It awaits no one", consequence: "The room dissolves into possibility.", affinity: "wonder" },
    ],
  },
  {
    id: "citadel.crowd",
    levelId: "citadel",
    title: "Crowd Sentence",
    sentence: "The crowd waits in silence.",
    objectLabel: "Crowd Page",
    worldLabel: "The assembled citizens",
    position: { x: 176, y: 962 },
    visibleWhen: (state) => hasChoice(state, "citadel.throne"),
    options: [
      { id: "cheer", label: "They cheer together", consequence: "A generous ending grows louder.", affinity: "kind" },
      { id: "whisper", label: "They whisper plans", consequence: "Strategy overtakes ceremony.", affinity: "cunning" },
      { id: "sing", label: "They sing in harmony", consequence: "Magic answers back from the stones.", affinity: "wonder" },
    ],
  },
  {
    id: "citadel.banner",
    levelId: "citadel",
    title: "Banner Sentence",
    sentence: "The banner is torn.",
    objectLabel: "Banner Page",
    worldLabel: "The royal banner",
    position: { x: 344, y: 1024 },
    visibleWhen: (state) => hasChoice(state, "citadel.crowd"),
    options: [
      { id: "mended", label: "Mend the banner", consequence: "The kingdom remembers its people.", affinity: "kind" },
      { id: "rewritten", label: "Rewrite the emblem", consequence: "A sharper creed takes hold.", affinity: "cunning" },
      { id: "constellation", label: "Turn it to a constellation", consequence: "The banner becomes a living omen.", affinity: "wonder" },
    ],
  },
  {
    id: "citadel.storm",
    levelId: "citadel",
    title: "Storm Sentence",
    sentence: "A storm gathers over the citadel.",
    objectLabel: "Storm Page",
    worldLabel: "The final sky",
    position: { x: 530, y: 956 },
    visibleWhen: (state) => hasChoice(state, "citadel.banner"),
    options: [
      { id: "clear", label: "Clear the storm", consequence: "Dawn returns to the realm.", affinity: "kind" },
      { id: "aim", label: "Aim the storm elsewhere", consequence: "You redirect fate with precision.", affinity: "cunning" },
      { id: "singing", label: "Make the storm sing", consequence: "The ending blooms into wonder.", affinity: "wonder" },
    ],
  },
  {
    id: "citadel.ending",
    levelId: "citadel",
    title: "Final Sentence",
    sentence: "The story chooses an ending.",
    objectLabel: "Final Page",
    worldLabel: "The last page",
    position: { x: 360, y: 854 },
    visibleWhen: (state) => hasChoice(state, "citadel.storm"),
    options: [
      { id: "accept", label: "Accept what you've written", consequence: "Your path becomes canon.", affinity: "kind" },
      { id: "edit", label: "Sharpen the final draft", consequence: "The ending bends around intent.", affinity: "cunning" },
      { id: "open", label: "Leave the ending open", consequence: "Reality keeps one miracle unwritten.", affinity: "wonder" },
    ],
  },
  {
    id: "citadel.epilogue",
    levelId: "citadel",
    title: "Epilogue Sentence",
    sentence: "The epilogue is blank.",
    objectLabel: "Epilogue Page",
    worldLabel: "The epilogue page",
    position: { x: 604, y: 836 },
    visibleWhen: (state) => hasChoice(state, "citadel.ending"),
    options: [
      { id: "share", label: "Share it with the realm", consequence: "The ending belongs to everyone.", affinity: "kind" },
      { id: "seal", label: "Seal it in the archive", consequence: "The realm survives on careful edits.", affinity: "cunning" },
      { id: "scatter", label: "Scatter it to the stars", consequence: "The tale escapes the page forever.", affinity: "wonder" },
    ],
  },
];

export const LEVEL_EXIT_REQUIREMENTS: Record<LevelId, StoryNodeId[]> = {
  forest: [
    "forest.bridge",
    "forest.river",
    "forest.guard",
    "forest.path",
    "forest.signpost",
    "forest.campfire",
  ],
  watch: [
    "watch.gate",
    "watch.bell",
    "watch.vines",
    "watch.scribe",
    "watch.lantern",
    "watch.winches",
  ],
  citadel: [
    "citadel.library",
    "citadel.mirror",
    "citadel.throne",
    "citadel.crowd",
    "citadel.banner",
    "citadel.storm",
    "citadel.ending",
    "citadel.epilogue",
  ],
};

export function getLevelNodes(levelId: LevelId, state: StoryRunState) {
  return STORY_NODES.filter(
    (node) => node.levelId === levelId && (!node.visibleWhen || node.visibleWhen(state))
  );
}

export function isLevelComplete(levelId: LevelId, state: StoryRunState) {
  return LEVEL_EXIT_REQUIREMENTS[levelId].every((nodeId) => hasChoice(state, nodeId));
}