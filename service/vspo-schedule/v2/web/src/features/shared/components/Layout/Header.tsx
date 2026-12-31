"use client";

import MenuIcon from "@mui/icons-material/Menu";
import { AppBar, IconButton, Toolbar, Typography } from "@mui/material";
import { styled } from "@mui/material/styles";
import { Box } from "@mui/system";
import Image from "next/image";
import { BrandIcon } from "../Elements/Icon/BrandIcon";
import { useTranslations } from "next-intl";
import type React from "react";
import { useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { CustomDrawer } from "../Elements/Drawer/Drawer";
import { Link } from "../Elements/Link/Link";

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: theme.vars.palette.customColors.vspoPurple,
  zIndex: 1300,

  [theme.getColorSchemeSelector("dark")]: {
    backgroundColor: theme.vars.palette.customColors.darkGray,
  },
}));
const StyledTypography = styled(Typography)({
  fontFamily:
    "'Hiragino Kaku Gothic Pro', 'ヒラギノ角ゴ Pro', 'Hiragino Mincho Pro', 'ヒラギノ明朝 Pro', 'Hiragino Maru Gothic Pro', 'ヒラギノ丸ゴ Pro', sans-serif",
  fontWeight: "bold",
  fontSize: "0.9rem",
});
const StyledSubtitle = styled(Typography)({
  fontFamily:
    "'Hiragino Kaku Gothic Pro', 'ヒラギノ角ゴ Pro', 'Hiragino Mincho Pro', 'ヒラギノ明朝 Pro', 'Hiragino Maru Gothic Pro', 'ヒラギノ丸ゴ Pro', sans-serif",
  fontWeight: "normal",
  fontSize: "0.5rem",
  paddingLeft: "0px",
});

const SocialIconNextLink: React.FC<{
  url: string;
  icon: React.ReactNode;
  label: string;
}> = ({ url, icon, label }) => {
  const clickTargetSize = "24px";
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      style={{
        width: clickTargetSize,
        height: clickTargetSize,
        fontSize: "20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {icon}
    </a>
  );
};

const AppBarOffset = styled("div")(({ theme }) => theme.mixins.toolbar);

type HeaderProps = {
  /** Page subtitle by locale-less pathname, translated on the server. */
  titles: Record<string, string>;
};

export const Header: React.FC<HeaderProps> = ({ titles }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const t = useTranslations("common");
  const pathname = usePathname();
  // Site news articles share the list page's title.
  const title =
    titles[pathname.startsWith("/site-news/") ? "/site-news" : pathname] ?? "";

  const toggleDrawerOpen = () => {
    setDrawerOpen(!drawerOpen);
  };

  return (
    <>
      <StyledAppBar position="fixed">
        <Toolbar>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              width: "100%",
            }}
          >
            <IconButton
              color="inherit"
              aria-label="toggle drawer"
              edge="start"
              onClick={toggleDrawerOpen}
              sx={{ mr: 1 }}
            >
              <MenuIcon />
            </IconButton>
            <Link
              sx={{
                display: "flex",
                width: "100%",
              }}
              href={"/schedule/all"}
            >
              <Image
                src="/icon-top_transparent-80.png"
                alt="Page Icon"
                width={40}
                height={40}
                unoptimized
                priority
              />
              <Box>
                <StyledTypography variant="h6">{t("spodule")}</StyledTypography>
                <StyledSubtitle>{title}</StyledSubtitle>
              </Box>
            </Link>
            <Box
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginLeft: "12px",
              }}
            >
              <SocialIconNextLink
                url="https://twitter.com/vspodule"
                icon={<BrandIcon brand="x" />}
                label="X (Twitter)"
              />
            </Box>
          </div>
        </Toolbar>
      </StyledAppBar>

      <AppBarOffset />

      <CustomDrawer
        open={drawerOpen}
        onOpen={toggleDrawerOpen}
        onClose={toggleDrawerOpen}
      />
    </>
  );
};
