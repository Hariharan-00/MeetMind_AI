
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard, { type DashboardView } from "./pages/Dashboard";

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState<DashboardView>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");

  function handleNewMeeting() {
    setActiveView("dashboard");
    setIsSidebarOpen(false);

    window.setTimeout(() => {
      document.getElementById("new-meeting")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  }

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeView={activeView}
        onNavigate={setActiveView}
        onNewMeeting={handleNewMeeting}
      />

      <div className="min-w-0 flex-1">
        <Header
          onMenuClick={() => setIsSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeView={activeView}
        />

        <main className="min-w-0">
          <Dashboard
            activeView={activeView}
            searchQuery={searchQuery}
            onNewMeeting={handleNewMeeting}
          />
        </main>
      </div>
    </div>
  );
}
