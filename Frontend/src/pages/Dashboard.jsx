import { useState, useEffect } from "react";
import {
  FaFilePdf,
  FaComments,
  FaRegCommentDots,
  FaStar,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import UploadCard from "../components/UploadCard";
import ChatBox from "../components/ChatBox";
import HistorySidebar from "../components/HistorySidebar";
import SourceModal from "../components/SourceModal";
import API from "../services/api";
import { useAppTheme } from "../context/ThemeContext";

function Dashboard() {
  const { theme } = useAppTheme();
  const darkMode = theme === "dark";

  const [sessions, setSessions] = useState([
    {
      id: Date.now(),
      title: "New Chat",
      messages: [],
      history: [],
      fileName: "",
    },
  ]);

  const [currentSession, setCurrentSession] = useState(0);
  const [recentFiles, setRecentFiles] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);

  const activeSession = sessions[currentSession];

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const res = await API.get("/documents");
      setRecentFiles(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Dashboard document loading error:", error);
    }
  };

  const updateMessages = (value) => {
    setSessions((prev) =>
      prev.map((session, index) =>
        index === currentSession
          ? {
              ...session,
              messages:
                typeof value === "function" ? value(session.messages) : value,
            }
          : session,
      ),
    );
  };

  const updateHistory = (value) => {
    setSessions((prev) =>
      prev.map((session, index) =>
        index === currentSession
          ? {
              ...session,
              history:
                typeof value === "function" ? value(session.history) : value,
            }
          : session,
      ),
    );
  };

  // Update PDF filename for the active chat session
  const updateFile = (name) => {
    setSessions((prev) =>
      prev.map((session, index) =>
        index === currentSession ? { ...session, fileName: name } : session,
      ),
    );
  };

  const totalMessages = sessions.reduce(
    (total, session) => total + session.messages.length,
    0,
  );

  const pageBackground = darkMode
    ? "bg-[#0b0d14] text-white"
    : "bg-slate-50 text-slate-900";

  const panelStyle = darkMode
    ? "border border-white/[0.07] bg-[#111522]"
    : "border border-slate-200 bg-white shadow-sm";

  const headingColor = darkMode ? "text-white" : "text-slate-900";
  const secondaryColor = darkMode ? "text-slate-400" : "text-slate-600";
  const mutedColor = darkMode ? "text-slate-500" : "text-slate-500";
  const borderColor = darkMode ? "border-white/[0.07]" : "border-slate-200";

  return (
    <div
      className={`app-shell min-h-screen transition-colors duration-300 ${pageBackground}`}
    >
      <div className="w-full min-w-0">
        <Navbar />

        <main className="mx-auto max-w-[1900px] px-4 py-6 sm:px-6 xl:px-8">
          {/* WELCOME HEADER */}
          <section className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-indigo-400">
                <FaStar />
                AI Research Workspace
              </div>

              <h1
                className={`text-2xl font-bold tracking-tight sm:text-3xl xl:text-4xl ${headingColor}`}
              >
                Your Knowledge,{" "}
                <span className="gradient-text">Intelligently Connected.</span>
              </h1>

              <p
                className={`mt-3 max-w-2xl text-sm leading-relaxed ${secondaryColor}`}
              >
                Upload your documents, explore information, and get intelligent
                answers powered by AI.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start lg:self-auto">
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                <span className="text-xs font-semibold text-emerald-500">
                  AI System Active
                </span>
              </div>
            </div>
          </section>

          {/* STATISTICS */}
          <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {/* Documents */}
            <div
              className={`panel panel-hover flex items-center justify-between p-5 ${panelStyle}`}
            >
              <div>
                <p className={`text-xs font-medium ${secondaryColor}`}>
                  Total Documents
                </p>

                <h2
                  className={`mt-2 text-3xl font-bold tabular-nums ${headingColor}`}
                >
                  {recentFiles.length}
                </h2>

                <p className={`mt-1 text-[11px] ${mutedColor}`}>
                  Your document library
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                <FaFilePdf size={20} />
              </div>
            </div>

            {/* Conversations */}
            <div
              className={`panel panel-hover flex items-center justify-between p-5 ${panelStyle}`}
            >
              <div>
                <p className={`text-xs font-medium ${secondaryColor}`}>
                  Conversations
                </p>

                <h2
                  className={`mt-2 text-3xl font-bold tabular-nums ${headingColor}`}
                >
                  {sessions.length}
                </h2>

                <p className={`mt-1 text-[11px] ${mutedColor}`}>
                  Your chat sessions
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400">
                <FaComments size={20} />
              </div>
            </div>

            {/* Messages */}
            <div
              className={`panel panel-hover flex items-center justify-between p-5 ${panelStyle}`}
            >
              <div>
                <p className={`text-xs font-medium ${secondaryColor}`}>
                  Total Messages
                </p>

                <h2
                  className={`mt-2 text-3xl font-bold tabular-nums ${headingColor}`}
                >
                  {totalMessages}
                </h2>

                <p className={`mt-1 text-[11px] ${mutedColor}`}>
                  AI interactions
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                <FaRegCommentDots size={20} />
              </div>
            </div>
          </section>

          {/* MAIN RESEARCH WORKSPACE */}
          <section className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[250px_minmax(0,1fr)_300px]">
            {/* LEFT SIDEBAR */}
            <aside className="min-w-0">
              <div className={`panel sticky top-5 p-3 ${panelStyle}`}>
                <div className="px-3 pb-3 pt-2">
                  <p
                    className={`text-[10px] font-bold uppercase tracking-[0.18em] ${mutedColor}`}
                  >
                    Workspace Navigation
                  </p>
                </div>

                <Sidebar
                  sessions={sessions}
                  currentSession={currentSession}
                  setCurrentSession={setCurrentSession}
                  setSessions={setSessions}
                  fileName={activeSession?.fileName || ""}
                  darkMode={darkMode}
                />
              </div>
            </aside>

            {/* CENTER WORKSPACE */}
            <section className="min-w-0 space-y-5">
              {/* DOCUMENT UPLOAD */}
              <div className={`panel p-4 sm:p-5 ${panelStyle}`}>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                      Document Input
                    </p>

                    <h2
                      className={`mt-1 text-lg font-semibold ${headingColor}`}
                    >
                      Add your knowledge
                    </h2>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                    <FaFilePdf size={18} />
                  </div>
                </div>

                <UploadCard
                  setFileName={updateFile}
                  setRecentFiles={setRecentFiles}
                  darkMode={darkMode}
                />
              </div>

              {/* AI CHAT */}
              <div className={`panel overflow-hidden ${panelStyle}`}>
                <div
                  className={`flex items-center justify-between gap-3 border-b px-4 py-4 sm:px-5 ${borderColor}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                      <FaStar />
                    </div>

                    <div>
                      <h2 className={`text-sm font-semibold ${headingColor}`}>
                        AI Research Assistant
                      </h2>

                      <p className={`mt-1 text-[11px] ${mutedColor}`}>
                        Ask questions across your documents
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1 text-[10px] text-emerald-500">
                    Online
                  </span>
                </div>

                <div className="p-3 sm:p-4">
                  <ChatBox
                    messages={activeSession?.messages || []}
                    setMessages={updateMessages}
                    history={activeSession?.history || []}
                    setHistory={updateHistory}
                    sessions={sessions}
                    setSessions={setSessions}
                    currentSession={currentSession}
                    darkMode={darkMode}
                  />
                </div>
              </div>
            </section>

            {/* RIGHT SIDEBAR */}
            <aside className="min-w-0">
              <div className={`panel sticky top-5 p-3 ${panelStyle}`}>
                <div className={`mb-3 border-b px-3 pb-3 pt-2 ${borderColor}`}>
                  <p
                    className={`text-[10px] font-bold uppercase tracking-[0.18em] ${mutedColor}`}
                  >
                    Your Library
                  </p>

                  <h2 className={`mt-2 text-sm font-semibold ${headingColor}`}>
                    Recent Activity
                  </h2>
                </div>

                <HistorySidebar
                  chats={activeSession?.history || []}
                  setHistory={updateHistory}
                  onSelect={setSelectedChat}
                  recentFiles={recentFiles}
                />
              </div>
            </aside>
          </section>

          {/* FOOTER */}
          <footer
            className={`mt-8 flex flex-col items-center justify-between gap-2 border-t py-5 sm:flex-row ${borderColor}`}
          >
            <p className={`text-[11px] ${mutedColor}`}>
              DocuTrust AI · Intelligent Document Research
            </p>

            <p className={`text-[11px] ${mutedColor}`}>
              Powered by AI and Retrieval-Augmented Generation
            </p>
          </footer>
        </main>

        <SourceModal
          chat={selectedChat}
          onClose={() => setSelectedChat(null)}
        />
      </div>
    </div>
  );
}

export default Dashboard;
