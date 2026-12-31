"use client";

import { GlobalStyles } from "@mui/material";
import type React from "react";
import { useEffect, useState } from "react";
import { AlertSnackbar } from "../Elements/Snackbar/AlertSnackbar";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { CustomBottomNavigation } from "./Navigation";

const immersiveStyles = (
  <GlobalStyles
    styles={{
      'html[data-immersive="true"] [data-layout-header]': {
        display: "none !important",
      },
      'html[data-immersive="true"] [data-layout-footer]': {
        display: "none !important",
      },
      'html[data-immersive="true"] [data-layout-bottom-nav]': {
        display: "none !important",
      },
    }}
  />
);

type LayoutShellProps = {
  children: React.ReactNode;
  headerTitles: Record<string, string>;
};

/** Persistent Header/Footer/BottomNav around the page content. */
export const LayoutShell: React.FC<LayoutShellProps> = ({
  children,
  headerTitles,
}) => {
  const [alertOpen, setAlertOpen] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("alertSeen-discordBot")) {
      setAlertOpen(true);
    }
  }, []);

  const handleAlertClose = () => {
    setAlertOpen(false);
    localStorage.setItem("alertSeen-discordBot", "true");
  };

  return (
    <>
      {immersiveStyles}
      <div data-layout-header>
        <Header titles={headerTitles} />
      </div>
      <AlertSnackbar open={alertOpen} onClose={handleAlertClose} />
      {children}
      <div data-layout-footer>
        <Footer />
      </div>
      <div data-layout-bottom-nav>
        <CustomBottomNavigation />
      </div>
    </>
  );
};
