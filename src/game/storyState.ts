import { GAME_CONFIG, type LevelId, type StoryNodeId } from "./config";

export interface StoryChoiceRecord {
  nodeId: StoryNodeId;
  selectedOptionId: string;
}

export interface StoryFlags {
  bridgeState: "broken" | "repaired" | "ice";
  guardMood: "watchful" | "asleep" | "helping" | "distracted";
  towerGateState: "closed" | "open" | "cracked" | "moonlit";
  endingsSeen: string[];
}

export interface StoryRunState {
  currentLevel: LevelId;
  visitedLevels: LevelId[];
  selectedChoices: Partial<Record<StoryNodeId, string>>;
  storyFlags: StoryFlags;
  affinities: {
    kind: number;
    cunning: number;
    wonder: number;
  };
  rewritesUsed: number;
  finalEnding: string | null;
}

const createInitialState = (): StoryRunState => ({
  currentLevel: GAME_CONFIG.levelOrder[0],
  visitedLevels: [GAME_CONFIG.levelOrder[0]],
  selectedChoices: {},
  storyFlags: {
    bridgeState: "broken",
    guardMood: "watchful",
    towerGateState: "closed",
    endingsSeen: [],
  },
  affinities: {
    kind: 0,
    cunning: 0,
    wonder: 0,
  },
  rewritesUsed: 0,
  finalEnding: null,
});

let runState: StoryRunState = createInitialState();

export function getRunState(): StoryRunState {
  return runState;
}

export function resetRunState(): StoryRunState {
  runState = createInitialState();
  return runState;
}

export function setCurrentLevel(levelId: LevelId): StoryRunState {
  runState = {
    ...runState,
    currentLevel: levelId,
    visitedLevels: runState.visitedLevels.includes(levelId)
      ? runState.visitedLevels
      : [...runState.visitedLevels, levelId],
  };
  return runState;
}

export function saveChoice(
  nodeId: StoryNodeId,
  selectedOptionId: string,
  affinity?: "kind" | "cunning" | "wonder"
): StoryRunState {
  const previousChoice = runState.selectedChoices[nodeId];
  const nextAffinities = { ...runState.affinities };
  if (!previousChoice && affinity) {
    nextAffinities[affinity] += 1;
  }
  runState = {
    ...runState,
    selectedChoices: {
      ...runState.selectedChoices,
      [nodeId]: selectedOptionId,
    },
    affinities: nextAffinities,
    rewritesUsed: previousChoice ? runState.rewritesUsed : runState.rewritesUsed + 1,
  };
  return runState;
}

export function setStoryFlags(
  flags: Partial<StoryRunState["storyFlags"]>
): StoryRunState {
  runState = {
    ...runState,
    storyFlags: {
      ...runState.storyFlags,
      ...flags,
    },
  };
  return runState;
}

export function setFinalEnding(ending: string): StoryRunState {
  runState = {
    ...runState,
    finalEnding: ending,
    storyFlags: {
      ...runState.storyFlags,
      endingsSeen: runState.storyFlags.endingsSeen.includes(ending)
        ? runState.storyFlags.endingsSeen
        : [...runState.storyFlags.endingsSeen, ending],
    },
  };
  return runState;
}