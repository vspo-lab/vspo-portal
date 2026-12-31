"use client";

import { useSearchParams } from "next/navigation";
import type React from "react";
import { useClipQueryParam } from "@/features/clips/hooks/useClipQueryParam";
import type { Clip, Pagination } from "../../../shared/domain/clip";
import { ClipTabsAndListPresenter, type TabOption } from "../presenters";

type ClipTabsAndListProps = {
  clips: Clip[];
  pagination: Pagination;
  orderKey: string;
};

const sortOptions: TabOption[] = [
  { value: "new", label: "New" },
  { value: "popular", label: "Popular" },
];
const orderKeys = ["publishedAt", "viewCount"];

export const ClipTabsAndList: React.FC<ClipTabsAndListProps> = ({
  clips,
  pagination,
  orderKey,
}) => {
  const searchParams = useSearchParams();
  const [selectedOrderKey, selectOrderKey] = useClipQueryParam(
    "orderKey",
    orderKey,
  );
  const [page, selectPage] = useClipQueryParam(
    "page",
    searchParams.get("page") ?? "0",
  );

  return (
    <ClipTabsAndListPresenter
      tabOptions={sortOptions}
      selectedTabIndex={orderKeys.indexOf(selectedOrderKey)}
      onTabChange={(index) => selectOrderKey(orderKeys[index])}
      clips={clips}
      pagination={{ ...pagination, currentPage: Number(page) }}
      onPageChange={(next) => selectPage(String(next))}
    />
  );
};
