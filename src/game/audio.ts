/**
 * Minimal, browser-safe audio helper.
 *
 * Browsers block audio until the user interacts with the page, and Phaser's own
 * audio system is intentionally NOT used here — plain `HTMLAudioElement` is the
 * most reliable choice across the Sandpack/iframe preview and published builds.
 *
 * This helper:
 *  - lets you register sounds up-front (preloaded, not played),
 *  - unlocks playback on the FIRST user gesture (pointer / key / touch),
 *  - plays a sound safely (clones one-shots so they can overlap; swallows the
 *    autoplay rejection so it never throws).
 *
 * Usage:
 *   import { registerSound, playSound, stopSound } from "./game/audio"; // or "./game"
 *   registerSound("jump", "sounds/jump.mp3");
 *   registerSound("music", "sounds/theme.mp3", { loop: true, volume: 0.5 });
 *   // later, from anywhere (collision, timer, game over):
 *   playSound("jump");
 */

const sounds = new Map<string, HTMLAudioElement>();
let unlocked = false;

/** Prime every registered sound once the page has a user gesture. */
function unlock(): void {
  if (unlocked) return;
  unlocked = true;
  sounds.forEach((audio) => {
    // A tiny play/pause primes the element so later play() calls are allowed.
    audio.play().then(
      () => {
        if (!audio.loop) {
          audio.pause();
          audio.currentTime = 0;
        }
      },
      () => {}
    );
  });
}

if (typeof window !== "undefined") {
  const onGesture = () => unlock();
  window.addEventListener("pointerdown", onGesture, { once: true });
  window.addEventListener("keydown", onGesture, { once: true });
  window.addEventListener("touchstart", onGesture, { once: true });
}

/** Register (preload) a sound under a key. Safe to call at module/scene load. */
export function registerSound(
  key: string,
  url: string,
  opts?: { loop?: boolean; volume?: number }
): void {
  const audio = new Audio(url);
  audio.preload = "auto";
  if (opts?.loop) audio.loop = true;
  if (typeof opts?.volume === "number") audio.volume = opts.volume;
  sounds.set(key, audio);
}

/** Play a registered sound. No-op (never throws) if missing or not yet unlocked. */
export function playSound(key: string): void {
  const base = sounds.get(key);
  if (!base) return;
  // One-shots are cloned so the same effect can overlap (e.g. rapid shots).
  // Looping sounds (music) reuse the original so they can be stopped later.
  const audio = base.loop ? base : (base.cloneNode() as HTMLAudioElement);
  audio.currentTime = 0;
  audio.play().catch(() => {});
}

/** Stop a looping / long sound (e.g. background music). */
export function stopSound(key: string): void {
  const audio = sounds.get(key);
  if (!audio) return;
  audio.pause();
  audio.currentTime = 0;
}
