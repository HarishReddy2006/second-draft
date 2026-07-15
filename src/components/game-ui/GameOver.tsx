import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { MarginaliaBranding } from "./MarginaliaBranding";
interface GameOverProps {
  score: number;
  ending: string;
  onRestart: () => void;
}

export function GameOver({ score, ending, onRestart }: GameOverProps) {
  const palette =
    ending === "The People’s Revision"
      ? { title: "#8CF5B9", glow: "rgba(140, 245, 185, 0.35)" }
      : ending === "The Quiet Edit"
        ? { title: "#FFD17A", glow: "rgba(255, 209, 122, 0.35)" }
        : { title: "#E7A4FF", glow: "rgba(231, 164, 255, 0.35)" };

  return (
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        background: "rgba(10, 0, 5, 0.8)",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Game Over title */}
      <Typography
        sx={{
          fontSize: "10cqh",
          fontWeight: 700,
          textTransform: "uppercase",
          color: palette.title,
          textShadow: `0 0 30px ${palette.glow}`,
          letterSpacing: "0.05em",
        }}
      >
        The End
      </Typography>

      {/* Score */}
      <Typography
        sx={{
          fontSize: "5cqh",
          color: "#fff",
          opacity: 0.75,
          mt: "1.5cqh",
        }}
      >
        Rewrites Made: {score}
      </Typography>

      {ending && (
        <Typography
          sx={{
            fontSize: "3.1cqh",
            color: "#f8edc7",
            opacity: 0.92,
            mt: "1.8cqh",
            maxWidth: "78cqw",
            textAlign: "center",
          }}
        >
          Ending: {ending}
        </Typography>
      )}

      <Typography
        sx={{
          fontSize: "2.2cqh",
          color: "#fff",
          opacity: 0.72,
          mt: "2cqh",
          maxWidth: "78cqw",
          textAlign: "center",
        }}
      >
        The rewritten world now carries a more grounded painted look across every chapter.
      </Typography>

      {/* Play Again — primary CTA (Jabali red) */}
      <Box
        component="button"
        onClick={onRestart}
        sx={{
          mt: "4cqh",
          px: "5.6cqw",
          py: "2.4cqh",
          borderRadius: "4.4cqw",
          fontSize: "2.9cqh",
          fontWeight: 700,
          fontFamily: "inherit",
          textTransform: "none",
          color: "#fff",
          background: "#CC1D3C",
          border: "none",
          cursor: "pointer",
          transition: "all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
          "&:hover": {
            background: "#a81834",
            transform: "scale(1.02) translateY(-2px)",
            boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
          },
          "&:active": {
            transform: "scale(0.98)",
          },
        }}
      >
        Play Again
      </Box>

      {/* Branding */}
      <Box sx={{ position: "absolute", bottom: "2cqh" }}>
        <MarginaliaBranding />
      </Box>
    </Box>
  );
}
