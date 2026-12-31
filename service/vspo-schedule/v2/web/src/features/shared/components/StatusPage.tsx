"use client";

import { Box, Button, Typography } from "@mui/material";
import type React from "react";
import { Link as NextIntlLink } from "@/i18n/navigation";

type StatusPageProps = {
  title: string;
  description: string;
  homeLabel: string;
  resetLabel?: string;
  onReset?: () => void;
};

/**
 * Centered status page (404 / error) rendered inside the locale layout.
 * Reads theme colors so it stays legible in dark mode.
 */
export const StatusPage: React.FC<StatusPageProps> = ({
  title,
  description,
  homeLabel,
  resetLabel,
  onReset,
}) => (
  <Box
    component="main"
    sx={{
      minHeight: "60vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      gap: 2,
      px: 2,
      py: 8,
    }}
  >
    <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
      {title}
    </Typography>
    <Typography variant="body1" color="text.secondary">
      {description}
    </Typography>
    <Box sx={{ display: "flex", gap: 2, mt: 1 }}>
      {onReset && resetLabel && (
        <Button variant="contained" onClick={onReset}>
          {resetLabel}
        </Button>
      )}
      <Button
        component={NextIntlLink}
        href="/schedule/all"
        variant={onReset ? "outlined" : "contained"}
      >
        {homeLabel}
      </Button>
    </Box>
  </Box>
);
