import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { MarginaliaBranding } from "./MarginaliaBranding";
interface HelpScreenProps {
  onBack: () => void;
}

/**
 * All sizes use container query units (cqh/cqw).
 * Proportionally with the 9:16 game container. No vertical scrolling.
 * Proportions derived from Figma frame 458×819.
 * Conversion: px/819*100 = cqh, px/458*100 = cqw
 */

function KeyCap({ children, wide }: { children: string; wide?: boolean }) {
  return (
    <Box
      sx={{
        background: "rgba(228, 230, 235, 0.15)",
        borderRadius: "2.2cqw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "4.8cqh",
        width: wide ? "100%" : "9cqw",
        padding: "0.8cqh 1.4cqw",
      }}
    >
      <Typography
        sx={{
          fontWeight: 700,
          fontSize: "2.2cqh",
          color: "#fff",
          textAlign: "center",
          textTransform: "uppercase",
          width: "100%",
        }}
      >
        {children}
      </Typography>
    </Box>
  );
}

function JoystickIcon() {
  return (
    <Box
      sx={{
        width: "12.7cqw",
        height: "12.7cqw",
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          width: "9cqw",
          height: "9cqw",
          borderRadius: "50%",
          background: "rgba(228, 230, 235, 0.15)",
          border: "2px solid rgba(255,255,255,0.2)",
          position: "relative",
        }}
      />
      {/* Directional arrows */}
      {(["top", "right", "bottom", "left"] as const).map((dir) => (
        <Box
          key={dir}
          sx={{
            position: "absolute",
            width: 0,
            height: 0,
            ...(dir === "top" && {
              top: "2px",
              borderLeft: "5px solid transparent",
              borderRight: "5px solid transparent",
              borderBottom: "6px solid rgba(255,255,255,0.4)",
            }),
            ...(dir === "bottom" && {
              bottom: "2px",
              borderLeft: "5px solid transparent",
              borderRight: "5px solid transparent",
              borderTop: "6px solid rgba(255,255,255,0.4)",
            }),
            ...(dir === "left" && {
              left: "2px",
              borderTop: "5px solid transparent",
              borderBottom: "5px solid transparent",
              borderRight: "6px solid rgba(255,255,255,0.4)",
            }),
            ...(dir === "right" && {
              right: "2px",
              borderTop: "5px solid transparent",
              borderBottom: "5px solid transparent",
              borderLeft: "6px solid rgba(255,255,255,0.4)",
            }),
          }}
        />
      ))}
    </Box>
  );
}

