
import { useState, useEffect } from "react";
import {
  FaFilePdf,
  FaStar,
  FaArrowRight,
} from "react-icons/fa";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import UploadCard from "../components/UploadCard";
import ChatBox from "../components/ChatBox";
import HistorySidebar from "../components/HistorySidebar";
import SourceModal from "../components/SourceModal";
import API from "../services/api";

function Dashboard() {
  // Keep the workspace in dark mode
  const darkMode = true;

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
                typeof value === "function"
                  ? value(session.messages)
                  : value,
            }
          : session
      )
    );
  };

  const updateHistory = (value) => {
    setSessions((prev) =>
      prev.map((session, index) =>
        index === currentSession
          ? {
              ...session,
              history:
                typeof value === "function"
                  ? value(session.history)
                  : value,
            }
          : session
      )
    );
  };

  const updateFile = (name) => {
    setSessions((prev) =>
      prev.map((session, index) =>
        index === currentSession
          ? { ...session, fileName: name }
          : session
      )
    );
  };

  return (
    <div className="min-h-screen bg-[#090807] text-[#f5eee8]">
      <Navbar />

      <main className="mx-auto max-w-[1900px] px-3 py-5 sm:px-5 lg:px-7">

        {/* WORKSPACE HEADER */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#c18b62]">
              <FaStar />
              Your AI Workspace
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome to DocuTrust AI
            </h1>

            <p className="mt-2 text-sm text-[#96877c]">
              Your documents. Your knowledge. One intelligent workspace.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-2.5">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span className="text-xs font-semibold text-emerald-400">
              AI Systems Operational
            </span>
          </div>
        </header>

        {/* MAIN WORKSPACE */}
        <section className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[245px_minmax(0,1fr)_285px]">

          {/* LEFT SIDEBAR */}
          <aside className="min-w-0">
            <div className="overflow-hidden rounded-2xl border border-[#30241c] bg-[#15110e] p-3 shadow-xl shadow-black/20 transition-colors duration-300">
              <div className="px-3 pb-3 pt-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#887568]">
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
          <section className="min-w-0 space-y-4">

            {/* UPLOAD AREA */}
            <div className="overflow-hidden rounded-2xl border border-[#30241c] bg-[#15110e] p-4 shadow-xl shadow-black/20 transition-all duration-300 hover:border-[#493526] sm:p-5">

              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#c18b62]">
                    <FaFilePdf />
                    Document Workspace
                  </div>

                  <h2 className="text-lg font-semibold text-[#f5eee8]">
                    Add your knowledge
                  </h2>

                  <p className="mt-1 text-xs text-[#96877c]">
                    Upload PDF documents to start researching with AI.
                  </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#493526] bg-[#251a14] text-[#d6a77d]">
                  <FaFilePdf size={17} />
                </div>
              </div>

              <UploadCard
                setFileName={updateFile}
                setRecentFiles={setRecentFiles}
                darkMode={darkMode}
              />
            </div>

            {/* CHAT AREA */}
            <div className="overflow-hidden rounded-2xl border border-[#30241c] bg-[#15110e] shadow-xl shadow-black/20 transition-all duration-300 hover:border-[#493526]">

              {/* CHAT HEADER */}
              <div className="flex items-center justify-between gap-3 border-b border-[#30241c] px-4 py-4 sm:px-5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#493526] bg-[#251a14] text-[#d6a77d]">
                    <FaStar />
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-[#f5eee8]">
                      AI Research Assistant
                    </h2>

                    <p className="mt-1 text-[11px] text-[#96877c]">
                      Ask anything about your documents
                    </p>
                  </div>
                </div>

                <span className="flex shrink-0 items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-1.5 text-[10px] font-medium text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Online
                </span>
              </div>

              {/* CHAT CONTENT */}
              <div className="p-3 sm:p-5">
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
            <div className="overflow-hidden rounded-2xl border border-[#30241c] bg-[#15110e] p-3 shadow-xl shadow-black/20 transition-colors duration-300 hover:border-[#493526] xl:sticky xl:top-5">

              <div className="mb-3 border-b border-[#30241c] px-3 pb-4 pt-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#887568]">
                  Your Library
                </p>

                <h2 className="mt-2 text-sm font-semibold text-[#f5eee8]">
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
        <footer className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#30241c] py-5 text-center sm:flex-row sm:text-left">
          <p className="text-[11px] text-[#887568]">
            © DocuTrust AI · Intelligent Document Research
          </p>

          <p className="flex items-center gap-2 text-[11px] text-[#887568]">
            Powered by AI and RAG Technology
            <FaArrowRight className="text-[#c18b62]" />
          </p>
        </footer>
      </main>

      {/* SOURCE MODAL */}
      <SourceModal
        chat={selectedChat}
        onClose={() => setSelectedChat(null)}
      />
    </div>
  );
}

export default Dashboard;
