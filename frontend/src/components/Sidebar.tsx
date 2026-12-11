
import {
  LayoutDashboard,
  FileText,
  Settings,
  Plus,
  Brain,
  X,
  History,
} from "lucide-react";
import type { DashboardView } from "../pages/Dashboard";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  activeView: DashboardView;
  onNavigate: (view: DashboardView) => void;
  onNewMeeting: () => void;
};

export default function Sidebar({
  isOpen,
  onClose,
  activeView,
  onNavigate,
  onNewMeeting,
}: SidebarProps) {
  function navigate(view: DashboardView) {
    onNavigate(view);
    onClose();
  }

  const navItems = [
    {
      label: "Dashboard",
      view: "dashboard" as DashboardView,
      icon: LayoutDashboard,
    },
    {
      label: "My Meetings",
      view: "meetings" as DashboardView,
      icon: FileText,
    },
    {
      label: "AI Summary History",
      view: "history" as DashboardView,
      icon: History,
    },
  ];

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white p-5 transition-transform duration-300 md:sticky md:top-0 md:h-screen md:w-64 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2 text-white">
              <Brain size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                MeetMind AI
              </h1>
              <p className="text-xs text-slate-500">
                Meeting intelligence
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <button
          type="button"
          onClick={onNewMeeting}
          className="mb-8 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          New Meeting
        </button>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.view;

            return (
              <button
                key={item.view}
                type="button"
                onClick={() => navigate(item.view)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left font-medium transition ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto">
          <button
            type="button"
            onClick={() => navigate("dashboard")}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-slate-600 hover:bg-slate-100"
          >
            <Settings size={19} />
            Settings
          </button>

          <p className="mt-5 text-xs text-slate-400">
            MeetMind AI · v1.0
          </p>
        </div>
      </aside>
    </>
  );
}
