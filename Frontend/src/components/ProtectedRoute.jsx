
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../services/api";

function ProtectedRoute({ children }) {
  const [status, setStatus] = useState("checking");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    const verifyToken = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        if (active) setStatus("unauthenticated");
        return;
      }

      try {
        // Verify JWT with backend
        await api.get("/profile");

        if (active) {
          setStatus("authenticated");
        }
      } catch (error) {
        if (!active) return;

        const statusCode = error.response?.status;

        if (statusCode === 401 || statusCode === 403) {
          localStorage.removeItem("token");
          setStatus("unauthenticated");
        } else {
          setStatus("error");
        }
      }
    };

    verifyToken();

    return () => {
      active = false;
    };
  }, [retry]);

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#171411]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#382d24] border-t-[#c49a77]" />
          <p className="mt-4 text-sm text-[#a69a8e]">
            Verifying authentication...
          </p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/" replace />;
  }

  if (status === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#171411] px-4 text-center text-[#eee8e1]">
        <h2 className="text-xl font-semibold">
          Unable to verify your session
        </h2>

        <p className="text-sm text-[#a69a8e]">
          Please check whether the backend server is running.
        </p>

        <button
          onClick={() => {
            setStatus("checking");
            setRetry((prev) => prev + 1);
          }}
          className="rounded-xl bg-[#805333] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a47755]"
        >
          Try Again
        </button>
      </div>
    );
  }

  return children || <Outlet />;
}

export default ProtectedRoute;
