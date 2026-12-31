"use client";

import { Box, Grid, Skeleton } from "@mui/material";

export const ClipsSkeleton = () => (
  <Box sx={{ py: 2, minHeight: "100vh" }}>
    <Skeleton variant="text" width="40%" height={32} sx={{ mb: 2 }} />
    <Grid container spacing={3}>
      {Array.from({ length: 8 }).map((_, i) => (
        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={`clip-skeleton-${i}`}>
          <Skeleton
            variant="rectangular"
            height={160}
            sx={{ borderRadius: 1 }}
          />
        </Grid>
      ))}
    </Grid>
  </Box>
);
