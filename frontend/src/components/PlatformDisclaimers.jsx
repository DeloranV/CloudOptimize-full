import React, { useState } from "react";
import { Alert, Box, Collapse, IconButton, Stack, Typography } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";

export default function PlatformDisclaimers({ isCluster }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Alert
      severity="info"
      variant="outlined"
      icon={<InfoOutlinedIcon fontSize="small" />}
      sx={{
        bgcolor: "rgba(144, 202, 249, 0.05)",
        borderColor: "rgba(144, 202, 249, 0.25)",
        "& .MuiAlert-message": { width: "100%" },
      }}
    >
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        sx={{ cursor: "pointer" }}
        onClick={() => setExpanded((prev) => !prev)}
      >
        <Typography variant="body2" fontWeight="bold">
          Pricing &amp; Provider Comparison Notes (AWS vs. Azure)
        </Typography>
        <IconButton size="small" aria-label="Toggle provider notes">
          {expanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
        </IconButton>
      </Box>

      <Collapse in={expanded}>
        <Stack spacing={0.75} sx={{ mt: 1.25 }}>
          <Typography variant="caption" color="text.secondary">
            • <strong>Azure GPU VRAM:</strong> Azure does not publish GPU memory sizes in its
            pricing/SKU APIs (<code>gpu_memory_gb = null</code>). Setting a minimum GPU VRAM
            filter applies effectively to AWS offers only.
          </Typography>
          <Typography variant="caption" color="text.secondary">
            • <strong>Azure Reserved Windows Licensing:</strong> Azure On-Demand Windows rates
            include the OS license, whereas Azure Reserved rates cover compute only (Windows
            licenses are billed separately).
          </Typography>
          <Typography variant="caption" color="text.secondary">
            • <strong>Reservation Payment Variants:</strong> AWS supports Standard Reserved
            instances with All, Partial, and No Upfront options (amortized to hourly rates). Azure
            supports All Upfront and No Upfront only.
          </Typography>
          {isCluster && (
            <Typography variant="caption" color="text.secondary">
              • <strong>Cluster Load Balancing:</strong> Cluster totals include the base hourly
              Load Balancer rate for the selected region; variable traffic/LCU fees are excluded.
            </Typography>
          )}
        </Stack>
      </Collapse>
    </Alert>
  );
}