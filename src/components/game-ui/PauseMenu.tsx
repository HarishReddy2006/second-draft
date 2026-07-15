import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { MarginaliaBranding } from "./MarginaliaBranding";
import { HelpScreen } from "./HelpScreen";

interface PauseMenuProps {
  onResume: () => void;
}

export function PauseMenu({ onResume }: PauseMenuProps) {
  const [showHelp, setShowHelp] = useState(false);

  if (showHelp) {
    return <HelpScreen onBack={() => setShowHelp(false)} />;
  }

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
        gap: "2.5cqh",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        background: "rgba(10, 0, 5, 0.75)",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      }}
    >
      <Typography
        sx={{
          fontSize: "7cqh",
          fontWeight: 700,
          color: "#fff",
          mb: "2cqh",
          letterSpacing: "0.05em",
        }}
      >
        PAUSED
      </Typography>

      {/* Resume — primary CTA (Jabali red) */}
      <Box
        component="button"
        onClick={onResume}
        sx={{
          px: "6cqw",
          py: "2.2cqh",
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
        Resume
      </Box>

      {/* Help — secondary glass button */}
      <Box
        component="button"
        onClick={() => setShowHelp(true)}
        sx={{
          px: "6cqw",
          py: "2.2cqh",
          borderRadius: "4.4cqw",
          fontSize: "2.9cqh",
          fontWeight: 700,
          fontFamily: "inherit",
          textTransform: "none",
          color: "#fff",
          background: "rgba(255,255,255,0.09)",
          border: "1px solid rgba(255,255,255,0.2)",
          cursor: "pointer",
          transition: "all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
          "&:hover": {
            background: "rgba(255,255,255,0.18)",
            transform: "scale(1.02) translateY(-2px)",
            boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
          },
          "&:active": {
            transform: "scale(0.98)",
          },
        }}
      >
        Help
      </Box>

      <Box sx={{ position: "absolute", bottom: "2cqh" }}>
        <MarginaliaBranding />
      </Box>
    </Box>
  );
}
