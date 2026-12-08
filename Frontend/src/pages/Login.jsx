import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaEye,
  FaEyeSlash,
  FaRobot,
  FaShieldAlt,
  FaFilePdf,
  FaBolt,
} from "react-icons/fa";

import API from "../services/api";
import toast from "react-hot-toast";
import { useAppTheme } from "../context/ThemeContext";

function Login() {
  const navigate = useNavigate();
  const { theme } = useAppTheme();
  const darkMode = theme === "dark";

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await API.post("/auth/login", form);

      localStorage.setItem("token", res.data.access_token);

      toast.success("Welcome Back!");

      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    page: darkMode ? "bg-[#080d1a] text-white" : "bg-slate-50 text-slate-900",

    panel: darkMode
      ? "bg-[#10182a] border-white/10"
      : "bg-white border-slate-200",

    heading: darkMode ? "text-white" : "text-slate-900",

    description: darkMode ? "text-slate-400" : "text-slate-500",

    label: darkMode ? "text-slate-300" : "text-slate-700",

    input: darkMode
      ? "bg-[#080f20] border-white/10 text-white placeholder:text-slate-500 focus:border-indigo-500"
      : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500",

    divider: darkMode ? "border-white/10" : "border-slate-200",

    footer: darkMode ? "text-slate-400" : "text-slate-500",
  };

  return (
    <div
      className={`relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 transition-colors duration-300 ${styles.page}`}
    >
      {/* BACKGROUND DECORATION */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border shadow-2xl lg:grid-cols-2 ${styles.panel}`}
      >
        {/* LEFT BRANDING PANEL */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-10 text-white lg:flex">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[40px] border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full border-[45px] border-white/10" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                <FaRobot size={25} />
              </div>

              <span className="text-2xl font-bold tracking-tight">
                DocuTrust AI
              </span>
            </div>
          </div>

          <div className="relative z-10 my-12">
            <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider">
              INTELLIGENT DOCUMENT AI
            </span>

            <h1 className="mt-7 text-4xl font-bold leading-tight">
              Your documents.
              <br />
              Your knowledge.
              <br />
              <span className="text-indigo-200">One AI workspace.</span>
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-indigo-100">
              Upload your PDFs, ask questions, and discover insights from your
              documents with intelligent AI-powered conversations.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                  <FaFilePdf />
                </div>
                <div>
                  <p className="text-sm font-semibold">Smart PDF Analysis</p>
                  <p className="text-xs text-indigo-200">
                    Understand your documents easily
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                  <FaBolt />
                </div>
                <div>
                  <p className="text-sm font-semibold">AI-Powered Answers</p>
                  <p className="text-xs text-indigo-200">
                    Get answers from your documents
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                  <FaShieldAlt />
                </div>
                <div>
                  <p className="text-sm font-semibold">Private Workspace</p>
                  <p className="text-xs text-indigo-200">
                    Your personal document workspace
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs text-indigo-200">
            © 2026 DocuTrust AI. All rights reserved.
          </p>
        </div>

        {/* RIGHT LOGIN PANEL */}
        <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">
            {/* MOBILE LOGO */}
            <div className="mb-9 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <FaRobot size={22} />
              </div>

              <span className={`text-xl font-bold ${styles.heading}`}>
                DocuTrust AI
              </span>
            </div>

            {/* HEADER */}
            <div className="mb-9">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-500">
                Welcome Back
              </p>

              <h2
                className={`text-3xl font-bold tracking-tight ${styles.heading}`}
              >
                Sign in to your account
              </h2>

              <p className={`mt-3 text-sm leading-6 ${styles.description}`}>
                Continue your journey with intelligent document conversations.
              </p>
            </div>

            {/* LOGIN FORM */}
            <form onSubmit={handleLogin} className="space-y-5">
              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className={`mb-2 block text-sm font-semibold ${styles.label}`}
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  className={`w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/20 ${styles.input}`}
                />
              </div>

              {/* PASSWORD */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className={`text-sm font-semibold ${styles.label}`}
                  >
                    Password
                  </label>
                </div>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    autoComplete="current-password"
                    className={`w-full rounded-xl border px-4 py-3.5 pr-12 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/20 ${styles.input}`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className={`absolute right-4 top-1/2 -translate-y-1/2 transition ${
                      darkMode
                        ? "text-slate-400 hover:text-white"
                        : "text-slate-500 hover:text-indigo-600"
                    }`}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="mt-3 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:shadow-indigo-600/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>
            </form>

            {/* REGISTER LINK */}
            <div className={`mt-8 border-t pt-6 text-center ${styles.divider}`}>
              <p className={`text-sm ${styles.footer}`}>
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-bold text-indigo-500 transition hover:text-violet-500"
                >
                  Create Account
                </Link>
              </p>
            </div>

            {/* SECURITY NOTE */}
            <div
              className={`mt-7 flex items-center justify-center gap-2 text-xs ${styles.description}`}
            >
              <FaShieldAlt className="text-emerald-500" />
              Secure access to your document workspace
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default Login;
