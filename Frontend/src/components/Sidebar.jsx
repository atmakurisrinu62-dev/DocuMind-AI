
import { useState } from "react";
import {
  FaPlus,
  FaComments,
  FaTrash,
  FaFilePdf,
  FaRobot,
  FaSearch,
  FaChevronRight,
  FaLayerGroup,
} from "react-icons/fa";

function Sidebar({
  sessions,
  currentSession,
  setCurrentSession,
  setSessions,
  fileName,
}) {
  const [search, setSearch] = useState("");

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
    setSearch("");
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

  const filteredSessions = sessions
    .map((chat, index) => ({ ...chat, originalIndex: index }))
    .filter((chat) =>
      (chat.title || "New Chat")
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  return (
    <aside className="w-full text-[#E8DDD4]">

      {/* BRAND */}
      <div className="flex items-center gap-3 px-2 py-4 mb-5">
        <div className="w-10 h-10 rounded-xl bg-[#38271E] border border-[#654633]/50 flex items-center justify-center text-[#D6A77D] shadow-lg">
          <FaRobot size={19} />
        </div>

        <div>
          <h2 className="text-sm font-bold tracking-wide">
            DocuTrust AI
          </h2>
          <p className="text-[11px] text-[#927E70] mt-1">
            Intelligent Workspace
          </p>
        </div>
      </div>

      {/* NEW CHAT */}
      <button
        onClick={createNewChat}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl
        bg-[#38271E] hover:bg-[#4A3326]
        border border-[#654633]/50
        text-[#F4E6DA] text-sm font-semibold
        transition-all duration-300 hover:scale-[1.02]
        active:scale-[0.98] shadow-md"
      >
        <FaPlus size={13} />
        New Chat
      </button>

      {/* SEARCH */}
      <div className="mt-6 relative">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8C7768]" size={13} />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search conversations..."
          className="w-full rounded-xl border border-[#382B23]
          bg-[#17120F] py-2.5 pl-9 pr-3 text-xs text-[#E8DDD4]
          placeholder:text-[#78675B] outline-none
          focus:border-[#956A4D] transition-all duration-300"
        />
      </div>

      {/* CONVERSATIONS */}
      <div className="mt-7">

        <div className="flex items-center justify-between px-2 mb-3">
          <div className="flex items-center gap-2 text-[#A99484]">
            <FaComments size={12} />
            <h3 className="text-[10px] font-bold uppercase tracking-[0.16em]">
              Conversations
            </h3>
          </div>

          <span className="text-[10px] bg-[#292019] border border-[#49372B] text-[#BCA38F] px-2 py-1 rounded-md">
            {sessions.length}
          </span>
        </div>

        <div className="space-y-1 max-h-72 overflow-y-auto pr-1 custom-scrollbar">

          {filteredSessions.map((chat) => {
            const index = chat.originalIndex;
            const active = currentSession === index;

            return (
              <div
                key={chat.id}
                onClick={() => setCurrentSession(index)}
                className={`group flex items-center justify-between gap-2
                px-3 py-3 rounded-xl cursor-pointer border
                transition-all duration-300 hover:translate-x-1
                ${
                  active
                    ? "bg-[#302219] border-[#76543B]/60 text-[#F4E6DA]"
                    : "bg-transparent border-transparent text-[#A99484] hover:bg-[#211914] hover:text-[#E8DDD4]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FaComments
                    size={12}
                    className={active ? "text-[#D6A77D]" : "text-[#806B5C]"}
                  />

                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">
                      {chat.title || "New Chat"}
                    </p>

                    <p className="text-[10px] mt-1 text-[#806F62]">
                      {chat.messages?.length || 0} messages
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {active && (
                    <FaChevronRight
                      size={9}
                      className="text-[#D6A77D]"
                    />
                  )}

                  {sessions.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteChat(index);
                      }}
                      title="Delete conversation"
                      className="p-2 rounded-lg opacity-0
                      group-hover:opacity-100
                      text-[#A99484] hover:text-red-400
                      hover:bg-red-500/10 transition-all duration-200"
                    >
                      <FaTrash size={10} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {filteredSessions.length === 0 && (
            <p className="text-center text-xs text-[#806F62] py-5">
              No conversations found.
            </p>
          )}
        </div>
      </div>

      {/* ACTIVE DOCUMENT */}
      <div className="mt-8">
        <div className="flex items-center gap-2 px-2 mb-3 text-[#A99484]">
          <FaFilePdf size={12} />
          <h3 className="text-[10px] font-bold uppercase tracking-[0.16em]">
            Active Document
          </h3>
        </div>

        <div className="p-3 rounded-xl bg-[#17120F] border border-[#382B23] hover:border-[#76543B]/60 transition-all duration-300">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400">
              <FaFilePdf size={15} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#E8DDD4]">
                PDF Document
              </p>

              <p className="text-[10px] text-[#927E70] mt-1 truncate">
                {fileName || "No document selected"}
              </p>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#382B23] flex justify-between">
            <span className="text-[10px] text-[#806F62]">
              Status
            </span>

            <span className="text-[10px] text-[#C49A76]">
              {fileName ? "Selected" : "Waiting"}
            </span>
          </div>
        </div>
      </div>

      {/* AI STATUS */}
      <div className="mt-7 p-3 rounded-xl bg-[#171A15] border border-[#35412D]">
        <div className="flex items-center gap-2">
          <span className="relative flex w-2 h-2">
            <span className="absolute w-full h-full rounded-full bg-emerald-400 animate-ping opacity-60" />
            <span className="relative w-2 h-2 rounded-full bg-emerald-400" />
          </span>

          <span className="text-xs font-semibold text-emerald-400">
            AI System Active
          </span>
        </div>

        <p className="text-[10px] mt-2 text-[#927E70] leading-relaxed">
          Your document intelligence assistant is ready.
        </p>
      </div>

      {/* FOOTER */}
      <div className="mt-7 pt-4 border-t border-[#382B23] flex items-center gap-2 px-2">
        <FaLayerGroup className="text-[#C49A76]" size={12} />
        <p className="text-[10px] text-[#806F62]">
          DocuTrust AI Workspace
        </p>
      </div>

    </aside>
  );
}

export default Sidebar;
