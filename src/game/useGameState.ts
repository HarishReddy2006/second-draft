import { useCallback, useEffect, useRef, useState } from "react";
import { EventBus, type GameStats, type ManuscriptPayload } from "./EventBus";
import { GAME_INPUT_EVENT } from "../components/touch-overlay/types";

export type GameScreen = "loading" | "playing" | "paused" | "gameover";

export interface GameState {
  screen: GameScreen;
  score: number;
  loadingProgress: number;
  finalScore: number;
  ending: string;
  /** HUD stats fed by the scene via EventBus "game-stats" (shallow-merged). */
  stats: GameStats;
  manuscript: ManuscriptPayload | null;
}

export function useGameState() {
  const [state, setState] = useState<GameState>({
    // Default: boots straight into gameplay. `onLoadingCompleteHandler` below
    // only advances the screen when it is "loading", so this default — and any
    // "menu"/intro screen you set instead — is left untouched. The loading
    // plumbing is truly inert unless you opt in by starting at "loading".
    screen: "playing",
    score: 0,
    loadingProgress: 0,
    finalScore: 0,
    ending: "",
    stats: {},
    manuscript: null,
  });

  // Use a ref to access latest state inside the PAUSE listener without
  // re-subscribing on every state change.
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const onLoadingProgress = (progress: number) => {
      setState((s) => ({ ...s, loadingProgress: progress }));
    };

    const onLoadingCompleteHandler = () => {
      // Only advance FROM the loading screen. PreloaderScene emits
      // loading-complete as soon as its (possibly empty) load queue finishes —
      // which is immediate when no assets are queued. Guarding on "loading"
      // keeps that from clobbering a "menu"/intro screen (or any non-loading
      // state) the instant the game boots.
      setState((s) =>
        s.screen === "loading" ? { ...s, screen: "playing" } : s
      );
    };

    const onScoreUpdate = (score: number) => {
      setState((s) => ({ ...s, score }));
    };

    const onGamePaused = () => {
      setState((s) => ({ ...s, screen: "paused" }));
    };

    const onGameResumed = () => {
      setState((s) => ({ ...s, screen: "playing" }));
    };

    const onGameOver = ({
      score,
      ending,
    }: {
      score: number;
      ending?: string;
    }) => {
      setState((s) => ({
        ...s,
        screen: "gameover",
        finalScore: score,
        ending: ending ?? "",
      }));
    };

    const onManuscriptOpened = (payload: ManuscriptPayload) => {
      setState((s) => ({ ...s, manuscript: payload }));
    };

    const onManuscriptClosed = () => {
      setState((s) => ({ ...s, manuscript: null }));
    };

    // Scene → HUD stats channel: partial updates are shallow-merged, so the
    // scene emits only what changed (see GameStats in EventBus.ts).
    const onGameStats = (stats: GameStats) => {
      setState((s) => ({ ...s, stats: { ...s.stats, ...stats } }));
    };

    EventBus.on("loading-progress", onLoadingProgress);
    EventBus.onLoadingComplete(onLoadingCompleteHandler);
    EventBus.on("score-update", onScoreUpdate);
    EventBus.on("game-stats", onGameStats);
    EventBus.on("game-paused", onGamePaused);
    EventBus.on("game-resumed", onGameResumed);
    EventBus.on("game-over", onGameOver);
    EventBus.on("manuscript-opened", onManuscriptOpened);
    EventBus.on("manuscript-closed", onManuscriptClosed);

    // Listen for PAUSE action from TouchOverlay (keyboard ESC on desktop).
    // Toggles pause/resume depending on current screen state.
    const onPauseInput = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail.action !== "PAUSE" || detail.phase !== "down") return;
      const current = stateRef.current.screen;
      if (current === "playing") {
        EventBus.emit("pause-game");
      } else if (current === "paused") {
        EventBus.emit("resume-game");
      }
    };

    window.addEventListener(GAME_INPUT_EVENT, onPauseInput);

    return () => {
      EventBus.off("loading-progress", onLoadingProgress);
      EventBus.off("loading-complete", onLoadingCompleteHandler);
      EventBus.off("score-update", onScoreUpdate);
      EventBus.off("game-stats", onGameStats);
      EventBus.off("game-paused", onGamePaused);
      EventBus.off("game-resumed", onGameResumed);
      EventBus.off("game-over", onGameOver);
      EventBus.off("manuscript-opened", onManuscriptOpened);
      EventBus.off("manuscript-closed", onManuscriptClosed);
      window.removeEventListener(GAME_INPUT_EVENT, onPauseInput);
    };
  }, []);

  const pauseGame = useCallback(() => {
    EventBus.emit("pause-game");
  }, []);

  const resumeGame = useCallback(() => {
    EventBus.emit("resume-game");
  }, []);

  const restartGame = useCallback(() => {
    setState((s) => ({
      ...s,
      screen: "playing",
      score: 0,
      ending: "",
      stats: {},
      manuscript: null,
    }));
    EventBus.emit("restart-game");
  }, []);

  const chooseRewrite = useCallback((nodeId: string, optionId: string) => {
    EventBus.emit("choose-rewrite", { nodeId, optionId });
  }, []);

  const closeManuscript = useCallback(() => {
    EventBus.emit("manuscript-closed");
    EventBus.emit("resume-game");
  }, []);

  return {
    ...state,
    pauseGame,
    resumeGame,
    restartGame,
    chooseRewrite,
    closeManuscript,
  };
}
