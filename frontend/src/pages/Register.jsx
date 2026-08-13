import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";

import api from "../services/api";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import Logo from "../components/common/Logo";

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ---------------------------------------
  // Handle input changes
  // ---------------------------------------
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear individual field error
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    // Clear server error when user starts typing again
    setServerError("");
  };

  // ---------------------------------------
  // Frontend validation
  // ---------------------------------------
  const validate = () => {
    const newErrors = {};

    // Name
    if (!form.name.trim()) {
      newErrors.name = "Name is required.";
    } else if (form.name.trim().length > 50) {
      newErrors.name = "Name must not exceed 50 characters.";
    }

    // Username
    if (!form.username.trim()) {
      newErrors.username = "Username is required.";
    } else if (form.username.trim().length < 3) {
      newErrors.username = "Username must be at least 3 characters.";
    } else if (form.username.trim().length > 30) {
      newErrors.username = "Username must not exceed 30 characters.";
    } else if (!/^[a-zA-Z0-9_]+$/.test(form.username.trim())) {
      newErrors.username =
        "Username can contain only letters, numbers and underscores.";
    }

    // Email
    if (!form.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(form.email.trim())) {
      newErrors.email = "Please provide a valid email.";
    }

    // Password
    if (!form.password) {
      newErrors.password = "Password is required.";
    } else if (form.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters.";
    }

    // Confirm password
    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ---------------------------------------
  // Submit registration
  // ---------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setLoading(true);
    setServerError("");

    try {
      const response = await api.post("/auth/register", {
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      if (response.data?.success) {
        navigate("/login", {
          replace: true,
        });
      }
    } catch (error) {
      console.error("Registration error:", error);

      setServerError(
        error.response?.data?.message ||
          "Unable to create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* =====================================
            LEFT VISUAL SECTION
        ====================================== */}
        <div className="relative hidden overflow-hidden lg:flex">
          <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-background to-background" />

          <div className="relative z-10 flex w-full flex-col justify-between p-12">
            {/* Logo */}
            <Logo size="md" />

            {/* Main message */}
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
                Join CampusCode, showcase your projects, connect with student
                developers, and grow your developer profile.
              </p>
            </div>

            {/* Footer */}
            <p className="font-code text-[10px] uppercase tracking-[0.2em] text-on-surface-variant/50">
              CampusCode / Developer Network
            </p>
          </div>
        </div>

        {/* =====================================
            REGISTER SECTION
        ====================================== */}
        <div className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <div className="mb-10 lg:hidden">
              <Logo size="md" />
            </div>

            {/* Heading */}
            <div className="mb-8">
              <p className="mb-2 font-code text-[10px] uppercase tracking-[0.2em] text-primary">
                Join the community
              </p>

              <h2 className="font-headline text-3xl font-bold text-white">
                Create your CampusCode account
              </h2>

              <p className="mt-2 text-sm text-on-surface-variant">
                Start building your developer journey.
              </p>
            </div>

            {/* Server error */}
            {serverError && (
              <div className="mb-5 rounded-lg border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
                {serverError}
              </div>
            )}

            {/* =====================================
                FORM
            ====================================== */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <Input
                label="Name"
                name="name"
                type="text"
                placeholder="Your name"
                value={form.name}
                onChange={handleChange}
                error={errors.name}
                icon={User}
                required
                autoComplete="name"
              />

              {/* Username */}
              <Input
                label="Username"
                name="username"
                type="text"
                placeholder="Choose a username"
                value={form.username}
                onChange={handleChange}
                error={errors.username}
                icon={User}
                required
                autoComplete="username"
              />

              {/* Email */}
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

              {/* Password */}
              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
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

              {/* Confirm Password */}
              <div className="relative">
                <Input
                  label="Confirm Password"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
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
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-9 text-on-surface-variant transition hover:text-on-surface"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                fullWidth
                size="lg"
                loading={loading}
                icon={ArrowRight}
                iconPosition="right"
              >
                Create Account
              </Button>
            </form>

            {/* Divider */}
            <div className="my-8 flex items-center gap-4">
              <div className="h-px flex-1 bg-outline-variant/30" />

              <span className="font-code text-[10px] uppercase tracking-wider text-on-surface-variant/50">
                Already a member?
              </span>

              <div className="h-px flex-1 bg-outline-variant/30" />
            </div>

            {/* Login link */}
            <Link
              to="/login"
              className="block w-full rounded-lg border border-outline-variant/60 px-4 py-2.5 text-center text-sm font-semibold text-on-surface transition hover:border-primary hover:text-primary"
            >
              Sign in to your CampusCode account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
