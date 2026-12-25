
import { useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  FaSearch,
  FaComments,
  FaRegClock,
  FaArrowRight,
  FaTrash,
} from "react-icons/fa";

import { useAppTheme } from "../context/ThemeContext";

function HistoryPage() {
  const { sessions, activeSession, selectSession } = useOutletContext();
  const { theme } = useAppTheme();
  const navigate = useNavigate();

  const darkMode = theme === "dark";
  const [search, setSearch] = useState("");

  const panel = darkMode
    ? "border-[#38291f] bg-[#17120f] text-[#e8ddd3]"
    : "border-[#e8d9cc] bg-white text-[#34271e]";

  const secondary = darkMode
    ? "text-[#a18d7d]"
    : "text-[#907663]";

  const conversations = useMemo(() => {
    return [...sessions]
      .filter((session) => session.messages?.length > 0)
      .sort((a, b) => b.id - a.id);
  }, [sessions]);

  const filteredConversations = conversations.filter((session) => {
    const title = session.title || "";
    const messages = session.messages || [];

    const messageText = messages
      .map((message) => message.text || "")
      .join(" ");

    const searchText = `${title} ${messageText}`.toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  const openConversation = (session) => {
    selectSession(session.id);
    navigate("/app/chat");
  };

  const formatDate = (id) => {
    const date = new Date(Number(id));

    if (Number.isNaN(date.getTime())) return "Previous conversation";

    return date.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <section className="mx-auto w-full max-w-5xl animate-page-enter space-y-7">

      {/* HEADER */}
      <div>
        <p className={`mb-2 text-xs font-semibold uppercase tracking-[0.2em] ${secondary}`}>
          Your workspace
        </p>

        <h1 className="text-2xl font-bold sm:text-3xl">
          Chat History
        </h1>

        <p className={`mt-2 text-sm ${secondary}`}>
          Find and continue your previous conversations.
        </p>
      </div>

      {/* SEARCH */}
      <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${panel}`}>
        <FaSearch className={secondary} />

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search conversations..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-[#96877c]"
        />

        {search && (
          <button
            onClick={() => setSearch("")}
            className={secondary}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      {/* HISTORY COUNT */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Previous conversations</h2>

        <span className={`text-xs ${secondary}`}>
          {filteredConversations.length} conversations
        </span>
      </div>

      {/* CONVERSATIONS */}
      {filteredConversations.length === 0 ? (
        <div className={`rounded-2xl border p-12 text-center ${panel}`}>
          <FaComments className="mx-auto mb-4 text-4xl text-[#c18c62]" />

          <h3 className="font-semibold">
            {search ? "No conversations found" : "No chat history yet"}
          </h3>

          <p className={`mt-2 text-sm ${secondary}`}>
            {search
              ? "Try another search term."
              : "Your conversations will appear here after you start chatting."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredConversations.map((session) => {
            const firstUserMessage = session.messages?.find(
              (message) => message.type === "user"
            );

            const preview =
              firstUserMessage?.text || "No message preview available";

            const isActive = activeSession?.id === session.id;

            return (
              <div
                key={session.id}
                className={`group flex items-center gap-4 rounded-2xl border p-4 transition hover:border-[#a87955] sm:p-5 ${panel}`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#805333]/15 text-[#c18c62]">
                  <FaComments size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-semibold">
                      {session.title || "New Chat"}
                    </h3>

                    {isActive && (
                      <span className="rounded-full bg-[#805333]/15 px-2 py-1 text-[10px] text-[#c18c62]">
                        Current
                      </span>
                    )}
                  </div>

                  <p className={`mt-1 truncate text-xs ${secondary}`}>
                    {preview}
                  </p>

                  <div className={`mt-2 flex flex-wrap items-center gap-3 text-[10px] ${secondary}`}>
                    <span className="flex items-center gap-1">
                      <FaRegClock />
                      {formatDate(session.id)}
                    </span>

                    <span>
                      {session.messages?.length || 0} messages
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => openConversation(session)}
                  className="flex shrink-0 items-center gap-2 rounded-xl bg-[#805333] px-3 py-2.5 text-xs font-medium text-white transition hover:bg-[#684326]"
                >
                  <span className="hidden sm:inline">Open chat</span>
                  <FaArrowRight />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default HistoryPage;
