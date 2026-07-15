/**
 * Jabali leaderboard — report earned points to the host page.
 *
 * This is the ONLY supported way to contribute to the platform leaderboard.
 * It posts a one-way message to the parent window; the Jabali platform owns all
 * storage, ranking, and display. There is no leaderboard to read back, and no
 * Nakama/backend client to install.
 *
 * Call it on MEANINGFUL events only — level complete, a new high score, or the
 * final game-over score — never every frame or every collision. Always call it
 * in ADDITION to updating the in-game HUD score.
 *
 * See get_plugin_help("ai.jabali.leaderboard") for the full rules.
 *
 * @example
 * import { reportPoints } from "./game/leaderboard"; // or from "./game"
 * reportPoints(finalScore); // on game over
 */
export function reportPoints(points: number): void {
  // Only positive, whole point values are meaningful.
  if (!Number.isInteger(points) || points <= 0) return;
  // No-op when the game is not embedded in a parent frame (e.g. local dev).
  if (typeof window === "undefined" || window.parent === window) return;
  window.parent.postMessage({ type: "fj:leaderboard", points }, "*");
}
