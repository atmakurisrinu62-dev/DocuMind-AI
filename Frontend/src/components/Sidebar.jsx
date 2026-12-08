import {
  FaPlus,
  FaComments,
  FaTrash,
  FaFilePdf,
  FaFolderOpen,
  FaRobot,
  FaLayerGroup,
  FaChevronRight,
} from "react-icons/fa";

function Sidebar({
  sessions,
  currentSession,
  setCurrentSession,
  setSessions,
  fileName,
  darkMode = true,
}) {
  const createNewChat = () => {
    const newSession = {
      id: Date.now(),
      title: "New Chat",
      messages: [],
      history: [],
      fileName: "",
    };

    setSessions((prev) => [...prev, newSession]);
    setCurrentSession(sessions.length);
  };

  const deleteChat = (index) => {
    if (sessions.length === 1) return;

    setSessions((prev) => prev.filter((_, i) => i !== index));

    setCurrentSession((prev) => {
      if (index < prev) return prev - 1;
      if (index === prev) return Math.min(index, sessions.length - 2);
      return prev;
    });
  };

  const theme = {
    text: darkMode ? "text-white" : "text-slate-900",
    secondary: darkMode ? "text-slate-400" : "text-slate-600",
    muted: darkMode ? "text-slate-500" : "text-slate-500",
    heading: darkMode ? "text-slate-300" : "text-slate-700",
    card: darkMode
      ? "bg-white/[0.025] border-white/[0.07]"
      : "bg-slate-50 border-slate-200",
    count: darkMode
      ? "bg-white/[0.06] border-white/[0.06] text-slate-400"
      : "bg-slate-100 border-slate-200 text-slate-600",
    divider: darkMode ? "border-white/[0.06]" : "border-slate-200",
    inactiveChat: darkMode
      ? "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
      : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  };

  return (
    <aside className={`w-full ${theme.text}`}>
      {/* Workspace Brand */}
      <div className="flex items-center gap-3 px-2 py-3 mb-6">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-950/20 text-white">
          <FaRobot size={21} />
        </div>

        <div className="min-w-0">
          <h2 className={`text-sm font-bold tracking-wide ${theme.text}`}>
            Research Space
          </h2>
          <p className={`text-[11px] mt-1 ${theme.muted}`}>Your AI workspace</p>
        </div>
      </div>

      {/* New Chat */}
      <button
        onClick={createNewChat}
        className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl py-3 font-semibold text-sm transition-all duration-200 shadow-lg shadow-indigo-950/20"
      >
        <FaPlus size={12} />
        Create New Chat
      </button>

      {/* Conversations */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-3 px-2">
          <div className={`flex items-center gap-2 ${theme.heading}`}>
            <FaComments className="text-indigo-400" size={13} />
            <h3 className="text-[11px] font-bold uppercase tracking-[0.13em]">
              Conversations
            </h3>
          </div>

          <span
            className={`text-[10px] border px-2 py-1 rounded-md ${theme.count}`}
          >
            {sessions.length}
          </span>
        </div>

        <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
          {sessions.map((chat, index) => (
            <div
              key={chat.id}
              onClick={() => setCurrentSession(index)}
              className={`group flex items-center justify-between gap-2 rounded-xl px-3 py-3 cursor-pointer transition-all duration-200 border ${
                currentSession === index
                  ? darkMode
                    ? "bg-indigo-500/10 border-indigo-500/25 text-white"
                    : "bg-indigo-50 border-indigo-200 text-indigo-900"
                  : theme.inactiveChat
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <FaComments
                  size={13}
                  className={
                    currentSession === index
                      ? "text-indigo-400 shrink-0"
                      : darkMode
                        ? "text-slate-600 shrink-0"
                        : "text-slate-400 shrink-0"
                  }
                />

                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{chat.title}</p>

                  <p className={`text-[10px] mt-1 ${theme.muted}`}>
                    {chat.history.length} Messages
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {currentSession === index && (
                  <FaChevronRight size={9} className="text-indigo-400" />
                )}

                {sessions.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteChat(index);
                    }}
                    title="Delete conversation"
                    className={`p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/10 transition ${
                      darkMode
                        ? "text-slate-500 hover:text-red-400"
                        : "text-slate-500 hover:text-red-600"
                    }`}
                  >
                    <FaTrash size={11} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Document Section */}
      <div className="mt-8">
        <div className={`flex items-center gap-2 mb-3 px-2 ${theme.heading}`}>
          <FaFolderOpen className="text-indigo-400" size={13} />
          <h3 className="text-[11px] font-bold uppercase tracking-[0.13em]">
            Active Document
          </h3>
        </div>

        <div className={`border rounded-xl p-3 ${theme.card}`}>
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-red-500/10 border border-red-500/10 flex items-center justify-center shrink-0">
              <FaFilePdf className="text-red-400" size={15} />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className={`text-xs font-semibold ${darkMode ? "text-slate-200" : "text-slate-800"}`}
              >
                PDF Document
              </p>

              <p
                className={`text-[10px] mt-1 break-all leading-relaxed ${theme.muted}`}
              >
                {fileName || "No document selected"}
              </p>
            </div>
          </div>

          <div
            className={`mt-3 pt-3 border-t flex items-center justify-between ${theme.divider}`}
          >
            <span className={`text-[10px] ${theme.muted}`}>
              Document status
            </span>
            <span className={`text-[10px] ${theme.secondary}`}>
              {fileName ? "Selected" : "Waiting"}
            </span>
          </div>
        </div>
      </div>

      {/* AI Status */}
      <div
        className={`mt-7 p-3 rounded-xl border ${
          darkMode
            ? "bg-emerald-500/[0.05] border-emerald-500/15"
            : "bg-emerald-50 border-emerald-200"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="relative flex w-2 h-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
            <span className="relative inline-flex rounded-full w-2 h-2 bg-emerald-400" />
          </span>

          <span className="text-xs font-semibold text-emerald-500">
            AI System Active
          </span>
        </div>

        <p className={`text-[10px] mt-2 leading-relaxed ${theme.muted}`}>
          Your intelligent document assistant is ready to help.
        </p>
      </div>

      {/* Footer */}
      <div
        className={`mt-7 pt-4 border-t flex items-center gap-2 px-2 ${theme.divider}`}
      >
        <FaLayerGroup className="text-indigo-400" size={12} />
        <p className={`text-[10px] ${theme.muted}`}>DocuTrust AI Workspace</p>
      </div>
    </aside>
  );
}

export default Sidebar;
