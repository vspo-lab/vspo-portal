"use client";

import { styled } from "@mui/material/styles";
import Image from "next/image";
import { BrandIcon } from "@/features/shared/components/Elements/Icon/BrandIcon";
import type { Platform } from "@/features/shared/domain/video";

const TwitchIcon = styled(BrandIcon)(() => ({
  color: "black",
}));

type PlatformIconProps = { platform: Platform };

export const PlatformIcon: React.FC<PlatformIconProps> = ({ platform }) => {
  switch (platform) {
    case "youtube":
      return (
        <Image
          src="/youtube_social_icon_red.png"
          alt="Youtube Icon"
          style={{ objectFit: "cover" }}
          height={20}
          width={28}
          unoptimized
        />
      );
    case "twitch":
      return <TwitchIcon brand="twitch" style={{ height: "20px" }} />;
    case "twitcasting":
      return (
        <Image
          src="/twitcasting-icon.png"
          alt="Twitcasting"
          width={20}
          height={20}
          unoptimized
        />
      );
    case "niconico":
      return (
        <Image
          src="/nc-icon.png"
          alt="niconico"
          width={20}
          height={20}
          unoptimized
        />
      );
    default:
      return null;
  }
};
