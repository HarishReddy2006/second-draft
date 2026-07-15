import * as Phaser from "phaser";
import { playSound, registerSound, stopSound } from "../audio";
import { EventBus, type ManuscriptPayload } from "../EventBus";
import { onShutdown } from "../helpers";
import { reportPoints } from "../leaderboard";
import { GAME_CONFIG, type LevelId } from "../config";
import {
  getRunState,
  resetRunState,
  saveChoice,
  setCurrentLevel,
  setFinalEnding,
  setStoryFlags,
} from "../storyState";
import { STORY_NODES, getLevelNodes, isLevelComplete } from "../storyContent";

interface RenderedNode {
  nodeId: string;
  zone: Phaser.GameObjects.Zone;
}

const LEVEL_ART_KEYS: Record<LevelId, string> = {
  forest: "bg-forest",
  watch: "bg-watch",
  citadel: "bg-citadel",
};

export class GameScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Image;
  private playerVelocity = new Phaser.Math.Vector2(0, 0);
  private promptText!: Phaser.GameObjects.Text;
  private chapterText!: Phaser.GameObjects.Text;
  private currentLevelId: LevelId = GAME_CONFIG.levelOrder[0];
  private exitZone!: Phaser.GameObjects.Zone;
  private renderedNodes: RenderedNode[] = [];
  private activeNodeId: string | null = null;
  private canUsePrompt = false;
  private nearExit = false;
  private actionHeld = false;
  private isChoosing = false;

  constructor() {
    super("GameScene");
  }

  create() {
    const persistedState = getRunState();
    this.currentLevelId = persistedState.currentLevel;

    registerSound("ambience", "audio/second-draft-ambience.wav", {
      loop: true,
      volume: 0.42,
    });
    registerSound("page-turn", "audio/second-draft-page-turn.mp3", {
      volume: 0.7,
    });
    playSound("ambience");

    this.buildLevel(this.currentLevelId);
    this.emitHudStats();

    EventBus.on("pause-game", this.handlePause, this);
    EventBus.on("resume-game", this.handleResume, this);
    EventBus.on("restart-game", this.handleRestart, this);
    EventBus.on("choose-rewrite", this.handleChooseRewrite, this);
    EventBus.on("manuscript-closed", this.handleManuscriptClosed, this);

    onShutdown(this, () => {
      EventBus.off("pause-game", this.handlePause, this);
      EventBus.off("resume-game", this.handleResume, this);
      EventBus.off("restart-game", this.handleRestart, this);
      EventBus.off("choose-rewrite", this.handleChooseRewrite, this);
      EventBus.off("manuscript-closed", this.handleManuscriptClosed, this);
      stopSound("ambience");
      delete (window as unknown as { __TEST__?: TestSeam }).__TEST__;
    });

    // ── Playability state surface (authoring discipline) ──────
    // Authoring a `window.__TEST__` surface forces you to concretely enumerate
    // the fields that constitute this game's playable state. The P2 Playability
    // Checklist audit reads against this surface: for every field in `state()`,
    // confirm it exists and is driven by the game logic — a field that stays
    // `undefined` is a wiring gap. Nothing reads this at runtime; it is a
    // self-audit artifact. (EventBus has no onAny, so `events` is omitted.)
    type TestSeam = {
      ready: boolean;
      sceneKey: () => string;
      state: () => Record<string, unknown>;
      commands: Record<string, (...args: unknown[]) => void>;
    };
    const seam: TestSeam = {
      ready: true,
      sceneKey: () => this.scene.key,
      state: () => ({
        currentLevel: this.currentLevelId,
        player: {
          x: this.player?.x,
          y: this.player?.y,
        },
        activeNodeId: this.activeNodeId,
        nearManuscript: this.canUsePrompt,
        nearExit: this.nearExit,
        runState: getRunState(),
      }),
      commands: {
        reset: () => this.scene.restart(),
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
      },
    };
    (window as unknown as { __TEST__?: TestSeam }).__TEST__ = seam;

    EventBus.emit("scene-ready", this);
  }

  update() {
    if (this.scene.isPaused() || this.isChoosing) return;

    const { left, right, up, down, axis, actionA } = this.gameInput;
    const dx = left ? -1 : right ? 1 : axis.x;
    const dy = up ? -1 : down ? 1 : axis.y;
    this.playerVelocity.set(dx, dy);

    if (this.playerVelocity.lengthSq() > 1) {
      this.playerVelocity.normalize();
    }

    this.player.x = Phaser.Math.Clamp(
      this.player.x + this.playerVelocity.x * GAME_CONFIG.player.moveSpeed * (1 / 60),
      GAME_CONFIG.world.margin,
      GAME_CONFIG.world.width - GAME_CONFIG.world.margin
    );
    this.player.y = Phaser.Math.Clamp(
      this.player.y + this.playerVelocity.y * GAME_CONFIG.player.moveSpeed * (1 / 60),
      GAME_CONFIG.world.margin + 120,
      GAME_CONFIG.world.height - GAME_CONFIG.world.margin - 140
    );

    const nearestNode = this.getNearestNode();
    const nearManuscript = Boolean(nearestNode);
    const nearExit =
      Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        this.exitZone.x,
        this.exitZone.y
      ) <= GAME_CONFIG.interaction.distance;

    this.canUsePrompt = nearManuscript;
    this.nearExit = nearExit;
    this.activeNodeId = nearestNode?.nodeId ?? null;

    if (nearestNode) {
      this.promptText.setText("E / A — Inspect the glowing manuscript");
    } else if (nearExit && isLevelComplete(this.currentLevelId, getRunState())) {
      this.promptText.setText("E / A — Step into the next chapter");
    } else if (nearExit) {
      this.promptText.setText("More pages must be rewritten before the chapter turns.");
    } else {
      this.promptText.setText("Follow the lantern path to the manuscript");
    }

    const justPressed = actionA && !this.actionHeld;
    if (justPressed && nearestNode) {
      this.openNode(nearestNode.nodeId);
    } else if (justPressed && nearExit && isLevelComplete(this.currentLevelId, getRunState())) {
      this.advanceLevel();
    }
    this.actionHeld = actionA;
  }

  private handlePause = () => {
    this.scene.pause();
    this.physics?.world?.pause();
    EventBus.emit("game-paused");
  };

  private handleResume = () => {
    this.scene.resume();
    this.physics?.world?.resume();
    EventBus.emit("game-resumed");
  };

  private handleRestart = () => {
    resetRunState();
    this.isChoosing = false;
    stopSound("ambience");
    this.scene.restart();
  };

  private handleChooseRewrite = ({
    nodeId,
    optionId,
  }: {
    nodeId: string;
    optionId: string;
  }) => {
    const node = STORY_NODES.find((entry) => entry.id === nodeId);
    const option = node?.options.find((entry) => entry.id === optionId);
    if (!node || !option) return;

    saveChoice(node.id, option.id, option.affinity);

    if (node.id === "forest.bridge") {
      setStoryFlags({ bridgeState: option.id as "repaired" | "ice" | "broken" });
    }
    if (node.id === "forest.guard") {
      setStoryFlags({ guardMood: option.id as "asleep" | "helping" | "distracted" });
    }
    if (node.id === "watch.gate") {
      setStoryFlags({ towerGateState: option.id as "open" | "cracked" | "moonlit" });
    }
    if (node.id === "citadel.epilogue") {
      const ending = this.resolveEnding();
      setFinalEnding(ending);
      EventBus.emit("score-update", getRunState().rewritesUsed);
      reportPoints(getRunState().rewritesUsed);
      stopSound("ambience");
      EventBus.emit("game-over", {
        score: getRunState().rewritesUsed,
        ending,
      });
    }

    EventBus.emit("manuscript-closed");
    this.handleManuscriptClosed();
    this.buildLevel(this.currentLevelId);
    this.emitHudStats();
  };

  private handleManuscriptClosed = () => {
    this.isChoosing = false;
    this.scene.resume();
    this.physics?.world?.resume();
  };

  private buildLevel(levelId: LevelId) {
    this.children.removeAll();
    this.renderedNodes = [];
    this.activeNodeId = null;
    this.canUsePrompt = false;
    this.nearExit = false;

    const levelThemes: Record<
      LevelId,
      { title: string; subtitle: string; sky: number; ground: number; accent: number }
    > = {
      forest: {
        title: "Level 1 — Whispering Forest",
        subtitle: "The bridge waits for a better draft.",
        sky: 0x132b2a,
        ground: 0x284436,
        accent: 0x9ff4df,
      },
      watch: {
        title: "Level 2 — Lantern Watch",
        subtitle: "Every sentence now carries witnesses.",
        sky: 0x261d43,
        ground: 0x4f395e,
        accent: 0xffd38d,
      },
      citadel: {
        title: "Level 3 — Sunless Citadel",
        subtitle: "The final chapter is listening.",
        sky: 0x26111d,
        ground: 0x533149,
        accent: 0xf6b0ff,
      },
    };

    const theme = levelThemes[levelId];
    this.add
      .image(
        GAME_CONFIG.world.width / 2,
        GAME_CONFIG.world.height / 2,
        LEVEL_ART_KEYS[levelId]
      )
      .setDisplaySize(GAME_CONFIG.world.width, GAME_CONFIG.world.height)
      .setAlpha(0.92);

    const backgroundShade = this.add.graphics();
    backgroundShade.fillGradientStyle(0x0f0813, 0x0f0813, 0x050206, 0x050206, 0.52);
    backgroundShade.fillRect(0, 0, GAME_CONFIG.world.width, GAME_CONFIG.world.height);
    backgroundShade.fillStyle(theme.ground, 0.2);
    backgroundShade.fillRoundedRect(
      26,
      GAME_CONFIG.world.height - 320,
      GAME_CONFIG.world.width - 52,
      220,
      32
    );

    for (let i = 0; i < 7; i += 1) {
      const x = 80 + i * 95;
      const y = 890 + (i % 2) * 28;
      const lantern = this.add.circle(x, y, 8, theme.accent, 0.85);
      const lanternGlow = this.add.circle(x, y, 20, theme.accent, 0.14);
      lantern.setBlendMode(Phaser.BlendModes.SCREEN);
      lanternGlow.setBlendMode(Phaser.BlendModes.SCREEN);
      this.tweens.add({
        targets: [lantern, lanternGlow],
        alpha: { from: 0.45, to: 1 },
        duration: 1100 + i * 130,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    }

    this.chapterText = this.add
      .text(50, 114, `${theme.title}\n${theme.subtitle}`, {
        fontFamily: "Georgia, serif",
        fontSize: "28px",
        color: "#f8f1d7",
        lineSpacing: 8,
      })
      .setDepth(2);

    this.add.ellipse(
      GAME_CONFIG.player.startX,
      GAME_CONFIG.player.startY + 34,
      52,
      18,
      0x000000,
      0.26
    );
    this.player = this.add
      .image(GAME_CONFIG.player.startX, GAME_CONFIG.player.startY, "player-hero")
      .setDisplaySize(64, 78)
      .setDepth(2);

    const runState = getRunState();
    const levelNodes = getLevelNodes(levelId, runState);
    levelNodes.forEach((node, index) => {
      const selected = runState.selectedChoices[node.id];
      const manuscript = this.add
        .image(node.position.x, node.position.y, "manuscript")
        .setDisplaySize(GAME_CONFIG.manuscript.width, GAME_CONFIG.manuscript.height)
        .setTint(selected ? 0xf7f1ff : 0xffffff)
        .setAlpha(selected ? 1 : 0.94)
        .setAngle(index % 2 === 0 ? -6 : 5);
      this.add
        .ellipse(node.position.x, node.position.y + 34, 68, 20, 0x000000, 0.22)
        .setDepth(0);
      this.add
        .rectangle(
          node.position.x,
          node.position.y,
          GAME_CONFIG.manuscript.width + 10,
          GAME_CONFIG.manuscript.height + 10,
          theme.accent,
          0.08
        )
        .setStrokeStyle(3, selected ? 0xb98dff : theme.accent, 0.72)
        .setAngle(index % 2 === 0 ? -6 : 5);
      this.tweens.add({
        targets: manuscript,
        y: node.position.y - 8,
        duration: 1600 + index * 70,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
      this.add
        .text(node.position.x, node.position.y - 8, selected ? "✓" : "✦", {
          fontSize: "34px",
          color: selected ? "#6f49ff" : "#7d3cff",
        })
        .setOrigin(0.5);
      this.add
        .text(node.position.x, node.position.y + 70, node.objectLabel, {
          fontFamily: "Inter, system-ui, sans-serif",
          fontSize: "20px",
          color: "#f3ead1",
          align: "center",
        })
        .setOrigin(0.5);
      this.renderedNodes.push({
        nodeId: node.id,
        zone: this.add.zone(node.position.x, node.position.y, 96, 96),
      });
    });

    this.renderWorldConsequences(levelId);

    const exitX = 590;
    const exitY = 744;
    const exitReady = isLevelComplete(levelId, runState);
    this.add
      .circle(exitX, exitY, 44, exitReady ? theme.accent : 0x666666, exitReady ? 0.22 : 0.12)
      .setStrokeStyle(4, exitReady ? theme.accent : 0x8c8c8c, 0.85);
    this.add.text(exitX, exitY, "⟶", {
      fontSize: "54px",
      color: exitReady ? "#fff4d8" : "#908893",
    }).setOrigin(0.5);
    this.exitZone = this.add.zone(exitX, exitY, 120, 120);

    this.promptText = this.add
      .text(
        GAME_CONFIG.world.width / 2,
        GAME_CONFIG.world.height - 118,
        "Follow the lantern path to the manuscript",
        {
          fontFamily: "Inter, system-ui, sans-serif",
          fontSize: "26px",
          color: "#ffffff",
          align: "center",
          backgroundColor: "rgba(16,10,20,0.62)",
          padding: { left: 22, right: 22, top: 14, bottom: 14 },
        }
      )
      .setOrigin(0.5)
      .setDepth(3);
  }

  private advanceLevel() {
    const nextIndex = GAME_CONFIG.levelOrder.indexOf(this.currentLevelId) + 1;
    const nextLevel = GAME_CONFIG.levelOrder[nextIndex];
    if (!nextLevel) {
      this.promptText.setText("Finish the citadel pages to reveal your ending.");
      return;
    }
    setCurrentLevel(nextLevel);
    this.currentLevelId = nextLevel;
    this.buildLevel(nextLevel);
    this.emitHudStats();
    this.promptText.setText(`Entered ${this.chapterText.text.split("\n")[0]}`);
  }

  private emitHudStats() {
    const runState = getRunState();
    EventBus.emit("score-update", runState.rewritesUsed);
    EventBus.emit("game-stats", {
      chapter: GAME_CONFIG.levelOrder.indexOf(runState.currentLevel) + 1,
      levelsVisited: runState.visitedLevels.length,
      pagesFound: Object.keys(runState.selectedChoices).length,
      kind: runState.affinities.kind,
      cunning: runState.affinities.cunning,
      wonder: runState.affinities.wonder,
    });
  }

  private openNode(nodeId: string) {
    const node = STORY_NODES.find((entry) => entry.id === nodeId);
    if (!node) return;
    playSound("page-turn");
    const payload: ManuscriptPayload = {
      nodeId: node.id,
      title: node.title,
      sentence: node.sentence,
      worldLabel: node.worldLabel,
      selectedChoiceId: getRunState().selectedChoices[node.id],
      choices: node.options.map(({ id, label, consequence }) => ({
        id,
        label,
        consequence,
      })),
    };
    this.isChoosing = true;
    this.scene.pause();
    this.physics?.world?.pause();
    EventBus.emit("manuscript-opened", payload);
  }

  private getNearestNode(): RenderedNode | null {
    let closest: RenderedNode | null = null;
    let closestDistance = Infinity;
    this.renderedNodes.forEach((node) => {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        node.zone.x,
        node.zone.y
      );
      if (distance <= GAME_CONFIG.interaction.distance && distance < closestDistance) {
        closest = node;
        closestDistance = distance;
      }
    });
    return closest;
  }

  private renderWorldConsequences(levelId: LevelId) {
    const state = getRunState();

    if (levelId === "forest") {
      const bridgeChoice = state.selectedChoices["forest.bridge"];
      if (bridgeChoice === "repaired") {
        this.add.rectangle(630, 796, 120, 22, 0xb88b5a, 1).setAngle(8);
      } else if (bridgeChoice === "ice") {
        this.add.rectangle(630, 796, 120, 22, 0x9ce7ff, 1).setAngle(8);
      } else {
        this.add.rectangle(604, 796, 42, 18, 0x4f352d, 1);
        this.add.rectangle(664, 816, 42, 18, 0x4f352d, 1);
      }

      const guardChoice = state.selectedChoices["forest.guard"];
      this.add.circle(516, 686, 24, 0xc3b8a0, 0.95);
      this.add.text(516, 686, guardChoice === "helping" ? "☺" : guardChoice === "distracted" ? "✧" : guardChoice === "asleep" ? "Z" : "!", {
        fontSize: "28px",
        color: "#2b2438",
      }).setOrigin(0.5);
    }

    if (levelId === "watch") {
      const gateChoice = state.selectedChoices["watch.gate"];
      const signalChoice = state.selectedChoices["forest.campfire"];
      this.add.rectangle(594, 586, 82, 148, gateChoice ? 0xc5b799 : 0x594963, 1).setStrokeStyle(4, 0xf3e9d2, 0.4);
      this.add.text(594, 586, gateChoice === "moonlit" ? "☾" : gateChoice === "cracked" ? "≠" : gateChoice === "open" ? "↕" : "✕", {
        fontSize: "34px",
        color: "#291f34",
      }).setOrigin(0.5);
      this.add
        .text(
          584,
          520,
          signalChoice === "signal"
            ? "Your forest signal fire reached the tower."
            : signalChoice === "blue"
              ? "Blue sparks from the forest haunt the tower windows."
              : "The tower waits for word from the forest.",
          {
            fontFamily: "Inter, system-ui, sans-serif",
            fontSize: "20px",
            color: "#f7eccf",
            align: "center",
            wordWrap: { width: 180 },
          }
        )
        .setOrigin(0.5);
    }

    if (levelId === "citadel") {
      const bridgeChoice = state.selectedChoices["forest.bridge"];
      const winchChoice = state.selectedChoices["watch.winches"];
      this.add.circle(602, 602, 66, 0x8d6bc1, 0.18);
      const endingHint = this.resolveEnding();
      this.add.text(602, 602, endingHint === "The People’s Revision" ? "♥" : endingHint === "The Quiet Edit" ? "✒" : "✦", {
        fontSize: "48px",
        color: "#fff5df",
      }).setOrigin(0.5);
      this.add
        .text(
          136,
          552,
          bridgeChoice === "ice"
            ? "The citadel floors still gleam with your frost bridge."
            : bridgeChoice === "repaired"
              ? "The rebuilt bridge taught the realm to mend itself."
              : "Your broken bridge left hidden cracks in the court.",
          {
            fontFamily: "Inter, system-ui, sans-serif",
            fontSize: "18px",
            color: "#f1dfc8",
            wordWrap: { width: 180 },
          }
        )
        .setOrigin(0, 0.5);
      this.add
        .text(
          520,
          1110,
          winchChoice === "sung"
            ? "The tower's singing gears still hum beneath the throne."
            : winchChoice === "rewired"
              ? "The throne remembers the machine you bent to your will."
              : "Oiled gears keep the citadel running softly.",
          {
            fontFamily: "Inter, system-ui, sans-serif",
            fontSize: "18px",
            color: "#f1dfc8",
            align: "center",
            wordWrap: { width: 170 },
          }
        )
        .setOrigin(0.5);
    }
  }

  private resolveEnding() {
    const { kind, cunning, wonder } = getRunState().affinities;
    if (kind >= cunning && kind >= wonder) {
      return "The People’s Revision";
    }
    if (cunning >= kind && cunning >= wonder) {
      return "The Quiet Edit";
    }
    return "The Impossible Draft";
  }
}