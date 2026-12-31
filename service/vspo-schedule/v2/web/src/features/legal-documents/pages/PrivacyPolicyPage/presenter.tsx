"use client";

import { useTranslations } from "next-intl";
import React from "react";
import { ExternalLinks } from "@/constants/navigation";
import { AgreementDocument } from "@/features/shared/components/Templates";

export const PrivacyPolicyPagePresenter: React.FC = () => {
  const t = useTranslations("privacy");
  const { qa } = React.useContext(ExternalLinks);
  return (
    <AgreementDocument>
      <h1>{t("pageTitle")}</h1>
      <p>{t("intro")}</p>

      <h2>{t("article1.title")}</h2>
      <p>{t("article1.paragraph1")}</p>
      <p>{t("article1.paragraph2")}</p>

      <h2>{t("article2.title")}</h2>
      <p>{t("article2.content")}</p>

      <h2>{t("article3.title")}</h2>
      <p>{t("article3.intro")}</p>
      <ol>
        {(t.raw("article3.purposes") as string[]).map((purpose) => (
          <li key={purpose}>{purpose}</li>
        ))}
      </ol>

      <h2>{t("article4.title")}</h2>
      <p>{t("article4.content")}</p>

      <h2>{t("article5.title")}</h2>
      <p>{t("article5.paragraph1")}</p>
      <p>{t("article5.paragraph2")}</p>
      <ol>
        {(
          t.raw("article5.links") as Array<{
            text: string;
            url: string;
          }>
        ).map((link) => (
          <li key={link.url}>
            <a href={link.url} target="_blank" rel="noopener noreferrer">
              {link.text}
            </a>
          </li>
        ))}
      </ol>

      <h2>{t("article6.title")}</h2>
      <ol>
        {(t.raw("article6.items") as string[]).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>

      <h2>{t("article7.title")}</h2>
      <p>
        {t("article7.content")}
        {qa ? (
          <a href={qa} target="_blank" rel="noopener noreferrer">
            {t("article7.linkText")}
          </a>
        ) : (
          t("article7.linkText")
        )}
        {t("article7.suffix")}
      </p>
    </AgreementDocument>
  );
};
