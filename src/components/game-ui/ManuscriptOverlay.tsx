import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ManuscriptPayload } from "../../game/EventBus";

export interface ManuscriptOverlayProps {
  title: ManuscriptPayload["title"];
  sentence: ManuscriptPayload["sentence"];
  worldLabel: ManuscriptPayload["worldLabel"];
  choices: ManuscriptPayload["choices"];
  selectedChoiceId?: ManuscriptPayload["selectedChoiceId"];
  onChoose: (optionId: string) => void;
  onClose: () => void;
}

export function ManuscriptOverlay({
  title,
  sentence,
  worldLabel,
  choices,
  selectedChoiceId,
  onChoose,
  onClose,
}: ManuscriptOverlayProps) {
  return (
    <Box
      onClick={onClose}
      sx={{
        position: "absolute",
        inset: 0,
        zIndex: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "5cqh 5cqw",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        background:
          "linear-gradient(180deg, rgba(8,6,14,0.72) 0%, rgba(20,12,28,0.9) 100%)",
      }}
    >
      <Box
        onClick={(e) => e.stopPropagation()}
        sx={{
          width: "100%",
          maxWidth: "88cqw",
          borderRadius: "5cqw",
          border: "1px solid rgba(255,255,255,0.18)",
          background:
            "linear-gradient(180deg, rgba(254,244,220,0.98) 0%, rgba(235,220,190,0.96) 100%)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.38)",
          padding: "3.2cqh 5.4cqw",
          color: "#2d1f17",
        }}
      >
        <Typography
          sx={{
            fontSize: "1.9cqh",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(45,31,23,0.6)",
            mb: "0.8cqh",
          }}
        >
          {worldLabel}
        </Typography>

        <Typography
          sx={{
            fontSize: "4.1cqh",
            fontWeight: 700,
            mb: "1.8cqh",
            lineHeight: 1.05,
          }}
        >
          {title}
        </Typography>

        <Typography
          sx={{
            fontSize: "2.9cqh",
            fontStyle: "italic",
            mb: "2.8cqh",
            lineHeight: 1.35,
          }}
        >
          “{sentence}”
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: "1.2cqh" }}>
          {choices.map((choice) => {
            const selected = choice.id === selectedChoiceId;
            return (
              <Box
                key={choice.id}
                component="button"
                onClick={() => onChoose(choice.id)}
                sx={{
                  width: "100%",
                  textAlign: "left",
                  borderRadius: "3.4cqw",
                  border: selected
                    ? "1px solid rgba(120,72,32,0.55)"
                    : "1px solid rgba(54,39,28,0.16)",
                  background: selected
                    ? "rgba(210,168,110,0.5)"
                    : "rgba(255,255,255,0.66)",
                  padding: "1.8cqh 4cqw",
                  color: "#2d1f17",
                  cursor: "pointer",
                  transition: "transform 0.16s ease, box-shadow 0.16s ease",
                  "&:active": {
                    transform: "scale(0.985)",
                  },
                }}
              >
                <Typography sx={{ fontSize: "2.5cqh", fontWeight: 700 }}>
                  {choice.label}
                </Typography>

                <Typography
                  sx={{
                    fontSize: "1.8cqh",
                    opacity: 0.78,
                    mt: "0.6cqh",
                    lineHeight: 1.3,
                  }}
                >
                  {choice.consequence}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
