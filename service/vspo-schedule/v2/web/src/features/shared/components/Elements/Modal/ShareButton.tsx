"use client";

import ShareIcon from "@mui/icons-material/Share";
import { Button } from "@mui/material";
import { useTranslations } from "next-intl";
import type React from "react";
import { useState } from "react";

type ShareButtonProps = {
  title: string;
  url: string;
};

/** Open the system share sheet, or copy the link where there is none. */
export const ShareButton: React.FC<ShareButtonProps> = ({ title, url }) => {
  const t = useTranslations("common");
  const [copied, setCopied] = useState(false);

  const share = () => {
    if (typeof navigator.share === "function") {
      // Closing the share sheet also rejects, so there is nothing to report.
      void navigator.share({ title, text: title, url }).catch(() => undefined);
      return;
    }
    void navigator.clipboard.writeText(url).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  };

  return (
    <Button
      variant="outlined"
      color="primary"
      startIcon={<ShareIcon />}
      onClick={share}
    >
      {copied ? t("videoModal.copied") : t("videoModal.share")}
    </Button>
  );
};
