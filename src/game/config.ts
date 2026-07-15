export const GAME_CONFIG = {
  world: {
    width: 720,
    height: 1280,
    margin: 48,
  },
  player: {
    moveSpeed: 220,
    radius: 20,
    startX: 118,
    startY: 930,
  },
  interaction: {
    distance: 96,
  },
  manuscript: {
    width: 72,
    height: 88,
  },
  levelOrder: ["forest", "watch", "citadel"] as const,
  storyNodeIds: [
    "forest.bridge",
    "forest.guard",
    "forest.path",
    "forest.river",
    "forest.signpost",
    "forest.campfire",
    "watch.gate",
    "watch.bell",
    "watch.vines",
    "watch.scribe",
    "watch.lantern",
    "watch.winches",
    "citadel.library",
    "citadel.mirror",
    "citadel.throne",
    "citadel.crowd",
    "citadel.banner",
    "citadel.storm",
    "citadel.ending",
    "citadel.epilogue",
  ] as const,
  endingThresholds: {
    kind: 5,
    cunning: 5,
    wonder: 5,
  },
} as const;

export type LevelId = (typeof GAME_CONFIG.levelOrder)[number];
export type StoryNodeId = (typeof GAME_CONFIG.storyNodeIds)[number];