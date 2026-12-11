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
  FaArrowLeft,
  FaEnvelope,
  FaLock,
} from "react-icons/fa";

import API from "../services/api";
import toast from "react-hot-toast";
import { useAppTheme } from "../context/ThemeContext";

function Login() {
  const navigate = useNavigate();
  const { theme } = useAppTheme();
  const darkMode = theme === "dark";

  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [resetForm, setResetForm] = useState({
    email: "",
    otp: "",
    new_password: "",
    confirm_password: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleResetChange = (e) => {
    setResetForm({
      ...resetForm,
      [e.target.name]: e.target.value,
    });
  };

  // -----------------------------
  // Login
  // -----------------------------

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

  // -----------------------------
  // Send OTP
  // -----------------------------

  const handleSendOTP = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await API.post("/auth/forgot-password", {
        email: resetForm.email,
      });

      toast.success("If your account exists, a reset OTP has been sent.");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Unable to send OTP");
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // Reset Password
  // -----------------------------

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (resetForm.new_password !== resetForm.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }

    if (resetForm.new_password.length < 8) {
      toast.error("Password must contain at least 8 characters");
      return;
    }

    try {
      setLoading(true);

      await API.post("/auth/reset-password", {
        email: resetForm.email,
        otp: resetForm.otp,
        new_password: resetForm.new_password,
      });

      toast.success("Password reset successful!");

      setMode("login");

      setForm({
        email: resetForm.email,
        password: "",
      });

      setResetForm({
        email: "",
        otp: "",
        new_password: "",
        confirm_password: "",
      });
    } catch (err) {
      toast.error(err.response?.data?.detail || "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // Theme Styles
  // -----------------------------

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

  // -----------------------------
  // Reusable Input Class
  // -----------------------------

  const inputClass = `w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/20 ${styles.input}`;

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

        {/* RIGHT AUTH PANEL */}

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

            {/* LOGIN SCREEN */}

            {mode === "login" && (
              <>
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
                    Continue your journey with intelligent document
                    conversations.
                  </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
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
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <label
                        htmlFor="password"
                        className={`text-sm font-semibold ${styles.label}`}
                      >
                        Password
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setResetForm({
                            ...resetForm,
                            email: form.email,
                          });
                          setMode("forgot");
                        }}
                        className="text-xs font-semibold text-indigo-500 transition hover:text-violet-500"
                      >
                        Forgot Password?
                      </button>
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
                        className={`${inputClass} pr-12`}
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

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-3 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:shadow-indigo-600/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "Signing In..." : "Sign In"}
                  </button>
                </form>

                <div
                  className={`mt-8 border-t pt-6 text-center ${styles.divider}`}
                >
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
              </>
            )}

            {/* FORGOT PASSWORD SCREEN */}

            {mode === "forgot" && (
              <>
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className={`mb-8 flex items-center gap-2 text-sm font-semibold transition ${
                    darkMode
                      ? "text-slate-400 hover:text-white"
                      : "text-slate-500 hover:text-indigo-600"
                  }`}
                >
                  <FaArrowLeft />
                  Back to Login
                </button>

                <div className="mb-8">
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500">
                    <FaLock size={24} />
                  </div>

                  <h2
                    className={`text-3xl font-bold tracking-tight ${styles.heading}`}
                  >
                    Forgot Password?
                  </h2>

                  <p className={`mt-3 text-sm leading-6 ${styles.description}`}>
                    Enter your registered email address. We will send you a
                    password reset OTP.
                  </p>
                </div>

                <form onSubmit={handleSendOTP} className="space-y-5">
                  <div>
                    <label
                      htmlFor="reset-email"
                      className={`mb-2 block text-sm font-semibold ${styles.label}`}
                    >
                      Email Address
                    </label>

                    <input
                      id="reset-email"
                      type="email"
                      placeholder="you@example.com"
                      value={resetForm.email}
                      onChange={(e) =>
                        setResetForm({
                          ...resetForm,
                          email: e.target.value,
                        })
                      }
                      required
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {loading ? "Sending OTP..." : "Send Reset OTP"}
                  </button>
                </form>

                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={() => setMode("reset")}
                    className="text-sm font-semibold text-indigo-500 hover:text-violet-500"
                  >
                    Already received an OTP? Reset Password
                  </button>
                </div>
              </>
            )}

            {/* RESET PASSWORD SCREEN */}

            {mode === "reset" && (
              <>
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className={`mb-8 flex items-center gap-2 text-sm font-semibold transition ${
                    darkMode
                      ? "text-slate-400 hover:text-white"
                      : "text-slate-500 hover:text-indigo-600"
                  }`}
                >
                  <FaArrowLeft />
                  Back
                </button>

                <div className="mb-8">
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500">
                    <FaLock size={24} />
                  </div>

                  <h2
                    className={`text-3xl font-bold tracking-tight ${styles.heading}`}
                  >
                    Reset Password
                  </h2>

                  <p className={`mt-3 text-sm leading-6 ${styles.description}`}>
                    Enter the OTP sent to your email and choose a new password.
                  </p>
                </div>

                <form onSubmit={handleResetPassword} className="space-y-5">
                  <div>
                    <label
                      className={`mb-2 block text-sm font-semibold ${styles.label}`}
                    >
                      Email Address
                    </label>

                    <input
                      type="email"
                      value={resetForm.email}
                      onChange={(e) =>
                        setResetForm({
                          ...resetForm,
                          email: e.target.value,
                        })
                      }
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="otp"
                      className={`mb-2 block text-sm font-semibold ${styles.label}`}
                    >
                      6-Digit OTP
                    </label>

                    <input
                      id="otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Enter OTP"
                      value={resetForm.otp}
                      onChange={(e) =>
                        setResetForm({
                          ...resetForm,
                          otp: e.target.value.replace(/\D/g, "").slice(0, 6),
                        })
                      }
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="new_password"
                      className={`mb-2 block text-sm font-semibold ${styles.label}`}
                    >
                      New Password
                    </label>

                    <div className="relative">
                      <input
                        id="new_password"
                        type={showNewPassword ? "text" : "password"}
                        value={resetForm.new_password}
                        onChange={(e) =>
                          setResetForm({
                            ...resetForm,
                            new_password: e.target.value,
                          })
                        }
                        placeholder="Minimum 8 characters"
                        required
                        minLength={8}
                        maxLength={72}
                        className={`${inputClass} pr-12`}
                      />

                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className={`absolute right-4 top-1/2 -translate-y-1/2 ${
                          darkMode ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirm_password"
                      className={`mb-2 block text-sm font-semibold ${styles.label}`}
                    >
                      Confirm New Password
                    </label>

                    <input
                      id="confirm_password"
                      type="password"
                      value={resetForm.confirm_password}
                      onChange={(e) =>
                        setResetForm({
                          ...resetForm,
                          confirm_password: e.target.value,
                        })
                      }
                      placeholder="Re-enter new password"
                      required
                      minLength={8}
                      maxLength={72}
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || resetForm.otp.length !== 6}
                    className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "Resetting Password..." : "Reset Password"}
                  </button>
                </form>
              </>
            )}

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
