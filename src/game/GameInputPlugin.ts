import {
  getGameInput,
  resetGameInput
} from "../components/Touch-Overlay/useGameInput";
/**
 * Auto-attaches the shared TouchOverlay input state to EVERY scene as
 * `this.gameInput` — no setup call needed inside scenes.
 *
 * Registered in src/game/main.ts under `plugins.scene` with
 * `mapping: "gameInput"`. Phaser injects this plugin instance onto each scene
 * after construction, so `this.gameInput.left / .actionA / .axis` is always
 * live in create() and update(). Do NOT remove the registration in main.ts —
 * player input relies on it.
 *
 * The getters below delegate to the single shared GameInputState (see
 * useGameInput.ts), so this instance reads exactly like that object.
 */
export class GameInputPlugin
  extends Phaser.Plugins.ScenePlugin
  implements GameInputState
{
  boot(): void {
    // Neutralize held inputs whenever the scene pauses so nothing "sticks"
    // through a pause/resume cycle.
    this.systems!.events.on(Phaser.Scenes.Events.PAUSE, resetGameInput);
  }

  get left(): boolean {
    return getGameInput().left;
  }
  get right(): boolean {
    return getGameInput().right;
  }
  get up(): boolean {
    return getGameInput().up;
  }
  get down(): boolean {
    return getGameInput().down;
  }
  get actionA(): boolean {
    return getGameInput().actionA;
  }
  get actionB(): boolean {
    return getGameInput().actionB;
  }
  get pause(): boolean {
    return getGameInput().pause;
  }
  get axis(): { x: number; y: number } {
    return getGameInput().axis;
  }
}

declare global {
  namespace Phaser {
    interface Scene {
      /**
       * Live player input (keyboard + touch), auto-attached to every scene by
       * GameInputPlugin. Read it directly in update() — no setup required:
       *
       *   if (this.gameInput.left) { ... }
       *   const ax = this.gameInput.axis.x; // touch joystick, -1..1
       */
      gameInput: GameInputState;
    }
  }
}
