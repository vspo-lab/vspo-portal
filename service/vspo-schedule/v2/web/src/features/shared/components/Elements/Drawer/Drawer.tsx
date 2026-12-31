"use client";

import {
  Badge,
  Box,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  SwipeableDrawer,
  Typography,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import React from "react";
import {
  ExternalLinks,
  internalRoutes,
  type NavigationRouteId,
} from "@/constants/navigation";
import { ThemeToggleButton } from "../Button";
import { LanguageSelector } from "../Control/LanguageSelector";
import { DrawerIcon } from "../Icon/Icon";
import { Link } from "../Link/Link";

const TimeZoneSelector = dynamic(
  () =>
    import("../Control/TimeZoneSelector").then((m) => ({
      default: m.TimeZoneSelector,
    })),
  { ssr: false },
);

const drawerNavigationSections: NavSectionProps[] = [
  {
    heading: "Main Section",
    links: [
      { id: "live" },
      { id: "upcoming" },
      { id: "archive" },
      { id: "freechat" },
      { id: "multiview" },
    ],
  },
  {
    heading: "Clips Section",
    links: [{ id: "clip" }],
  },
  {
    heading: "Help Section",
    links: [
      { id: "about" },
      { id: "site-news" },
      { id: "qa" },
      { id: "discord" },
    ],
  },
];

const StyledListItemIcon = styled(ListItemIcon)(() => ({
  minWidth: "32px",
}));

const StyledChip = styled(Chip)(({ theme }) => ({
  backgroundColor: "transparent",
  border: "1px solid",
  borderColor: theme.vars.palette.customColors.darkBlue,
  color: theme.vars.palette.customColors.darkBlue,

  [theme.getColorSchemeSelector("dark")]: {
    borderColor: "white",
    color: "white",
  },
}));

const StyledBadge = styled(Badge)(({ theme }) => ({
  "& .MuiBadge-badge": {
    backgroundColor: theme.vars.palette.customColors.darkBlue,
    color: "white",
    transform: "scale(0.8)",
    fontSize: "0.65em",
    right: "-28px",
    top: "1px",
  },
}));

type NavLinkProps = {
  id: NavigationRouteId;
  isBeta?: boolean;
  supplementaryIcon?: React.ReactNode;
};

type NavSectionProps = {
  heading: string;
  links: NavLinkProps[];
};

const NavSectionHeading: React.FC<{ text: string }> = ({ text }) => (
  <Typography variant="subtitle2" sx={{ padding: "8px 16px" }}>
    <StyledChip label={text} size="small" />
  </Typography>
);

const NavLink: React.FC<NavLinkProps> = ({ id, isBeta, supplementaryIcon }) => {
  const t = useTranslations("common");

  const externalLinks = React.useContext(ExternalLinks);
  const isExternalLink = id === "qa" || id === "discord";
  const link = isExternalLink ? externalLinks[id] : internalRoutes[id];
  const buttonProps = isExternalLink
    ? { component: "a", target: "_blank", rel: "noopener noreferrer" }
    : { component: Link };
  const label = t(`drawer.pages.${id}`);

  return (
    <ListItemButton
      href={link}
      {...buttonProps}
      disableRipple
      sx={{
        "&:hover": {
          backgroundColor: "transparent",
        },
      }}
    >
      <StyledListItemIcon>
        <DrawerIcon id={id} />
      </StyledListItemIcon>
      {supplementaryIcon && (
        <Box sx={{ marginRight: "4px" }}>{supplementaryIcon}</Box>
      )}
      {isBeta ? (
        <StyledBadge badgeContent="Beta">
          <ListItemText primary={label} />
        </StyledBadge>
      ) : (
        <ListItemText primary={label} />
      )}
    </ListItemButton>
  );
};

const DrawerNavigation: React.FC<{
  sections: NavSectionProps[];
}> = ({ sections }) => {
  return (
    <nav>
      <List>
        {sections.map((sectionProps, index) => (
          <React.Fragment key={sectionProps.heading}>
            {index !== 0 && <Divider component="li" />}
            <ListItem
              disablePadding
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
              }}
            >
              <NavSectionHeading text={sectionProps.heading} />
              <List disablePadding>
                {sectionProps.links.map((linkProps) => (
                  <ListItem key={linkProps.id} disablePadding>
                    <NavLink {...linkProps} />
                  </ListItem>
                ))}
              </List>
            </ListItem>
          </React.Fragment>
        ))}
      </List>
    </nav>
  );
};

const AppBarOffset = styled("div")(({ theme }) => theme.mixins.toolbar);

type DrawerProps = {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
};

export const CustomDrawer: React.FC<DrawerProps> = ({
  open,
  onOpen,
  onClose,
}) => {
  return (
    <SwipeableDrawer
      anchor="left"
      open={open}
      onOpen={onOpen}
      onClose={onClose}
      slotProps={{
        paper: {
          style: {
            width: "240px",
            zIndex: 1200,
          },
        },
        swipeArea: {
          style: {
            position: "absolute",
          },
        },
      }}
      ModalProps={{
        keepMounted: true,
        disablePortal: true,
      }}
    >
      <AppBarOffset />
      <Stack
        direction="column"
        sx={{
          justifyContent: "space-between",
          flex: "1",
        }}
      >
        <DrawerNavigation sections={drawerNavigationSections} />
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            padding: "20px 12px",
            borderTop: 1,
            borderColor: "divider",
          }}
        >
          <LanguageSelector />
          <TimeZoneSelector />
          <ThemeToggleButton />
        </Box>
      </Stack>
    </SwipeableDrawer>
  );
};
