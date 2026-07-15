import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export function MarginaliaBranding() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "0.4cqh",
      }}
    >
      <Typography
        sx={{
          color: "#ffffff",
          fontSize: "1.8cqh",
          opacity: 0.8,
        }}
      >
        Made by
      </Typography>

      <Typography
        sx={{
          color: "#d4af37",
          fontSize: "2.4cqh",
          fontWeight: 700,
          letterSpacing: "0.12em",
        }}
      >
        TEAM MARGINALIA
      </Typography>
    </Box>
  );
}