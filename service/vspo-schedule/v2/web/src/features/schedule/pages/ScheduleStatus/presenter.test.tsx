import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { ThemeModeProvider } from "@/context/Theme";
import { ScheduleStatusPresenter } from "./presenter";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("./components/EventsContent/presenter", () => ({
  EventsContentPresenter: () => <div data-testid="events-content" />,
}));
vi.mock("./components/LivestreamContent/presenter", () => ({
  LivestreamContentPresenter: () => <div data-testid="livestream-content" />,
}));

// The search dialog is lazy-loaded via next/dynamic; it renders nothing here.
vi.mock("next/dynamic", () => ({
  default: () => () => null,
}));

const defaultProps = {
  livestreamsByDate: {},
  events: [],
  timeZone: "Asia/Tokyo",
  statusFilter: "all" as const,
  onStatusFilterChange: vi.fn(),
  isLoading: false,
  isSearchDialogOpen: false,
  onSearchDialogOpen: vi.fn(),
  onSearchDialogClose: vi.fn(),
  allTabLabel: "All",
};

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeModeProvider>{ui}</ThemeModeProvider>);

describe("ScheduleStatusPresenter", () => {
  it("renders tabs (all, live, upcoming)", () => {
    renderWithTheme(<ScheduleStatusPresenter {...defaultProps} />);
    expect(screen.getByRole("tab", { name: "All" })).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "status.live" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "status.upcoming" }),
    ).toBeInTheDocument();
  });

  it("hides tabs when isArchivePage is true", () => {
    renderWithTheme(
      <ScheduleStatusPresenter {...defaultProps} isArchivePage={true} />,
    );
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
  });

  it("calls onStatusFilterChange on tab click", async () => {
    const onStatusFilterChange = vi.fn();
    renderWithTheme(
      <ScheduleStatusPresenter
        {...defaultProps}
        onStatusFilterChange={onStatusFilterChange}
      />,
    );
    const liveTab = screen.getByRole("tab", { name: "status.live" });
    await userEvent.click(liveTab);
    expect(onStatusFilterChange).toHaveBeenCalledWith("live");
  });

  it("marks content as busy (aria-busy) while loading", () => {
    renderWithTheme(
      <ScheduleStatusPresenter {...defaultProps} isLoading={true} />,
    );
    expect(screen.getByTestId("events-content").parentElement).toHaveAttribute(
      "aria-busy",
      "true",
    );
  });

  it("does not mark content as busy when not loading", () => {
    renderWithTheme(
      <ScheduleStatusPresenter {...defaultProps} isLoading={false} />,
    );
    expect(screen.getByTestId("events-content").parentElement).toHaveAttribute(
      "aria-busy",
      "false",
    );
  });

  it("FAB search button calls onSearchDialogOpen", async () => {
    const onSearchDialogOpen = vi.fn();
    renderWithTheme(
      <ScheduleStatusPresenter
        {...defaultProps}
        onSearchDialogOpen={onSearchDialogOpen}
      />,
    );
    const fab = screen.getByRole("button", { name: /search\.title/i });
    await userEvent.click(fab);
    expect(onSearchDialogOpen).toHaveBeenCalledOnce();
  });

  it("renders events and livestream content", () => {
    renderWithTheme(<ScheduleStatusPresenter {...defaultProps} />);
    expect(screen.getByTestId("events-content")).toBeInTheDocument();
    expect(screen.getByTestId("livestream-content")).toBeInTheDocument();
  });
});
