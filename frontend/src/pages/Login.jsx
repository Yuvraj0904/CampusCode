import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import Logo from "../components/common/Logo";

const Login = () => {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setServerError("");
  };

  const validate = () => {
    const newErrors = {};

    if (!form.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Please provide a valid email.";
    }

    if (!form.password) {
      newErrors.password = "Password is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    setServerError("");

    try {
      const response = await api.post("/auth/login", {
        email: form.email,
        password: form.password,
      });

      if (response.data?.success) {
        setUser(response.data.user);

        navigate("/feed", {
          replace: true,
        });
      }
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Unable to login. Please try again.",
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
                Student Developer Community
              </p>

              <h1 className="font-headline text-5xl font-bold leading-tight text-white">
                Build.
                <br />
                Share.
                <br />
                <span className="text-primary">Grow together.</span>
              </h1>

              <p className="mt-6 max-w-md text-base leading-7 text-on-surface-variant">
                Connect with student developers, showcase your projects,
                participate in discussions, and grow your developer profile.
              </p>
            </div>

            <p className="font-code text-[10px] uppercase tracking-[0.2em] text-on-surface-variant/50">
              CampusCode / Developer Network
            </p>
          </div>
        </div>

        {/* Login section */}
        <div className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <div className="mb-10 lg:hidden">
              <Logo size="md" />
            </div>

            <div className="mb-8">
              <p className="mb-2 font-code text-[10px] uppercase tracking-[0.2em] text-primary">
                Welcome back
              </p>

              <h2 className="font-headline text-3xl font-bold text-white">
                Sign in to CampusCode
              </h2>

              <p className="mt-2 text-sm text-on-surface-variant">
                Continue building your developer journey.
              </p>
            </div>

            {serverError && (
              <div className="mb-5 rounded-lg border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
                icon={Mail}
                required
                autoComplete="email"
              />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-on-surface-variant font-mono">
                    Password <span className="text-error">*</span>
                  </label>

                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-primary transition hover:text-primary-bright"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    error={errors.password}
                    icon={Lock}
                    required
                    autoComplete="current-password"
                    className="pr-11"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-9 text-on-surface-variant transition hover:text-on-surface"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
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
              >
                Sign In
              </Button>
            </form>

            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-outline-variant/30" />
              <span className="font-code text-[10px] uppercase tracking-wider text-on-surface-variant/50">
                New here?
              </span>
              <div className="h-px flex-1 bg-outline-variant/30" />
            </div>

            <Link
              to="/register"
              className="block w-full rounded-lg border border-outline-variant/60 px-4 py-2.5 text-center text-sm font-semibold text-on-surface transition hover:border-primary hover:text-primary"
            >
              Create your CampusCode account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
