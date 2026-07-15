/**
 * Typed event bus for Phaser ↔ React communication.
 *
 * Phaser → React events are emitted from scene lifecycle hooks and
 * game logic. React → Phaser events are emitted from UI components
 * and hooks.
 */
/**
 * Extensible stat bag for the HUD — whatever THIS game tracks. It is fully
 * genre-agnostic: a shooter might emit `{ health: 3, wave: 2 }`, a match-3
 * `{ movesLeft: 12, combo: 4 }`, a trivia game `{ streak: 5, round: 2 }`.
 *
 * The scene emits `game-stats` with ONLY the fields that changed — they are
 * shallow-merged into `useGameState`'s `stats`, which `App.tsx` passes to
 * `HUD` (the default HUD renders every emitted stat automatically; customize
 * labels per game). Emit on change (a move consumed, damage taken, a second
 * elapsing), never on every frame. Every stat the HUD displays must be fed
 * through this event.
 */
export type GameStats = Record<string, number | string>;

export interface ManuscriptPayload {
  nodeId: string;
  title: string;
  sentence: string;
  worldLabel: string;
  selectedChoiceId?: string;
  choices: Array<{
    id: string;
    label: string;
    consequence: string;
  }>;
}

export type GameEvents = {
  // ── Phaser → React ───────────────────────────────────────
  "scene-ready": (scene: Phaser.Scene) => void;
  "loading-progress": (progress: number) => void;
  "loading-complete": () => void;
  "score-update": (score: number) => void;
  "game-stats": (stats: GameStats) => void;
  "game-over": (data: { score: number; ending?: string }) => void;
  "game-paused": () => void;
  "game-resumed": () => void;
  "manuscript-opened": (payload: ManuscriptPayload) => void;
  "manuscript-closed": () => void;

  // ── React → Phaser ───────────────────────────────────────
  "pause-game": () => void;
  "resume-game": () => void;
  "restart-game": () => void;
  "choose-rewrite": (data: { nodeId: string; optionId: string }) => void;
};

/* ── Stub Phaser types so the template compiles outside Sandpack ─ */
declare global {
  namespace Phaser {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface Scene {}
  }
}

/**
 * Lightweight browser-safe event emitter.
 *
 * Replaces Node.js `EventEmitter` which cannot be bundled by Vite for
 * browser targets.  Only the three methods actually used (`on`, `off`,
 * `emit`) are implemented. Like Phaser's emitter, `on`/`off` accept an
 * optional context so the familiar `on(event, this.handler, this)` form
 * works and `off` can match it.
 */
interface EventListenerEntry {
  fn: Function;
  ctx: unknown;
}

class SimpleEmitter {
  private readonly listeners = new Map<string, EventListenerEntry[]>();

  on(event: string, callback: Function, context?: unknown): void {
    let list = this.listeners.get(event);
    if (!list) {
      list = [];
      this.listeners.set(event, list);
    }
    // Registering the same callback + context twice is a no-op.
    if (!list.some((l) => l.fn === callback && l.ctx === context)) {
      list.push({ fn: callback, ctx: context });
    }
  }

  off(event: string, callback: Function, context?: unknown): void {
    const list = this.listeners.get(event);
    if (!list) return;
    // EventEmitter3 semantics: without a context, remove every entry for this
    // callback; with a context, only remove entries bound to that context.
    this.listeners.set(
      event,
      list.filter(
        (l) => l.fn !== callback || (context !== undefined && l.ctx !== context)
      )
    );
  }

  emit(event: string, ...args: unknown[]): void {
    const list = this.listeners.get(event);
    if (!list) return;
    // Iterate a copy so handlers that subscribe/unsubscribe mid-emit are safe.
    [...list].forEach((l) => l.fn.apply(l.ctx, args));
  }
}

const emitter = new SimpleEmitter();

/**
 * Central event bus for game ↔ UI communication.
 *
 * Provides typed `on` / `off` / `emit` helpers so that event names
 * and handler signatures are always in sync across the React and
 * Phaser layers. The optional `context` mirrors Phaser's emitter API:
 * `EventBus.on("pause-game", this.handlePause, this)` is valid — pass the
 * same context to `off` (or omit it) to unsubscribe.
 */
export const EventBus = {
  on<K extends keyof GameEvents>(
    event: K,
    callback: GameEvents[K],
    context?: unknown
  ) {
    emitter.on(event, callback, context);
  },

  off<K extends keyof GameEvents>(
    event: K,
    callback: GameEvents[K],
    context?: unknown
  ) {
    emitter.off(event, callback, context);
  },

  emit<K extends keyof GameEvents>(
    event: K,
    ...args: Parameters<GameEvents[K]>
  ) {
    emitter.emit(event, ...args);
  },

  /* ── Sticky loading-complete flag ──────────────────────────
   *
   * Phaser may fire `loading-complete` before React's `useEffect`
   * has subscribed. We persist the signal so `useGameState` can
   * read it on mount.
   */
  _loadingComplete: false as boolean,

  emitLoadingComplete() {
    this._loadingComplete = true;
    this.emit("loading-complete");
  },

  onLoadingComplete(cb: () => void) {
    if (this._loadingComplete) {
      cb();
    } else {
      this.on("loading-complete", cb);
    }
  },

  resetLoadingComplete() {
    this._loadingComplete = false;
  },
};
