import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Button from "../components/common/Button";
import Logo from "../components/common/Logo";

const VerifyEmail = () => {
  const { token } = useParams();
  const { checkAuth } = useAuth();

  const [status, setStatus] = useState("loading"); // "loading" | "success" | "error"
  const [message, setMessage] = useState("");

  // Guard against React StrictMode double-invocation and accidental re-renders
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;

    const verify = async () => {
      try {
        const res = await api.get(`/auth/verify-email/${token}`);
        if (res.data?.success) {
          setStatus("success");
          setMessage(res.data.message || "Email verified successfully.");
          // Refresh the authenticated user so isVerified reflects the new state
          // for any currently logged-in session that triggered this flow.
          await checkAuth();
        } else {
          setStatus("error");
          setMessage(res.data?.message || "Verification failed.");
        }
      } catch (err) {
        setStatus("error");
        setMessage(
          err.response?.data?.message ||
            "Invalid or expired verification link.",
        );
      }
    };

    verify();
  }, [token, checkAuth]);

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Left visual panel */}
        <div className="relative hidden overflow-hidden lg:flex">
          <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-background to-background" />

          <div className="relative z-10 flex w-full flex-col justify-between p-12">
            <Logo size="md" />

            <div className="max-w-lg">
              <p className="mb-4 font-code text-xs uppercase tracking-[0.25em] text-primary">
                Email Verification
              </p>

              <h1 className="font-headline text-5xl font-bold leading-tight text-white">
                Verify your
                <br />
                <span className="text-primary">account</span>
              </h1>

              <p className="mt-6 max-w-md text-base leading-7 text-on-surface-variant">
                Confirming your email address unlocks all CampusCode features
                and protects your account.
              </p>
            </div>

            <p className="font-code text-[10px] uppercase tracking-[0.2em] text-on-surface-variant/50">
              CampusCode / Developer Network
            </p>
          </div>
        </div>

        {/* Right content panel */}
        <div className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <div className="mb-10 lg:hidden">
              <Logo size="md" />
            </div>

            {/* ── Loading ── */}
            {status === "loading" && (
              <div className="space-y-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <Loader2 className="h-7 w-7 animate-spin text-primary" />
                </div>
                <div>
                  <p className="mb-2 font-code text-[10px] uppercase tracking-[0.2em] text-primary">
                    Please wait
                  </p>
                  <h2 className="font-headline text-3xl font-bold text-white">
                    Verifying email…
                  </h2>
                  <p className="mt-3 text-sm text-on-surface-variant">
                    We're confirming your email address.
                  </p>
                </div>
              </div>
            )}

            {/* ── Success ── */}
            {status === "success" && (
              <div className="space-y-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10">
                  <CheckCircle2 className="h-7 w-7 text-emerald-400" />
                </div>

                <div>
                  <p className="mb-2 font-code text-[10px] uppercase tracking-[0.2em] text-primary">
                    Email verified
                  </p>
                  <h2 className="font-headline text-3xl font-bold text-white">
                    You're verified!
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-on-surface-variant">
                    {message} Your CampusCode account is now fully active.
                  </p>
                </div>

                <Link to="/feed">
                  <Button fullWidth size="lg">
                    Continue to Feed
                  </Button>
                </Link>
              </div>
            )}

            {/* ── Error ── */}
            {status === "error" && (
              <div className="space-y-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-error-container/20">
                  <XCircle className="h-7 w-7 text-error" />
                </div>

                <div>
                  <p className="mb-2 font-code text-[10px] uppercase tracking-[0.2em] text-error">
                    Verification failed
                  </p>
                  <h2 className="font-headline text-3xl font-bold text-white">
                    Link invalid or expired
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-on-surface-variant">
                    {message} Verification links expire after 15 minutes. Please
                    request a new one from your Settings.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link to="/settings" className="flex-1">
                    <Button fullWidth size="lg">
                      Go to Settings
                    </Button>
                  </Link>
                  <Link to="/login" className="flex-1">
                    <Button variant="outline" fullWidth size="lg">
                      Back to Login
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
