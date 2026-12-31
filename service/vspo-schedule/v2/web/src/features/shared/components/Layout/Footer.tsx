"use client";

import { Box, Typography } from "@mui/material";
import { getCurrentUTCDate } from "@vspo-lab/dayjs";
import { useTranslations } from "next-intl";
import type React from "react";
import { useTimeZoneContext } from "@/hooks";
import { formatDate } from "@/lib/utils";
import { Link } from "../Elements/Link/Link";

export const Footer: React.FC = () => {
  const t = useTranslations("common");
  const { timeZone } = useTimeZoneContext();

  return (
    <Box
      sx={{
        mb: 2,
        textAlign: "center",
      }}
    >
      <Typography
        variant="body2"
        sx={{
          color: "text.secondary",
          mt: 1,
        }}
      >
        <Link
          href={"/schedule/all"}
          sx={{
            color: "inherit",
            textDecoration: "none",
          }}
        >
          {t("footer.pages.home")}
        </Link>{" "}
        / <Link href={"/terms"}>{t("footer.pages.terms")}</Link> /{" "}
        <Link href={"/privacy-policy"}>{t("footer.pages.privacy")}</Link>
      </Typography>
      <Typography
        variant="body2"
        sx={{
          color: "text.secondary",
          mt: 1,
        }}
      >
        &copy; {t("spodule")}{" "}
        {formatDate(getCurrentUTCDate(), "yyyy", { timeZone })}
      </Typography>
    </Box>
  );
};
