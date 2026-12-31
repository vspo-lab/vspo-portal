"use client";

import { Box, Grid, Skeleton } from "@mui/material";

export const FreechatSkeleton = () => (
  <Box sx={{ py: 2, minHeight: "100vh" }}>
    <Grid container spacing={3}>
      {Array.from({ length: 4 }).map((_, i) => (
        <Grid size={{ xs: 6, md: 3 }} key={`freechat-skeleton-${i}`}>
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
