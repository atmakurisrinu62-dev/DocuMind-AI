import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaRobot, FaMoon, FaSun, FaBell, FaUserCircle } from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import { FiLogOut } from "react-icons/fi";
import API from "../services/api";
import { useAppTheme } from "../context/ThemeContext";

function Navbar() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useAppTheme();
  const darkMode = theme === "dark";

  const [user, setUser] = useState({
    username: "",
    email: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await API.get("/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setUser(res.data);
      } catch (err) {
        console.error("Profile loading error:", err);
      }
    };

    fetchProfile();
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const initials = user.username
    ? user.username.slice(0, 2).toUpperCase()
    : null;

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b backdrop-blur-2xl shadow-lg transition-colors duration-300 ${
        darkMode
          ? "border-white/[0.08] bg-[#0b0d14]/95 shadow-black/10"
          : "border-slate-200 bg-white/95 shadow-slate-200/40"
      }`}
    >
      <div className="mx-auto flex max-w-[1900px] min-h-[76px] items-center justify-between gap-4 px-4 py-4 sm:min-h-[84px] sm:px-6 xl:px-8">
        {/* BRAND */}
        <div className="flex min-w-0 items-center gap-4">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-xl shadow-indigo-950/40 sm:h-14 sm:w-14">
            <FaRobot className="text-2xl text-white sm:text-[27px]" />

            <span
              className={`absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-[3px] ${
                darkMode ? "border-[#0b0d14]" : "border-white"
              } bg-cyan-400`}
            />
          </div>

          <div className="min-w-0">
            <h1
              className={`text-xl font-bold tracking-tight sm:text-2xl ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              DocuTrust <span className="gradient-text">AI</span>
            </h1>

            <p
              className={`mt-1 hidden text-[11px] tracking-[0.12em] sm:block sm:text-xs ${
                darkMode ? "text-slate-500" : "text-slate-500"
              }`}
            >
              INTELLIGENT DOCUMENT WORKSPACE
            </p>
          </div>
        </div>

        {/* AI SYSTEM STATUS */}
        <div className="hidden items-center gap-3 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-5 py-3 lg:flex">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>

          <span className="text-sm font-semibold text-emerald-500">
            AI Systems Operational
          </span>

          <MdVerified className="text-emerald-500" size={17} />
        </div>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* NOTIFICATIONS */}
          <button
            type="button"
            title="Notifications"
            aria-label="Notifications"
            className={`relative flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-200 sm:h-12 sm:w-12 ${
              darkMode
                ? "border-white/[0.09] bg-white/[0.035] text-slate-400 hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white"
                : "border-slate-200 bg-slate-50 text-slate-500 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
            }`}
          >
            <FaBell size={17} />
          </button>

          {/* THEME TOGGLE */}
          <button
            type="button"
            onClick={toggleTheme}
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            aria-label="Toggle theme"
            className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-200 sm:h-12 sm:w-12 ${
              darkMode
                ? "border-white/[0.09] bg-white/[0.035] text-slate-300 hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-yellow-300"
                : "border-indigo-200 bg-indigo-50 text-indigo-600 hover:border-indigo-400 hover:bg-indigo-100"
            }`}
          >
            {darkMode ? <FaSun size={18} /> : <FaMoon size={18} />}
          </button>

          {/* PROFILE */}
          <div
            className={`ml-1 hidden items-center gap-3 border-l pl-4 sm:flex ${
              darkMode ? "border-white/[0.09]" : "border-slate-200"
            }`}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-lg shadow-indigo-950/30 ring-2 ring-indigo-500/20 sm:h-12 sm:w-12">
              {initials || <FaUserCircle size={23} />}
            </div>

            <div className="max-w-[160px]">
              <p
                className={`truncate text-sm font-semibold sm:text-base ${
                  darkMode ? "text-white" : "text-slate-900"
                }`}
              >
                {user.username || "Loading..."}
              </p>

              <p className="mt-1 truncate text-xs text-slate-500">
                {user.email || "Loading profile"}
              </p>
            </div>
          </div>

          {/* LOGOUT */}
          <button
            type="button"
            onClick={logout}
            title="Logout"
            className="flex h-11 items-center justify-center gap-2.5 rounded-xl border border-red-500/20 bg-red-500/[0.08] px-3 text-sm font-semibold text-red-500 transition-all duration-200 hover:border-red-500/40 hover:bg-red-500/15 active:scale-95 sm:h-12 sm:px-5"
          >
            <FiLogOut size={17} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
