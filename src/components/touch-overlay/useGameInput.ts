import type { GameInputEvent } from "./types";
import { GAME_INPUT_EVENT } from "./types";

/**
 * Input state for Phaser scenes
 */
export interface GameInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  actionA: boolean;
  actionB: boolean;
  pause: boolean;
  axis: { x: number; y: number };
}

/**
 * Single shared input state for the whole game.
 *
 * ONE window listener (attached lazily below) updates this object from the
 * events TouchOverlay dispatches for both touch (mobile) and keyboard
 * (desktop). Every consumer — the GameInputPlugin that auto-attaches
 * `this.gameInput` to scenes, and the legacy `connectPhaserInput()` helper —
 * reads this same object, so they can never disagree.
 */
const sharedState: GameInputState = {
  left: false,
  right: false,
  up: false,
  down: false,
  actionA: false,
  actionB: false,
  pause: false,
  axis: { x: 0, y: 0 },
};

function handleInputEvent(e: Event): void {
  const event = (e as CustomEvent<GameInputEvent>).detail;

  switch (event.action) {
    case "MOVE":
      if (event.axis) sharedState.axis = event.axis;
      break;
    case "MOVE_LEFT":
      sharedState.left = event.phase === "down";
      break;
    case "MOVE_RIGHT":
      sharedState.right = event.phase === "down";
      break;
    case "MOVE_UP":
      sharedState.up = event.phase === "down";
      break;
    case "MOVE_DOWN":
      sharedState.down = event.phase === "down";
      break;
    case "ACTION_A":
      sharedState.actionA = event.phase === "down";
      break;
    case "ACTION_B":
      sharedState.actionB = event.phase === "down";
      break;
    case "PAUSE":
      sharedState.pause = event.phase === "down";
      break;
  }
}

let listening = false;

/** Attach the single window listener (idempotent, SSR-safe). */
function ensureListening(): void {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener(GAME_INPUT_EVENT, handleInputEvent);
}

/**
 * Resets all input to a neutral state. Called on scene pause so that inputs
 * held at the moment of pausing never bleed through when the game resumes.
 * TouchOverlay also flushes on unmount, but this acts as a belt-and-suspenders
 * safeguard for pauses triggered programmatically from within the scene itself.
 */
export function resetGameInput(): void {
  sharedState.left = false;
  sharedState.right = false;
  sharedState.up = false;
  sharedState.down = false;
  sharedState.actionA = false;
  sharedState.actionB = false;
  sharedState.pause = false;
  sharedState.axis = { x: 0, y: 0 };
}

/**
 * Returns the live shared input state, attaching the window listener on
 * first use. Prefer reading `this.gameInput` inside scenes — it is this same
 * object, auto-attached by GameInputPlugin (see src/game/GameInputPlugin.ts).
 */
export function getGameInput(): GameInputState {
  ensureListening();
  return sharedState;
}

/**
 * Legacy helper: scenes already have `this.gameInput` auto-attached by
 * GameInputPlugin (registered in src/game/main.ts) — you do NOT need to call
 * this. It remains for backwards compatibility and returns the same shared
 * state object, so `this.gameInput = connectPhaserInput(this)` is harmless.
 *
 * @example
 * ```typescript
 * // In update() — this.gameInput is already there, just read it:
 * this.player.setVelocityX(this.gameInput.axis.x * 400);
 * if (this.gameInput.actionA) this.player.setVelocityY(-600);
 * ```
 */
export function connectPhaserInput(scene: {
  events: { on: Function; once: Function; off: Function };
}): GameInputState {
  ensureListening();

  scene.events.on("pause", resetGameInput);

  // Use once() so this handler self-removes after firing, preventing
  // accumulation across scene restarts (each restart re-runs create()).
  scene.events.once("shutdown", () => {
    scene.events.off("pause", resetGameInput);
  });

  return sharedState;
}