export function HelpScreen({ onBack }: HelpScreenProps) {
  return (
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        zIndex: 20,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        background: "rgba(10, 0, 5, 0.75)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        padding: "4cqh 8cqw 1.5cqh",
        overflow: "hidden",
        color: "#fff",
      }}
    >
      <Box
        sx={{
          width: "100%",
          textAlign: "center",
          flexShrink: 0,
        }}
      >
        <Typography
          variant="h1"
          sx={{
            fontSize: "8cqh",
            fontWeight: 700,
            color: "#fff",
            textTransform: "uppercase",
            textShadow: "0px 1.7cqh 0px black",
            lineHeight: 1,
          }}
        >
          How to Play
        </Typography>
      </Box>

      <Box
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "1cqh",
          marginTop: "3cqh",
          flex: 1,
          minHeight: 0,
        }}
      >
        {/*
          IMPORTANT: Customize this controls section to match the game.
          Update both the Mobile card (joystick/button icons) and the Desktop card (key labels)
          to reflect actual game actions. Examples:
            - Platformer / run-and-gun / action-RPG: Joystick=Move, A=Jump, B=Attack
            - Top-down shooter / dungeon crawler: Joystick=Move, B=Fire (remove A button row)
            - Auto-runner / rhythm / tap game: A=Tap (remove joystick and B button)
            - Twin-stick shooter: Joystick=Move, consider custom right-stick for aim
        */}
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: "2.5cqh",
            color: "#fff",
            textTransform: "uppercase",
            textAlign: "center",
            flexShrink: 1,
          }}
        >
          ✍️ Rewrite the World
        </Typography>

        {/* Spacer between header and cards */}
        <Box sx={{ height: "1cqh", flexShrink: 1 }} />

        {/* Mobile controls card — 143/819 = 17.5cqh */}
        <Box
          sx={{
            background: "rgba(62, 72, 117, 0.4)",
            borderRadius: "6.5cqw",
            padding: "1.2cqh 2.8cqw 2cqh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            flexShrink: 1,
            minHeight: 0,
          }}
        >
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: "2.1cqh",
              color: "#fff",
              textAlign: "center",
              marginBottom: "1.4cqh",
            }}
          >
            Mobile
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "0.8cqh",
              alignItems: "center",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "44.5cqw",
              }}
            >
              <JoystickIcon />
              <Typography sx={{ color: "#fff", fontSize: "2.7cqh" }}>
                +
              </Typography>
              <KeyCap>A</KeyCap>
              <Typography sx={{ color: "#fff", fontSize: "2.7cqh" }}>+</Typography>
              <KeyCap wide>E</KeyCap>
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                width: "44.5cqw",
                gap: "7cqw",
              }}
            >
              <Typography
                sx={{
                  color: "#fff",
                  fontSize: "1.8cqh",
                  width: "12.7cqw",
                  textAlign: "center",
                }}
              >
                Joystick
              </Typography>
              <Typography
                sx={{
                  color: "#fff",
                  fontSize: "1.8cqh",
                  width: "9cqw",
                  textAlign: "center",
                }}
              >
                A
              </Typography>
              <Typography
                sx={{
                  color: "#fff",
                  fontSize: "1.8cqh",
                  width: "12cqw",
                  textAlign: "center",
                }}
              >
                Inspect
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            background: "rgba(62, 72, 117, 0.4)",
            borderRadius: "6.5cqw",
            padding: "1.2cqh 2.8cqw 2cqh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            flexShrink: 1,
            minHeight: 0,
          }}
        >
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: "2.1cqh",
              color: "#fff",
              textAlign: "center",
              marginBottom: "1cqh",
            }}
          >
            Desktop
          </Typography>
          <Box
            sx={{
              display: "flex",
              gap: "6.3cqw",
              alignItems: "flex-end",
              justifyContent: "center",
              width: "100%",
            }}
          >
            {/* WASD keys — 131/458 = 28.6cqw */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: "1.5cqh",
                alignItems: "center",
                width: "28.6cqw",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5cqh",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <KeyCap>W</KeyCap>
                <Box sx={{ display: "flex", gap: "0.5cqh", width: "100%" }}>
                  <KeyCap>A</KeyCap>
                  <KeyCap>S</KeyCap>
                  <KeyCap>D</KeyCap>
                </Box>
              </Box>
              <Typography
                sx={{
                  color: "#fff",
                  fontSize: "1.8cqh",
                  textAlign: "center",
                }}
              >
                Walk
              </Typography>
            </Box>

            {/* Space key — 131/458 = 28.6cqw */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: "1.5cqh",
                width: "28.6cqw",
              }}
            >
              <KeyCap wide>Space</KeyCap>
              <Typography
                sx={{
                  color: "#fff",
                  fontSize: "1.8cqh",
                  textAlign: "center",
                }}
              >
                Interact
              </Typography>
            </Box>

            {/* E key */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: "1.6cqh",
                width: "9cqw",
              }}
            >
              <KeyCap>E</KeyCap>
              <Typography
                sx={{
                  color: "#fff",
                  fontSize: "1.8cqh",
                  textAlign: "center",
                }}
              >
                Inspect
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            background: "rgba(62, 72, 117, 0.4)",
            borderRadius: "6.5cqw",
            padding: "1.6cqh 3.2cqw",
          }}
        >
          <Typography sx={{ fontSize: "2cqh", color: "#f3e9c9", lineHeight: 1.45 }}>
            Walk up to glowing pages, inspect them, and later rewrite key sentences to reshape the world.
            In this first draft, explore each chapter entrance and stay close to shimmering objects for prompts.
          </Typography>
        </Box>
      </Box>

      {/* Back button — styled like the old Play Now button (glass + border) */}
      <Box
        component="button"
        onClick={onBack}
        sx={{
          width: "100%",
          marginTop: "auto",
          flexShrink: 0,
          background: "rgba(255, 255, 255, 0.09)",
          border: "1px solid rgba(255, 255, 255, 0.5)",
          borderRadius: "4.4cqw",
          padding: "2cqh 5.6cqw",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontSize: "2.9cqh",
          fontWeight: 700,
          fontFamily: "inherit",
          cursor: "pointer",
          transition: "all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
          "&:hover": {
            background: "rgba(255, 255, 255, 0.18)",
            transform: "scale(1.02) translateY(-2px)",
            boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
          },
          "&:active": {
            transform: "scale(0.98)",
          },
        }}
      >
        Back
      </Box>

      {/* Branding — y=783, height=24, bottom gap 12px */}
      <Box sx={{ marginTop: "2cqh", paddingBottom: "0.5cqh", flexShrink: 0 }}>
        <MarginaliaBranding />
      </Box>
    </Box>
  );
}
