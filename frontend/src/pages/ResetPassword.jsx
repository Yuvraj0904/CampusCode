import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Lock, Eye, EyeOff, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import { resetPassword } from "../services/auth.service";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import Logo from "../components/common/Logo";

const ResetPassword = () => {
  const { token } = useParams();

  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setServerError("");
  };

  const validate = () => {
    const newErrors = {};

    if (!form.password) {
      newErrors.password = "New password is required.";
    } else if (form.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your new password.";
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validate()) return;
    if (loading) return;

    setLoading(true);
    try {
      await resetPassword(token, form.password);
      setSuccess(true);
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
        {/* Left visual section */}
        <div className="relative hidden overflow-hidden lg:flex">
          <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-background to-background" />

          <div className="relative z-10 flex w-full flex-col justify-between p-12">
            <Logo size="md" />

            <div className="max-w-lg">
              <p className="mb-4 font-code text-xs uppercase tracking-[0.25em] text-primary">
                Account Recovery
              </p>

              <h1 className="font-headline text-5xl font-bold leading-tight text-white">
                Set a new
                <br />
                <span className="text-primary">password</span>
              </h1>

              <p className="mt-6 max-w-md text-base leading-7 text-on-surface-variant">
                Choose a strong password that you haven't used before. You'll
                use it to sign in to your CampusCode account.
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

            {success ? (
              /* ── Success state ── */
              <div className="space-y-6">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                  <CheckCircle2 className="h-7 w-7 text-primary" />
                </div>

                <div>
                  <p className="mb-2 font-code text-[10px] uppercase tracking-[0.2em] text-primary">
                    All done
                  </p>
                  <h2 className="font-headline text-3xl font-bold text-white">
                    Password reset
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-on-surface-variant">
                    Your password has been updated successfully. You can now
                    sign in with your new password.
                  </p>
                </div>

                <Link to="/login">
                  <Button
                    icon={ArrowRight}
                    iconPosition="right"
                    fullWidth
                    size="lg"
                  >
                    Go to Login
                  </Button>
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
                    Reset Password
                  </h2>

                  <p className="mt-2 text-sm text-on-surface-variant">
                    Enter your new password below.
                  </p>
                </div>

                {serverError && (
                  <div className="mb-5 rounded-lg border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
                    <p>{serverError}</p>
                    {/* Expired/invalid token — let user request a fresh link */}
                    {(serverError.toLowerCase().includes("invalid") ||
                      serverError.toLowerCase().includes("expired")) && (
                      <Link
                        to="/forgot-password"
                        className="mt-2 flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-bright"
                      >
                        <ArrowLeft size={13} />
                        Request a new reset link
                      </Link>
                    )}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {/* New Password */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant font-mono">
                      New Password <span className="text-error">*</span>
                    </label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="At least 8 characters"
                        value={form.password}
                        onChange={handleChange}
                        error={errors.password}
                        icon={Lock}
                        required
                        autoComplete="new-password"
                        className="pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-9 text-on-surface-variant transition hover:text-on-surface"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant font-mono">
                      Confirm New Password <span className="text-error">*</span>
                    </label>
                    <div className="relative">
                      <Input
                        type={showConfirm ? "text" : "password"}
                        name="confirmPassword"
                        placeholder="Repeat your new password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        error={errors.confirmPassword}
                        icon={Lock}
                        required
                        autoComplete="new-password"
                        className="pr-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((prev) => !prev)}
                        className="absolute right-3 top-9 text-on-surface-variant transition hover:text-on-surface"
                        aria-label={showConfirm ? "Hide password" : "Show password"}
                      >
                        {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    fullWidth
                    size="lg"
                    loading={loading}
                    icon={ArrowRight}
                    iconPosition="right"
                    disabled={loading}
                  >
                    Reset Password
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

export default ResetPassword;
