import * as Phaser from "phaser";
import { BootScene, PreloaderScene, TitleScene, GameScene } from "./scenes";
import { GameInputPlugin } from "./GameInputPlugin";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  plugins: {
    scene: [
      { key: "GameInputPlugin", plugin: GameInputPlugin, mapping: "gameInput" },
    ],
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 720,
    height: 1280,
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scene: [
    BootScene,
    PreloaderScene,
    TitleScene,
    GameScene,
  ],
  transparent: true,
};

export function StartGame(parent: string | HTMLElement): Phaser.Game {
  return new Phaser.Game({ ...config, parent });
}