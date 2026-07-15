import { Scene } from "phaser";

export class TitleScene extends Scene {
  constructor() {
    super("TitleScene");
  }

  create() {
    const { width, height } = this.scale;

    // -------------------------------------------------
    // Background
    // -------------------------------------------------

    const bg = this.add
      .image(width / 2, height / 2, "bg-forest")
      .setDisplaySize(width, height)
      .setAlpha(0.95);

    this.tweens.add({
      targets: bg,
      scale: 1.08,
      duration: 12000,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x000000,
      0.45
    );

    // -------------------------------------------------
    // Floating magical particles
    // -------------------------------------------------

    for (let i = 0; i < 35; i++) {
      const particle = this.add.circle(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height),
        Phaser.Math.Between(2, 5),
        0xfff2bf,
        0.5
      );

      this.tweens.add({
        targets: particle,
        y: particle.y - Phaser.Math.Between(80, 160),
        alpha: 0,
        duration: Phaser.Math.Between(3000, 6000),
        delay: Phaser.Math.Between(0, 3000),
        repeat: -1,
      });
    }

    // -------------------------------------------------
    // Title Glow
    // -------------------------------------------------

    const glow = this.add
      .text(width / 2, 210, "SECOND DRAFT", {
        fontFamily: "Georgia",
        fontSize: "68px",
        color: "#FFD87A",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setAlpha(0.25);

    const title = this.add
      .text(width / 2, 210, "SECOND DRAFT", {
        fontFamily: "Georgia",
        fontSize: "68px",
        color: "#FFF9E6",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setAlpha(0);

    this.tweens.add({
      targets: glow,
      alpha: 0.65,
      duration: 1300,
      yoyo: true,
      repeat: -1,
    });

    // -------------------------------------------------
    // Subtitle
    // -------------------------------------------------

    const subtitle = this.add
      .text(
        width / 2,
        305,
        "Rewrite Reality.\nLive the Consequences.",
        {
          fontFamily: "Georgia",
          fontSize: "26px",
          color: "#F5F5F5",
          align: "center",
        }
      )
      .setOrigin(0.5)
      .setAlpha(0);

    // -------------------------------------------------
    // Floating manuscript
    // -------------------------------------------------

    const manuscript = this.add
      .image(width / 2, 560, "manuscript")
      .setDisplaySize(140, 175);

    this.tweens.add({
      targets: manuscript,
      y: 540,
      angle: 6,
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // -------------------------------------------------
    // Press Start
    // -------------------------------------------------

    const startText = this.add
      .text(width / 2, 900, "PRESS ENTER OR CLICK TO START", {
        fontFamily: "Arial",
        fontSize: "30px",
        color: "#FFD87A",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: startText,
      alpha: 0.25,
      scale: 1.05,
      duration: 900,
      yoyo: true,
      repeat: -1,
    });

    // -------------------------------------------------
    // Credits
    // -------------------------------------------------

    this.add
      .text(
        width / 2,
        1160,
        "TEAM MARGINALIA\nSRM UNIVERSITY\nX-PLAY 2026",
        {
          fontFamily: "Arial",
          fontSize: "22px",
          color: "#D0D0D0",
          align: "center",
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    // -------------------------------------------------
    // Fade In
    // -------------------------------------------------

    this.cameras.main.fadeIn(1200);

    this.tweens.add({
      targets: [title, subtitle],
      alpha: 1,
      duration: 1800,
    });

    // -------------------------------------------------
    // Start Game
    // -------------------------------------------------

    const startGame = () => {
      this.input.enabled = false;

      this.cameras.main.fadeOut(900);

      this.cameras.main.once("camerafadeoutcomplete", () => {
        this.scene.start("GameScene");
      });
    };

    this.input.keyboard?.once("keydown-ENTER", startGame);

    this.input.once("pointerdown", startGame);
  }
}