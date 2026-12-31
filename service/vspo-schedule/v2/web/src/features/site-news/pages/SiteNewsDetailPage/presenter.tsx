"use client";

import { Box, Chip, Toolbar, Typography } from "@mui/material";
import dynamic from "next/dynamic";
import type { useTranslations } from "next-intl";
import type * as React from "react";
import ReactMarkdown from "react-markdown";
import { Breadcrumb } from "@/features/shared/components/Elements";
import type { SiteNewsMarkdownItem } from "@/lib/markdown.types";
import { formatDate, getSiteNewsTagColor } from "@/lib/utils";

const TweetEmbed = dynamic(
  () =>
    import("@/features/shared/components/Elements/Card/TweetEmbed").then(
      (m) => ({
        default: m.TweetEmbed,
      }),
    ),
  { ssr: false },
);

type SiteNewsDetailPagePresenterProps = {
  siteNewsItem: SiteNewsMarkdownItem;
  locale: string;
  t: ReturnType<typeof useTranslations>;
};

export const SiteNewsDetailPagePresenter: React.FC<
  SiteNewsDetailPagePresenterProps
> = ({ siteNewsItem, locale, t }) => {
  const formattedDate = formatDate(siteNewsItem.updated, "PPP", {
    localeCode: locale,
  });

  return (
    <>
      <Toolbar disableGutters variant="dense" sx={{ alignItems: "end" }}>
        <Breadcrumb />
      </Toolbar>

      <Box>
        <Typography
          variant="h4"
          component="h1"
          gutterBottom
          sx={{ marginTop: "10px" }}
        >
          {siteNewsItem.title}
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          {t("updateDate")}: {formattedDate}
        </Typography>
        <Typography variant="subtitle1" gutterBottom>
          {t("tags")}:
          {siteNewsItem.tags.map((tag) => (
            <Chip
              key={tag}
              label={t(`tagLabels.${tag}`)}
              variant="outlined"
              color={getSiteNewsTagColor(tag)}
              sx={{ m: 0.5 }}
            />
          ))}
        </Typography>
        <Box sx={{ marginBottom: "16px" }}>
          <ReactMarkdown>{siteNewsItem.content}</ReactMarkdown>
        </Box>
        {siteNewsItem.tweetLink && (
          // Hold the space of a typical post until the embed has loaded.
          <Box sx={{ minHeight: 360 }}>
            <TweetEmbed tweetLink={siteNewsItem.tweetLink} />
          </Box>
        )}
      </Box>
    </>
  );
};
