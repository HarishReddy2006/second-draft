import { useRef } from "react";
import { PhaserGame, GameRef } from "./game/PhaserGame";
import { useGameState } from "./game/useGameState";
import {
  LoadingScreen,
  HUD,
  PauseMenu,
  GameOver,
  ManuscriptOverlay,
} from "./components/game-ui";
import { TouchOverlay } from "./components/touch-overlay";

export default function App() {
  const gameRef = useRef<GameRef>(null);
  const {
    screen,
    score,
    stats,
    loadingProgress,
    finalScore,
    ending,
    manuscript,
    pauseGame,
    resumeGame,
    restartGame,
    chooseRewrite,
    closeManuscript,
  } = useGameState();

  return (
    <div className="app-container">
      {/* Game container - sized to fit viewport while maintaining 9:16 aspect ratio */}
      <div
        style={{
          position: "relative",
          width: "min(100vw, calc(100vh * 9 / 16))",
          height: "min(100vh, calc(100vw * 16 / 9))",
          maxWidth: "720px",
          maxHeight: "1280px",
          background:
            "radial-gradient(circle at top, rgba(168,123,78,0.28), transparent 26%), linear-gradient(180deg, #18110f 0%, #33211c 52%, #120d12 100%)",
          border: "1px solid rgba(255, 228, 186, 0.14)",
          borderRadius: "24px",
          overflow: "hidden",
          boxShadow:
            "0 28px 80px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.08), inset 0 0 0 10px rgba(26,18,15,0.55)",
          containerType: "size" as React.CSSProperties["containerType"],
        }}
      >
        {/* Phaser canvas — fallback gradient shows through transparent canvas */}
        <PhaserGame ref={gameRef} />

        {/* React UI layers - all positioned within canvas bounds */}
        {screen === "loading" && <LoadingScreen progress={loadingProgress} />}
        {screen === "playing" && (
          <>
            {/*
              HUD stats contract: every stat displayed here must be emitted by
              the scene via EventBus "game-stats" (useGameState merges it into
              `stats`). Displaying a stat nothing emits shows a frozen value.
            */}
            <HUD score={score} stats={stats} onPause={pauseGame} />
            {/*
              TouchOverlay renders on mobile only (hidden on desktop unless forceShow={true}).
              Default: joystick (move) + A button (jump/action) + B button (fire/attack).
              Customize props to match the game controls:
                - Most action games (platformers, run-and-gun, action-RPG): keep all defaults
                - Top-down / overhead games (no jump mechanic): showButtonA={false}
                - Tap-only games (auto-runners, rhythm, clicker): showJoystick={false} showButtonB={false}
              Update button labels via buttonALabel / buttonBLabel to match the game action.
            */}
            <TouchOverlay showButtonB={false} buttonALabel="E" />
          </>
        )}
        {screen === "paused" && <PauseMenu onResume={resumeGame} />}
        {screen === "gameover" && (
          <GameOver score={finalScore} ending={ending} onRestart={restartGame} />
        )}
        {manuscript && (
          <ManuscriptOverlay
            title={manuscript.title}
            sentence={manuscript.sentence}
            worldLabel={manuscript.worldLabel}
            choices={manuscript.choices}
            selectedChoiceId={manuscript.selectedChoiceId}
            onChoose={(optionId) => chooseRewrite(manuscript.nodeId, optionId)}
            onClose={closeManuscript}
          />
        )}
      </div>
    </div>
  );
}
