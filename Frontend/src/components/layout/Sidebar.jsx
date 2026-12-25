
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  FaRobot,
  FaComments,
  FaFolderOpen,
  FaCloudUploadAlt,
  FaHistory,
  FaCog,
  FaUserCircle,
  FaPlus,
  FaSearch,
  FaTrash,
  FaChevronLeft,
  FaChevronRight,
  FaTimes,
} from "react-icons/fa";

import { useAppTheme } from "../../context/ThemeContext";

function Sidebar({
  sessions = [],
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const [search, setSearch] = useState("");

  const navigate = useNavigate();
  const { theme } = useAppTheme();
  const darkMode = theme === "dark";

  const navigation = [
    { label: "Chat", path: "/app/chat", icon: FaComments },
    { label: "Documents", path: "/app/documents", icon: FaFolderOpen },
    { label: "Upload", path: "/app/upload", icon: FaCloudUploadAlt },
    { label: "History", path: "/app/history", icon: FaHistory },
    { label: "Settings", path: "/app/settings", icon: FaCog },
    { label: "Profile", path: "/app/profile", icon: FaUserCircle },
  ];

  const filteredSessions = sessions.filter((session) =>
    (session.title || "New Chat")
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  const colors = darkMode
    ? {
        background: "bg-[#080808]",
        border: "border-[#242424]",
        primary: "text-[#eeeeee]",
        secondary: "text-[#999999]",
        muted: "text-[#686868]",
        hover: "hover:bg-[#191919]",
        active: "bg-[#211b16] text-[#e6c3a3] border-[#a47755]/30",
        search: "bg-[#141414] border-[#292929]",
        recentActive: "bg-[#191919]",
      }
    : {
        background: "bg-white",
        border: "border-[#e8e8e8]",
        primary: "text-[#171717]",
        secondary: "text-[#737373]",
        muted: "text-[#a3a3a3]",
        hover: "hover:bg-[#f5f5f5]",
        active: "bg-[#f0ebe7] text-[#805333] border-[#e2d5ca]",
        search: "bg-[#f7f7f7] border-[#e5e5e5]",
        recentActive: "bg-[#f5f1ed]",
      };

  const handleNewChat = () => {
    onNewChat?.();
    navigate("/app/chat");
    onCloseMobile?.();
  };

  const handleSessionSelect = (id) => {
    onSelectSession?.(id);
    navigate("/app/chat");
    onCloseMobile?.();
  };

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex h-dvh flex-col
          border-r transition-all duration-300 ease-in-out
          ${colors.background} ${colors.border}
          w-[270px]
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:relative md:translate-x-0
          ${collapsed
            ? "md:w-[76px] md:min-w-[76px]"
            : "md:w-[270px] md:min-w-[270px]"}
        `}
      >
        {/* Brand */}
        <div
          className={`flex h-[68px] shrink-0 items-center justify-between border-b px-4 ${colors.border}`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1d1d1d]">
              <FaRobot className="text-lg text-[#b58a67]" />
            </div>

            <div className={`${collapsed ? "md:hidden" : ""} min-w-0`}>
              <h1 className={`text-[15px] font-semibold ${colors.primary}`}>
                DocuTrust <span className="text-[#b58a67]">AI</span>
              </h1>
              <p className={`mt-0.5 text-[9px] tracking-[1.5px] ${colors.muted}`}>
                DOCUMENT WORKSPACE
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className={`rounded-lg p-2 ${colors.secondary} hover:bg-[#222222] md:hidden`}
            aria-label="Close sidebar"
          >
            <FaTimes />
          </button>
        </div>

        {/* New Chat */}
        <div className="px-3 pt-5">
          <button
            type="button"
            onClick={handleNewChat}
            title="New Chat"
            className="
              flex h-10 w-full items-center justify-center gap-3
              rounded-xl border border-[#a47755]/25
              bg-[#a47755]/10 px-3 text-sm font-medium
              text-[#c49a77] transition-all duration-200
              hover:border-[#a47755]/50 hover:bg-[#a47755]/20
              active:scale-[0.98]
            "
          >
            <FaPlus className="shrink-0 text-xs" />
            <span className={collapsed ? "md:hidden" : ""}>New Chat</span>
          </button>
        </div>

        {/* Navigation */}
        <div className="px-3 pt-8">
          <p
            className={`mb-3 px-3 text-[10px] font-semibold uppercase tracking-[1.5px] ${colors.muted} ${
              collapsed ? "md:hidden" : ""
            }`}
          >
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  title={collapsed ? item.label : ""}
                  className={({ isActive }) => `
                    group flex h-10 items-center gap-3 rounded-lg
                    border px-3 text-[13px] font-medium
                    transition-all duration-200
                    ${isActive
                      ? colors.active
                      : `border-transparent ${colors.secondary} ${colors.hover}`}
                    ${collapsed ? "md:justify-center md:px-0" : ""}
                  `}
                >
                  <Icon className="shrink-0 text-[15px] opacity-80 transition group-hover:opacity-100" />

                  <span className={collapsed ? "md:hidden" : ""}>
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Recent Chats */}
        <div className="mt-8 flex min-h-0 flex-1 flex-col px-3">
          <div className={`mb-3 flex items-center justify-between px-3 ${collapsed ? "md:hidden" : ""}`}>
            <p className={`text-[10px] font-semibold uppercase tracking-[1.5px] ${colors.muted}`}>
              Recent Chats
            </p>

            <span className={`text-[11px] ${colors.muted}`}>
              {sessions.length}
            </span>
          </div>

          {!collapsed && (
            <div className={`mb-3 flex h-9 items-center gap-2 rounded-lg border px-3 ${colors.search}`}>
              <FaSearch className={colors.muted} size={11} />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search conversations"
                aria-label="Search conversations"
                className={`
                  min-w-0 flex-1 bg-transparent text-xs outline-none
                  ${colors.primary}
                  ${darkMode
                    ? "placeholder:text-[#686868]"
                    : "placeholder:text-[#a3a3a3]"}
                `}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className={colors.muted}
                >
                  <FaTimes size={11} />
                </button>
              )}
            </div>
          )}

          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
            {!collapsed &&
              filteredSessions.map((session) => {
                const isActive = session.id === activeSessionId;

                return (
                  <div
                    key={session.id}
                    className={`
                      group flex items-center gap-1 rounded-lg
                      transition-colors duration-200
                      ${isActive ? colors.recentActive : colors.hover}
                    `}
                  >
                    <button
                      type="button"
                      onClick={() => handleSessionSelect(session.id)}
                      className={`
                        min-w-0 flex-1 truncate px-3 py-2.5
                        text-left text-xs
                        ${isActive ? colors.primary : colors.secondary}
                      `}
                      title={session.title || "New Chat"}
                    >
                      <span className="block truncate">
                        {session.title || "New Chat"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteSession?.(session.id)}
                      title="Delete conversation"
                      aria-label="Delete conversation"
                      className="
                        mr-1 rounded-md p-2 text-[#777777]
                        opacity-100 transition
                        hover:bg-red-500/10 hover:text-red-400
                        md:opacity-0 md:group-hover:opacity-100
                        focus:opacity-100
                      "
                    >
                      <FaTrash size={10} />
                    </button>
                  </div>
                );
              })}

            {!collapsed && filteredSessions.length === 0 && (
              <div className="px-3 py-6 text-center">
                <FaComments className={`mx-auto mb-2 text-lg ${colors.muted}`} />
                <p className={`text-xs ${colors.muted}`}>
                  {search ? "No conversations found." : "No chats yet."}
                </p>
                {!search && (
                  <p className={`mt-1 text-[10px] ${colors.muted}`}>
                    Start a new conversation.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom */}
        <div className={`shrink-0 border-t p-3 ${colors.border}`}>
          <div className="flex items-center justify-between">
            <div className={collapsed ? "md:hidden" : ""}>
              <p className={`text-xs font-medium ${colors.primary}`}>
                DocuTrust AI
              </p>
              <p className={`mt-1 text-[10px] ${colors.muted}`}>
                Intelligent workspace
              </p>
            </div>

            <button
              type="button"
              onClick={onToggleCollapse}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label="Toggle sidebar"
              className={`
                hidden h-8 w-8 items-center justify-center rounded-lg
                ${colors.secondary} transition ${colors.hover} md:flex
                ${collapsed ? "mx-auto" : ""}
              `}
            >
              {collapsed
                ? <FaChevronRight size={12} />
                : <FaChevronLeft size={12} />}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
