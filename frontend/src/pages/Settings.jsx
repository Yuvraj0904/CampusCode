import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Shield,
  Lock,
  Mail,
  LogOut,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  KeyRound,
  Eye,
  EyeOff,
  ExternalLink,
  Settings as SettingsIcon,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import Button from "../components/common/Button";
import Avatar from "../components/common/Avatar";
import Badge from "../components/common/Badge";
import Modal from "../components/common/Modal";
import {
  logout,
  sendVerificationEmail,
  changePassword,
  deleteAccount,
} from "../services/auth.service";

// ─── Small helper: a section card wrapper ───────────────────────────────────
const SettingsSection = ({ icon: Icon, title, subtitle, children, danger }) => (
  <div
    className={`rounded-2xl border bg-surface-container p-5 sm:p-6 ${
      danger
        ? "border-error/30 bg-error-container/5"
        : "border-outline-variant/40"
    }`}
  >
    <div className="mb-4 flex items-center gap-3">
      <div
        className={`rounded-xl p-2.5 ${
          danger
            ? "bg-error-container/40 text-error"
            : "bg-primary/10 text-primary"
        }`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h2
          className={`font-headline text-base font-bold ${
            danger ? "text-error" : "text-on-surface"
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-on-surface-variant">{subtitle}</p>
        )}
      </div>
    </div>
    {children}
  </div>
);

// ─── Inline alert for success / error within sections ───────────────────────
const SectionAlert = ({ type, message }) => {
  if (!message) return null;
  const isSuccess = type === "success";
  return (
    <div
      className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs ${
        isSuccess
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
          : "border-error/30 bg-error-container/20 text-error"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      ) : (
        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
};

// ─── Labelled read-only info row ─────────────────────────────────────────────
const InfoRow = ({ label, value }) => (
  <div className="flex items-center justify-between border-b border-outline-variant/20 py-2.5 last:border-0">
    <span className="text-xs font-medium text-on-surface-variant">{label}</span>
    <span className="text-xs font-semibold text-on-surface">{value}</span>
  </div>
);

// ─── Password input with show/hide toggle ───────────────────────────────────
const PasswordInput = ({ id, label, value, onChange, placeholder }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1">
      <label
        htmlFor={id}
        className="block text-xs font-medium text-on-surface-variant"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-xl border border-outline-variant/40 bg-surface-container-high/60 py-2.5 pl-3 pr-10 text-xs text-on-surface placeholder:text-on-surface-variant/50 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all"
          autoComplete="current-password"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors"
          tabIndex={-1}
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
};

// ─── Main Settings Page ──────────────────────────────────────────────────────
const Settings = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  // ── Change Password state ──────────────────────────────────────────────────
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwSuccess, setPwSuccess] = useState("");
  const [pwError, setPwError] = useState("");

  // ── Email Verification state ───────────────────────────────────────────────
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifySuccess, setVerifySuccess] = useState("");
  const [verifyError, setVerifyError] = useState("");

  // ── Logout state ───────────────────────────────────────────────────────────
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // ── Delete Account modal + state ───────────────────────────────────────────
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteShowPw, setDeleteShowPw] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  if (!user) return null;

  // ─────────────────────────────────────────────────────────────────────────
  // Handler: Change Password
  // ─────────────────────────────────────────────────────────────────────────
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError("");
    setPwSuccess("");

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwError("New password must be at least 6 characters.");
      return;
    }
    if (pwForm.newPassword === pwForm.currentPassword) {
      setPwError("New password must be different from your current password.");
      return;
    }

    try {
      setPwLoading(true);
      const res = await changePassword(pwForm.currentPassword, pwForm.newPassword);
      if (res.success) {
        setPwSuccess("Password changed successfully.");
        setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setPwError(res.message || "Failed to change password.");
      }
    } catch (err) {
      setPwError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          "Failed to change password.",
      );
    } finally {
      setPwLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Handler: Resend Verification Email
  // ─────────────────────────────────────────────────────────────────────────
  const handleSendVerification = async () => {
    setVerifyError("");
    setVerifySuccess("");
    try {
      setVerifyLoading(true);
      const res = await sendVerificationEmail();
      if (res.success) {
        setVerifySuccess(
          "Verification email sent. Please check your inbox (and spam folder).",
        );
      } else {
        setVerifyError(res.message || "Failed to send verification email.");
      }
    } catch (err) {
      setVerifyError(
        err.response?.data?.message || "Failed to send verification email.",
      );
    } finally {
      setVerifyLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Handler: Logout
  // ─────────────────────────────────────────────────────────────────────────
  const handleLogout = async () => {
    setLogoutError("");
    try {
      setLogoutLoading(true);
      await logout();
      setUser(null);
      navigate("/login");
    } catch (err) {
      // Even if the API call fails, clear local state and redirect
      setUser(null);
      navigate("/login");
    } finally {
      setLogoutLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Handler: Delete Account (modal confirm)
  // ─────────────────────────────────────────────────────────────────────────
  const handleDeleteAccount = async () => {
    setDeleteError("");
    if (!deletePassword.trim()) {
      setDeleteError("Please enter your password to confirm deletion.");
      return;
    }
    try {
      setDeleteLoading(true);
      const res = await deleteAccount(deletePassword);
      if (res.success) {
        setUser(null);
        navigate("/login");
      } else {
        setDeleteError(res.message || "Failed to delete account.");
      }
    } catch (err) {
      setDeleteError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          "Failed to delete account. Please check your password and try again.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const openDeleteModal = () => {
    setDeletePassword("");
    setDeleteError("");
    setDeleteShowPw(false);
    setDeleteModalOpen(true);
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 pb-10">
      {/* Page Header */}
      <div className="mb-2">
        <p className="font-code text-[10px] uppercase tracking-[0.2em] text-primary">
          CampusCode
        </p>
        <div className="flex items-center gap-3">
          <h1 className="font-headline text-3xl font-bold text-on-surface">
            Settings
          </h1>
          <SettingsIcon className="h-6 w-6 text-on-surface-variant/60" />
        </div>
        <p className="mt-1 text-sm text-on-surface-variant">
          Manage your account, security, and preferences.
        </p>
      </div>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* 1. ACCOUNT INFO                                                    */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <SettingsSection
        icon={User}
        title="Account"
        subtitle="Your current CampusCode account details."
      >
        <div className="flex items-center gap-4 mb-4 p-3 rounded-xl bg-surface-container-high/50 border border-outline-variant/30">
          <Avatar src={user.avatar} alt={user.name} size="lg" />
          <div className="min-w-0">
            <p className="font-headline text-base font-bold text-on-surface truncate">
              {user.name}
            </p>
            <p className="font-mono text-xs text-on-surface-variant">
              @{user.username}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <Badge variant={user.role === "admin" ? "admin" : "secondary"}>
                {user.role === "admin" ? "Admin" : "Student"}
              </Badge>
              {user.isBanned ? (
                <Badge variant="warning">Banned</Badge>
              ) : (
                <Badge variant="success">Active</Badge>
              )}
              {user.isVerified && <Badge variant="verified">Verified</Badge>}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-outline-variant/30 px-4 divide-y divide-outline-variant/20">
          <InfoRow label="Full Name" value={user.name} />
          <InfoRow label="Username" value={`@${user.username}`} />
          <InfoRow label="Email" value={user.email} />
          <InfoRow
            label="Role"
            value={user.role === "admin" ? "Administrator" : "Student"}
          />
          <InfoRow
            label="Account Status"
            value={user.isBanned ? "Banned" : "Active"}
          />
          <InfoRow
            label="Member Since"
            value={
              user.createdAt
                ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "N/A"
            }
          />
        </div>
      </SettingsSection>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* 2. PROFILE LINK                                                   */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <SettingsSection
        icon={ExternalLink}
        title="Profile"
        subtitle="Manage how you appear to others on CampusCode."
      >
        <div className="rounded-xl border border-outline-variant/30 bg-surface-container-high/30 p-4">
          <p className="text-sm font-semibold text-on-surface mb-1">
            Edit your profile information
          </p>
          <p className="text-xs text-on-surface-variant mb-4">
            Your profile photo, bio, college, branch, year, skills, GitHub,
            LinkedIn, and portfolio links are managed from the Edit Profile page.
          </p>
          <Link to={`/profile/${user.username}/edit`}>
            <Button icon={ExternalLink} iconPosition="right" size="sm">
              Edit Profile
            </Button>
          </Link>
        </div>
      </SettingsSection>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* 3. SECURITY — CHANGE PASSWORD                                     */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <SettingsSection
        icon={KeyRound}
        title="Security"
        subtitle="Change your password to keep your account secure."
      >
        <form onSubmit={handleChangePassword} className="space-y-3">
          <PasswordInput
            id="currentPassword"
            label="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) =>
              setPwForm((f) => ({ ...f, currentPassword: e.target.value }))
            }
            placeholder="Enter your current password"
          />
          <PasswordInput
            id="newPassword"
            label="New Password"
            value={pwForm.newPassword}
            onChange={(e) =>
              setPwForm((f) => ({ ...f, newPassword: e.target.value }))
            }
            placeholder="At least 6 characters"
          />
          <PasswordInput
            id="confirmPassword"
            label="Confirm New Password"
            value={pwForm.confirmPassword}
            onChange={(e) =>
              setPwForm((f) => ({ ...f, confirmPassword: e.target.value }))
            }
            placeholder="Repeat your new password"
          />

          <SectionAlert type="success" message={pwSuccess} />
          <SectionAlert type="error" message={pwError} />

          <div className="pt-1 flex flex-col gap-2">
            <Button
              type="submit"
              icon={Lock}
              loading={pwLoading}
              disabled={
                pwLoading ||
                !pwForm.currentPassword ||
                !pwForm.newPassword ||
                !pwForm.confirmPassword
              }
            >
              Change Password
            </Button>
            <Link
              to="/forgot-password"
              className="text-xs text-on-surface-variant hover:text-primary transition-colors"
            >
              Forgot your password?
            </Link>
          </div>
        </form>
      </SettingsSection>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* 4. EMAIL VERIFICATION                                             */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <SettingsSection
        icon={Mail}
        title="Email Verification"
        subtitle="Verify your email address to unlock all CampusCode features."
      >
        <div className="flex items-center justify-between rounded-xl border border-outline-variant/30 bg-surface-container-high/30 p-4">
          <div>
            <p className="text-xs font-semibold text-on-surface mb-0.5">
              {user.email}
            </p>
            <div className="flex items-center gap-1.5">
              {user.isVerified ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-xs text-emerald-400 font-medium">
                    Email verified
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="h-3.5 w-3.5 text-amber-400" />
                  <span className="text-xs text-amber-400 font-medium">
                    Email not verified
                  </span>
                </>
              )}
            </div>
          </div>

          {!user.isVerified && (
            <Button
              variant="outline"
              size="sm"
              loading={verifyLoading}
              disabled={verifyLoading}
              onClick={handleSendVerification}
            >
              Resend Email
            </Button>
          )}
        </div>

        <SectionAlert type="success" message={verifySuccess} />
        <SectionAlert type="error" message={verifyError} />
      </SettingsSection>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* 5. SESSION                                                        */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <SettingsSection
        icon={Shield}
        title="Session"
        subtitle="Manage your active login session."
      >
        <div className="flex items-center justify-between rounded-xl border border-outline-variant/30 bg-surface-container-high/30 p-4">
          <div>
            <p className="text-sm font-semibold text-on-surface">
              Active Session
            </p>
            <p className="text-xs text-on-surface-variant mt-0.5">
              You are currently logged in as{" "}
              <span className="font-mono text-primary">@{user.username}</span>.
            </p>
          </div>
          <Button
            variant="danger"
            size="sm"
            icon={LogOut}
            loading={logoutLoading}
            disabled={logoutLoading}
            onClick={handleLogout}
          >
            Log Out
          </Button>
        </div>

        <SectionAlert type="error" message={logoutError} />
      </SettingsSection>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* 6. DANGER ZONE — DELETE ACCOUNT                                  */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <SettingsSection
        icon={Trash2}
        title="Danger Zone"
        subtitle="Irreversible and destructive actions."
        danger
      >
        <div className="rounded-xl border border-error/30 bg-error-container/10 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-on-surface">
                Delete Account
              </p>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Permanently remove your account, all posts, comments, and data.
                This action cannot be undone.
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              icon={Trash2}
              onClick={openDeleteModal}
              className="shrink-0"
            >
              Delete Account
            </Button>
          </div>
        </div>
      </SettingsSection>

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* DELETE ACCOUNT CONFIRMATION MODAL                                */}
      {/* ══════════════════════════════════════════════════════════════════ */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => !deleteLoading && setDeleteModalOpen(false)}
        title="Delete Account"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          {/* Warning banner */}
          <div className="flex items-start gap-3 rounded-xl border border-error/30 bg-error-container/20 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-error" />
            <div>
              <p className="text-sm font-bold text-error">
                This is permanent and irreversible.
              </p>
              <p className="mt-1 text-xs text-on-surface-variant leading-relaxed">
                Your account, all posts you authored, all comments, notifications,
                point history, and Cloudinary-hosted media will be permanently
                removed. Other users' posts will not be affected.
              </p>
            </div>
          </div>

          {/* Password confirmation */}
          <div className="space-y-1">
            <label
              htmlFor="deletePassword"
              className="block text-xs font-medium text-on-surface-variant"
            >
              Enter your password to confirm
            </label>
            <div className="relative">
              <input
                id="deletePassword"
                type={deleteShowPw ? "text" : "password"}
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Your current password"
                disabled={deleteLoading}
                className="w-full rounded-xl border border-outline-variant/40 bg-surface-container-high/60 py-2.5 pl-3 pr-10 text-xs text-on-surface placeholder:text-on-surface-variant/50 focus:border-error focus:outline-none focus:ring-1 focus:ring-error transition-all"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setDeleteShowPw((s) => !s)}
                disabled={deleteLoading}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface transition-colors"
                tabIndex={-1}
              >
                {deleteShowPw ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <SectionAlert type="error" message={deleteError} />

          <div className="flex justify-end gap-2 border-t border-outline-variant/30 pt-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteModalOpen(false)}
              disabled={deleteLoading}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon={Trash2}
              loading={deleteLoading}
              disabled={deleteLoading || !deletePassword.trim()}
              onClick={handleDeleteAccount}
            >
              Permanently Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Settings;
