"use client";

import {
  Box,
  type Breakpoint,
  Container,
  type ContainerTypeMap,
  Typography,
} from "@mui/material";
import type { OverridableComponent } from "@mui/material/OverridableComponent";
import { styled } from "@mui/material/styles";
import { useTranslations } from "next-intl";
import type React from "react";
import { useTimeZoneContext } from "@/hooks";
import { formatDate } from "@/lib/utils";

type ContentLayoutProps = {
  children: React.ReactNode;
  lastUpdateTimestamp?: number;
  path?: string;
  footerMessage?: string;
  maxPageWidth?: Breakpoint | false;
  padTop?: boolean;
};

type StyledContainerProps = Pick<ContentLayoutProps, "padTop">;

const StyledContainer = styled(Container, {
  shouldForwardProp: (prop) => prop !== "padTop",
})<StyledContainerProps>(({ theme, padTop }) => ({
  padding: theme.spacing(3),
  paddingTop: padTop ? theme.spacing(4) : 0,

  [theme.breakpoints.down("sm")]: {
    padding: theme.spacing(2),
    paddingTop: padTop ? theme.spacing(3) : 0,
  },

  // Minimal padding for multiview page
  "&.multiview-container": {
    padding: 0,
    paddingTop: 0,
  },
})) as OverridableComponent<ContainerTypeMap<StyledContainerProps>>;

/**
 * Main page wrapper. Renders the page content plus the footer note (last
 * update / footer message) so both are present in the first HTML instead of
 * appearing after a post-hydration effect.
 */
export const ContentLayout = ({
  children,
  lastUpdateTimestamp,
  path,
  footerMessage,
  maxPageWidth,
  padTop,
}: ContentLayoutProps) => {
  const t = useTranslations("common");
  const { timeZone } = useTimeZoneContext();

  return (
    <>
      <StyledContainer
        component="main"
        maxWidth={maxPageWidth}
        padTop={padTop}
        className={path === "/multiview" ? "multiview-container" : ""}
      >
        {children}
      </StyledContainer>
      <Box
        data-layout-footer
        sx={{
          mt: 4,
          textAlign: "center",
        }}
      >
        {footerMessage && (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {footerMessage}
          </Typography>
        )}
        {lastUpdateTimestamp && (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("footer.lastUpdated", {
              date: formatDate(lastUpdateTimestamp, "yyyy/MM/dd HH:mm", {
                timeZone,
              }),
            })}
          </Typography>
        )}
      </Box>
    </>
  );
};
