"use client";

import SearchIcon from "@mui/icons-material/Search";
import { Box, Container, Fab, Paper, Tab, Tabs } from "@mui/material";
import { styled } from "@mui/material/styles";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import type React from "react";
import type { Event } from "@/features/shared/domain";
import type { Livestream } from "../../../shared/domain/livestream";
import { EventsContentPresenter as EventsContent } from "./components/EventsContent/presenter";
import { LivestreamContentPresenter as LivestreamContent } from "./components/LivestreamContent/presenter";

const DateSearchDialogContainer = dynamic(
  () =>
    import("./components/DateSearchDialogContainer").then((m) => ({
      default: m.DateSearchDialogContainer,
    })),
  { ssr: false },
);

// Header height estimation (adjust if needed based on your actual header height)
const HEADER_HEIGHT = "54px";

const FixedTabsContainer = styled(Paper)(({ theme }) => ({
  position: "sticky",
  top: HEADER_HEIGHT, // Stick to the position right below the header
  zIndex: 1100,
  width: "100%",
  backgroundColor: theme.vars.palette.background.default,
  transition: "none",

  [theme.getColorSchemeSelector("dark")]: {
    backgroundColor: theme.vars.palette.customColors.gray,
  },
}));

const ContentContainer = styled(Box)(({ theme }) => ({
  position: "relative",
  minHeight: "100px",
  backgroundColor: theme.vars.palette.background.default,
  color: theme.vars.palette.text.primary,
}));

type PresenterProps = {
  livestreamsByDate: Record<string, Livestream[]>;
  events: Event[];
  timeZone: string;
  statusFilter: "live" | "upcoming" | "all";
  onStatusFilterChange: (status: "live" | "upcoming" | "all") => void;
  isLoading: boolean;
  isSearchDialogOpen: boolean;
  onSearchDialogOpen: () => void;
  onSearchDialogClose: () => void;
  allTabLabel: string;
  isArchivePage?: boolean;
};

export const ScheduleStatusPresenter: React.FC<PresenterProps> = ({
  livestreamsByDate,
  events,
  timeZone,
  statusFilter,
  onStatusFilterChange,
  isLoading,
  isSearchDialogOpen,
  onSearchDialogOpen,
  onSearchDialogClose,
  allTabLabel,
  isArchivePage = false,
}) => {
  const t = useTranslations("streams");
  const tSchedule = useTranslations("schedule");

  return (
    <Container maxWidth="lg" sx={{ position: "relative", pb: 4, pl: 0, pr: 0 }}>
      {!isArchivePage && (
        <FixedTabsContainer elevation={2}>
          <Tabs
            value={statusFilter}
            onChange={(_, newValue) =>
              onStatusFilterChange(newValue as "all" | "live" | "upcoming")
            }
            aria-label="livestream status tabs"
            variant="fullWidth"
          >
            <Tab label={allTabLabel} value="all" />
            <Tab label={t("status.live")} value="live" />
            <Tab label={t("status.upcoming")} value="upcoming" />
          </Tabs>
        </FixedTabsContainer>
      )}

      <ContentContainer
        aria-busy={isLoading}
        sx={{
          pt: 4,
          opacity: isLoading ? 0.6 : 1,
          transition: isLoading
            ? "opacity 150ms ease 150ms"
            : "opacity 150ms ease",
        }}
      >
        <EventsContent events={events} />
        <LivestreamContent
          livestreamsByDate={livestreamsByDate}
          timeZone={timeZone}
        />
      </ContentContainer>

      {/* Floating search button */}
      <Fab
        color="primary"
        aria-label={tSchedule("search.title")}
        onClick={onSearchDialogOpen}
        sx={{
          position: "fixed",
          bottom: 72,
          right: 32,
          zIndex: 1000,
          boxShadow: 3,
        }}
      >
        <SearchIcon />
      </Fab>

      <DateSearchDialogContainer
        open={isSearchDialogOpen}
        onClose={onSearchDialogClose}
      />
    </Container>
  );
};
