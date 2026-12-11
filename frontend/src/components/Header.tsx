
import { Search, Bell, Menu } from "lucide-react";
import type { DashboardView } from "../pages/Dashboard";

type HeaderProps = {
  onMenuClick: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeView: DashboardView;
};

export default function Header({
  onMenuClick,
  searchQuery,
  onSearchChange,
  activeView,
}: HeaderProps) {
  const pageTitle =
    activeView === "meetings"
      ? "My Meetings"
      : activeView === "history"
      ? "AI Summary History"
      : "Dashboard";

  return (
    <header className="flex min-h-20 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-slate-900 sm:text-xl">
            {pageTitle}
          </h2>
          <p className="hidden text-sm text-slate-500 sm:block">
            Your meeting workspace at a glance.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-2 py-2 sm:px-3">
          <Search size={17} className="shrink-0 text-slate-400" />
          <input
            type="search"
            placeholder="Search meetings..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            className="w-24 min-w-0 bg-transparent text-sm outline-none sm:w-40 lg:w-56"
          />
        </div>

        <button
          className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 sm:block"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
          H
        </div>
      </div>
    </header>
  );
}
