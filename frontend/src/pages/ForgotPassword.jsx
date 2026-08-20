import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { forgotPassword } from "../services/auth.service";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import Logo from "../components/common/Logo";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    if (!email.trim()) {
      setEmailError("Email is required.");
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      setEmailError("Please provide a valid email.");
      return false;
    }
    setEmailError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validate()) return;
    if (loading) return;

    setLoading(true);
    try {
      await forgotPassword(email.trim());
      // Always show the same success UI — the backend never reveals whether
      // the email is registered, and neither does the frontend.
      setSubmitted(true);
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Left visual section — mirrors Login/Register */}
        <div className="relative hidden overflow-hidden lg:flex">
          <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-background to-background" />

          <div className="relative z-10 flex w-full flex-col justify-between p-12">
            <Logo size="md" />

            <div className="max-w-lg">
              <p className="mb-4 font-code text-xs uppercase tracking-[0.25em] text-primary">
                Account Recovery
              </p>

              <h1 className="font-headline text-5xl font-bold leading-tight text-white">
                Forgot your
                <br />
                <span className="text-primary">password?</span>
              </h1>

              <p className="mt-6 max-w-md text-base leading-7 text-on-surface-variant">
                Enter the email address linked to your CampusCode account and
                we'll send you a secure reset link.
              </p>
            </div>

            <p className="font-code text-[10px] uppercase tracking-[0.2em] text-on-surface-variant/50">
              CampusCode / Developer Network
            </p>
          </div>
        </div>

        {/* Right form section */}
        <div className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <div className="mb-10 lg:hidden">
              <Logo size="md" />
            </div>

            {submitted ? (
              /* ── Success state ── */
              <div className="space-y-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <CheckCircle2 className="h-7 w-7 text-primary" />
                </div>

                <div>
                  <p className="mb-2 font-code text-[10px] uppercase tracking-[0.2em] text-primary">
                    Check your inbox
                  </p>
                  <h2 className="font-headline text-3xl font-bold text-white">
                    Reset link sent
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-on-surface-variant">
                    If an account exists with{" "}
                    <span className="font-mono text-on-surface">{email}</span>,
                    a password reset link has been sent. Please check your
                    inbox <strong className="text-on-surface">and spam folder</strong>.
                  </p>
                  <p className="mt-2 text-xs text-on-surface-variant/70">
                    The link expires in 15 minutes.
                  </p>
                </div>

                <Link
                  to="/login"
                  className="flex items-center gap-2 text-sm font-medium text-primary transition hover:text-primary-bright"
                >
                  <ArrowLeft size={15} />
                  Back to Login
                </Link>
              </div>
            ) : (
              /* ── Form state ── */
              <>
                <div className="mb-8">
                  <p className="mb-2 font-code text-[10px] uppercase tracking-[0.2em] text-primary">
                    Account Recovery
                  </p>

                  <h2 className="font-headline text-3xl font-bold text-white">
                    Forgot Password
                  </h2>

                  <p className="mt-2 text-sm text-on-surface-variant">
                    Enter your registered email address and we'll send you a
                    reset link.
                  </p>
                </div>

                {serverError && (
                  <div className="mb-5 rounded-lg border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
                    {serverError}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailError("");
                      setServerError("");
                    }}
                    error={emailError}
                    icon={Mail}
                    required
                    autoComplete="email"
                  />

                  <Button
                    type="submit"
                    fullWidth
                    size="lg"
                    loading={loading}
                    icon={ArrowRight}
                    iconPosition="right"
                    disabled={loading}
                  >
                    Send Reset Link
                  </Button>
                </form>

                <div className="mt-8">
                  <Link
                    to="/login"
                    className="flex items-center gap-2 text-sm font-medium text-on-surface-variant transition hover:text-primary"
                  >
                    <ArrowLeft size={15} />
                    Back to Login
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
