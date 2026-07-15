import { Scene } from "phaser";
import { EventBus } from "../EventBus";

export class PreloaderScene extends Scene {
  constructor() {
    super("PreloaderScene");
  }

  preload() {
    this.load.on("progress", (value: number) => {
      EventBus.emit("loading-progress", value);
    });

    this.load.on("complete", () => {
      EventBus.emitLoadingComplete();
    });

    this.load.image("bg-forest", "images/second-draft-forest-bg.webp");
    this.load.image("bg-watch", "images/second-draft-watch-bg.webp");
    this.load.image("bg-citadel", "images/second-draft-citadel-bg.webp");
    this.load.image("player-hero", "images/second-draft-player.png");
    this.load.image("manuscript", "images/second-draft-manuscript.png");
    this.load.image("bridge-broken", "images/bridge-broken.png");
this.load.image("bridge-repaired", "images/bridge-repaired.png");
this.load.image("bridge-ice", "images/bridge-ice.png");

    // Background fill while loading
    const bg = this.add.graphics();
    bg.fillStyle(0x0a0005, 1);
    bg.fillRect(0, 0, this.scale.width, this.scale.height);
  }

  create() {
    EventBus.emit("scene-ready", this);

    this.scene.start("TitleScene");
  }
}