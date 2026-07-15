import Box from "@mui/material/Box";
import type { GameStats } from "../../game/EventBus";

interface HUDProps {
  score: number;
  /**
   * Stats fed by the scene via EventBus "game-stats" — whatever this game
   * tracks (health/wave, movesLeft/combo, streak/round, …). The default below
   * renders EVERY emitted stat as a pill with an auto-generated label, so it
   * works for any genre. Customize labels/layout per game — but only display
   * stats the scene actually emits, or they will sit frozen.
   */
  stats?: GameStats;
  onPause: () => void;
}

const statPillSx = {
  background: "linear-gradient(180deg, rgba(68,49,36,0.88), rgba(28,20,16,0.82))",
  borderRadius: "50px",
  padding: "0.75cqh 2.4cqw",
  fontSize: "2.4cqh",
  fontWeight: 700,
  color: "#f8edd7",
  fontFamily: "Inter, system-ui, -apple-system, sans-serif",
  lineHeight: 1.2,
  border: "1px solid rgba(255, 232, 189, 0.16)",
  boxShadow: "0 10px 28px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.08)",
};

/** Default label: "movesLeft" → "Moves Left". Customize per game. */
function statLabel(key: string): string {
  const spaced = key.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function HUD({ score, stats = {}, onPause }: HUDProps) {
  const visibleStats = Object.entries(stats).filter(
    ([, value]) => value !== undefined && value !== null
  );

  return (
    <Box
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 5,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        padding: "2.5cqh 4cqw",
        paddingTop: "max(2.5cqh, env(safe-area-inset-top, 0px))",
      }}
    >
      {/* Story HUD */}
      <Box sx={{ display: "flex", gap: "1.5cqw", flexWrap: "wrap", maxWidth: "82%" }}>
        <Box
          sx={{
            ...statPillSx,
            fontSize: "2.5cqh",
            background:
              "linear-gradient(180deg, rgba(92,58,39,0.92), rgba(45,26,18,0.9))",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          Second Draft
        </Box>
        {!!score && (
          <Box
            sx={{
              ...statPillSx,
              fontSize: "3.2cqh",
              minWidth: "12cqw",
              textAlign: "center",
              color: "#ffe4ad",
            }}
          >
            {score}
          </Box>
        )}
        {visibleStats.map(([key, value]) => (
          <Box key={key} sx={{ ...statPillSx, backdropFilter: "blur(4px)" }}>
            {statLabel(key)} {value}
          </Box>
        ))}
      </Box>

      {/* Pause button */}
      <Box
        component="button"
        onClick={onPause}
        sx={{
          width: "7cqh",
          height: "7cqh",
          background: "linear-gradient(180deg, rgba(76,55,40,0.92), rgba(34,23,17,0.86))",
          borderRadius: "50%",
          border: "1px solid rgba(255, 236, 201, 0.18)",
          color: "rgba(255,244,222,0.82)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.2s ease",
          boxShadow: "0 10px 28px rgba(0,0,0,0.24), inset 0 1px 0 rgba(255,255,255,0.1)",
          "&:hover": {
            background:
              "linear-gradient(180deg, rgba(93,68,50,0.95), rgba(43,29,21,0.88))",
          },
          "&:active": {
            transform: "scale(0.92)",
          },
        }}
      >
        <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none">
          <rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" />
          <rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" />
        </svg>
      </Box>
    </Box>
  );
}
