import { useState, useCallback } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "../Navbar";

function createSession() {
  return {
    id: Date.now() + Math.random(),
    title: "New Chat",
    messages: [],
    history: [],
    fileName: "",
  };
}

function AppLayout() {
  const [sessions, setSessions] = useState(() => [createSession()]);
  const [currentSessionId, setCurrentSessionId] = useState(null);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const activeSession =
    sessions.find((session) => session.id === currentSessionId) ||
    sessions[0];

  const currentSession = sessions.findIndex(
    (session) => session.id === activeSession?.id
  );

  const selectSession = useCallback((id) => {
    setCurrentSessionId(id);
    setMobileSidebarOpen(false);
  }, []);

  const createNewChat = useCallback(() => {
    const newSession = createSession();

    setSessions((previous) => [newSession, ...previous]);
    setCurrentSessionId(newSession.id);
    setMobileSidebarOpen(false);
  }, []);

  const updateActiveSession = useCallback(
    (updates) => {
      if (!activeSession) return;

      setSessions((previous) =>
        previous.map((session) =>
          session.id === activeSession.id
            ? { ...session, ...updates }
            : session
        )
      );
    },
    [activeSession?.id]
  );

  const deleteSession = useCallback(
    (id) => {
      const remaining = sessions.filter(
        (session) => session.id !== id
      );

      if (remaining.length === 0) {
        const freshSession = createSession();
        setSessions([freshSession]);
        setCurrentSessionId(freshSession.id);
        return;
      }

      setSessions(remaining);

      if (id === activeSession?.id) {
        setCurrentSessionId(remaining[0].id);
      }
    },
    [sessions, activeSession?.id]
  );

  return (
    <div className="app-shell">
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSession?.id}
        onSelectSession={selectSession}
        onNewChat={createNewChat}
        onDeleteSession={deleteSession}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() =>
          setSidebarCollapsed((previous) => !previous)
        }
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="app-main">
        <Navbar
          onOpenSidebar={() => setMobileSidebarOpen(true)}
        />

        <main className="app-page">
          <Outlet
            context={{
              sessions,
              setSessions,
              activeSession,
              currentSession,
              updateActiveSession,
              createNewChat,
              selectSession,
            }}
          />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;