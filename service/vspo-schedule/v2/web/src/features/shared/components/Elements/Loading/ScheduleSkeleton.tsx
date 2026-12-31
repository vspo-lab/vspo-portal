"use client";

import { Container, Grid, Skeleton } from "@mui/material";

export const ScheduleSkeleton = () => (
  <Container
    maxWidth="lg"
    sx={{ pt: 4, pb: 4, pl: 0, pr: 0, minHeight: "100vh" }}
  >
    <Skeleton
      variant="rectangular"
      height={48}
      sx={{ mb: 4, borderRadius: 1 }}
    />
    <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <Grid size={{ xs: 6, sm: 6, md: 4 }} key={`schedule-card-${i}`}>
          <Skeleton
            variant="rectangular"
            height={180}
            sx={{ borderRadius: 1 }}
          />
        </Grid>
      ))}
    </Grid>
  </Container>
);
