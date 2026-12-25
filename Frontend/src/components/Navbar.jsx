
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaRobot,
  FaMoon,
  FaSun,
  FaUserCircle,
  FaBars,
} from "react-icons/fa";

import { MdVerified } from "react-icons/md";
import { FiLogOut } from "react-icons/fi";

import API from "../services/api";
import { useAppTheme } from "../context/ThemeContext";

function Navbar({ onOpenSidebar }) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useAppTheme();
  const darkMode = theme === "dark";

  const [user, setUser] = useState({
    username: "",
    email: "",
  });

  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/");
          return;
        }

        const res = await API.get("/profile");

        if (mounted) {
          setUser(res.data);
        }
      } catch (err) {
        console.error("Profile loading error:", err);
      } finally {
        if (mounted) {
          setProfileLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/", { replace: true });
  };

  const username =
    user.username || user.full_name || user.name || "User";

  const initials = username !== "User"
    ? username.slice(0, 2).toUpperCase()
    : null;

  return (
    <header
      className={`
        sticky top-0 z-30 w-full shrink-0
        border-b backdrop-blur-xl
        transition-colors duration-300
        ${
          darkMode
            ? "border-[#242424] bg-[#0b0b0b]/95"
            : "border-[#e5e5e5] bg-white/95"
        }
      `}
    >
      <div className="flex min-h-[68px] items-center justify-between gap-3 px-4 sm:px-6">

        {/* LEFT SECTION */}
        <div className="flex min-w-0 items-center gap-3">

          {/* MOBILE MENU */}
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open sidebar"
            className={`
              flex h-9 w-9 shrink-0 items-center justify-center
              rounded-lg transition-colors md:hidden
              ${
                darkMode
                  ? "text-[#a3a3a3] hover:bg-[#1e1e1e] hover:text-white"
                  : "text-[#737373] hover:bg-[#f2f2f2]"
              }
            `}
          >
            <FaBars size={17} />
          </button>

          {/* BRAND */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#a47755]/20 bg-[#171411]">
              <FaRobot className="text-xl text-[#b58a67]" />

              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#0b0b0b] bg-emerald-400" />
            </div>

            <div className="min-w-0">
              <h1
                className={`
                  truncate text-lg font-semibold tracking-tight sm:text-xl
                  ${darkMode ? "text-[#f5f5f5]" : "text-[#171717]"}
                `}
              >
                DocuTrust{" "}
                <span className="text-[#b58a67]">AI</span>
              </h1>

              <p
                className={`
                  hidden text-[9px] tracking-[1.7px] sm:block
                  ${darkMode ? "text-[#737373]" : "text-[#999999]"}
                `}
              >
                INTELLIGENT DOCUMENT WORKSPACE
              </p>
            </div>
          </div>
        </div>

        {/* CENTER STATUS */}
        <div className="hidden items-center gap-2 rounded-full border border-emerald-500/15 bg-emerald-500/[0.05] px-3 py-2 lg:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />

          <span className="text-[11px] font-medium text-emerald-500">
            AI Systems Operational
          </span>

          <MdVerified className="text-emerald-500" size={14} />
        </div>

        {/* RIGHT SECTION */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">

          {/* THEME TOGGLE */}
          <button
            type="button"
            onClick={toggleTheme}
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            aria-label="Toggle theme"
            className={`
              flex h-9 w-9 items-center justify-center rounded-lg
              border transition-all duration-200
              hover:-translate-y-0.5
              ${
                darkMode
                  ? "border-[#292929] bg-[#141414] text-[#b58a67] hover:bg-[#202020]"
                  : "border-[#e5e5e5] bg-[#f7f7f7] text-[#805333] hover:bg-[#eeeeee]"
              }
            `}
          >
            {darkMode ? <FaSun size={15} /> : <FaMoon size={15} />}
          </button>

          {/* PROFILE */}
          <button
            type="button"
            onClick={() => navigate("/app/profile")}
            title="View Profile"
            className={`
              hidden items-center gap-2.5 rounded-lg px-2 py-1.5
              text-left transition-colors sm:flex
              ${
                darkMode
                  ? "hover:bg-[#191919]"
                  : "hover:bg-[#f5f5f5]"
              }
            `}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#a47755]/30 bg-[#211914] text-xs font-semibold text-[#d5a77d]">
              {initials || <FaUserCircle size={19} />}
            </div>

            <div className="max-w-[150px] text-left">
              <p
                className={`
                  truncate text-xs font-semibold
                  ${darkMode ? "text-[#eeeeee]" : "text-[#222222]"}
                `}
              >
                {profileLoading ? "Loading..." : username}
              </p>

              <p
                className={`
                  mt-0.5 truncate text-[10px]
                  ${darkMode ? "text-[#737373]" : "text-[#999999]"}
                `}
              >
                {user.email || "Account"}
              </p>
            </div>
          </button>

          {/* LOGOUT */}
          <button
            type="button"
            onClick={logout}
            title="Logout"
            className="
              flex h-9 items-center justify-center gap-2
              rounded-lg border border-red-500/20
              bg-red-500/[0.05] px-3
              text-xs font-medium text-red-400
              transition-all duration-200
              hover:border-red-500/40
              hover:bg-red-500/10
              active:scale-95
            "
          >
            <FiLogOut size={15} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
