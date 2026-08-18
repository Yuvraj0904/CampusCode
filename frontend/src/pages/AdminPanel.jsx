import React, { useEffect, useState, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldAlert,
  Users,
  FileText,
  MessageSquare,
  FolderGit2,
  CheckCircle2,
  XCircle,
  Pin,
  PinOff,
  Trash2,
  Search,
  RefreshCw,
  ArrowLeft,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  X,
  Eye,
  Heart,
  MessageCircle,
  ExternalLink,
  Lock,
} from "lucide-react";

import Avatar from "../components/common/Avatar";
import Badge from "../components/common/Badge";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import EmptyState from "../components/common/EmptyState";
import {
  getDashboardStats,
  getAdminUsers,
  getAdminPosts,
  deleteAdminPost,
  toggleBanUser,
  togglePinPost,
  toggleVerifyPost,
} from "../services/admin.service";

const AdminPanel = () => {
  const navigate = useNavigate();

  // Active Tab: 'overview' | 'users' | 'posts'
  const [activeTab, setActiveTab] = useState("overview");

  // Stats State
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalComments: 0,
    totalProjects: 0,
    verifiedUsers: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState("");

  // Users State
  const [users, setUsers] = useState([]);
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [usersTotalCount, setUsersTotalCount] = useState(0);
  const [usersSearch, setUsersSearch] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState("");

  // Posts State
  const [posts, setPosts] = useState([]);
  const [postsPage, setPostsPage] = useState(1);
  const [postsTotalPages, setPostsTotalPages] = useState(1);
  const [postsTotalCount, setPostsTotalCount] = useState(0);
  const [postsSearch, setPostsSearch] = useState("");
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [postsError, setPostsError] = useState("");

  // Action Loading & Modal State
  const [actionLoading, setActionLoading] = useState(false);
  const [banModalUser, setBanModalUser] = useState(null);
  const [deleteModalPost, setDeleteModalPost] = useState(null);

  // Debounce refs
  const usersSearchTimeout = useRef(null);
  const postsSearchTimeout = useRef(null);

  // ----------------------------------------------------
  // 1. Fetch Dashboard Stats
  // ----------------------------------------------------
  const fetchStats = useCallback(async () => {
    try {
      setLoadingStats(true);
      setStatsError("");
      const res = await getDashboardStats();
      if (res.success && res.stats) {
        setStats(res.stats);
      } else {
        setStatsError(res.message || "Failed to load dashboard statistics.");
      }
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 401) {
        setStatsError("Access denied. Admin privileges required.");
      } else {
        setStatsError(
          err.response?.data?.message || "Failed to load dashboard statistics.",
        );
      }
    } finally {
      setLoadingStats(false);
    }
  }, []);

  // ----------------------------------------------------
  // 2. Fetch Users
  // ----------------------------------------------------
  const fetchUsers = useCallback(async (page = 1, search = "") => {
    try {
      setLoadingUsers(true);
      setUsersError("");
      const res = await getAdminUsers({ page, limit: 15, search });
      if (res.success) {
        setUsers(res.users || []);
        setUsersPage(res.currentPage || 1);
        setUsersTotalPages(res.totalPages || 1);
        setUsersTotalCount(res.totalUsers || 0);
      } else {
        setUsersError(res.message || "Failed to load users.");
      }
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 401) {
        setUsersError("Access denied. Admin privileges required.");
      } else {
        setUsersError(
          err.response?.data?.message || "Unable to fetch users list.",
        );
      }
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  // ----------------------------------------------------
  // 3. Fetch Posts
  // ----------------------------------------------------
  const fetchPosts = useCallback(async (page = 1, search = "") => {
    try {
      setLoadingPosts(true);
      setPostsError("");
      const res = await getAdminPosts({ page, limit: 15, search });
      if (res.success) {
        setPosts(res.posts || []);
        setPostsPage(res.currentPage || 1);
        setPostsTotalPages(res.totalPages || 1);
        setPostsTotalCount(res.totalPosts || 0);
      } else {
        setPostsError(res.message || "Failed to load posts.");
      }
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 401) {
        setPostsError("Access denied. Admin privileges required.");
      } else {
        setPostsError(
          err.response?.data?.message || "Unable to fetch posts list.",
        );
      }
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  // Initial Load
  useEffect(() => {
    fetchStats();
    fetchUsers(1, "");
    fetchPosts(1, "");
  }, [fetchStats, fetchUsers, fetchPosts]);

  // Handle User Search Change with debounce
  const handleUserSearchChange = (e) => {
    const val = e.target.value;
    setUsersSearch(val);
    if (usersSearchTimeout.current) clearTimeout(usersSearchTimeout.current);
    usersSearchTimeout.current = setTimeout(() => {
      fetchUsers(1, val.trim());
    }, 400);
  };

  // Handle Post Search Change with debounce
  const handlePostSearchChange = (e) => {
    const val = e.target.value;
    setPostsSearch(val);
    if (postsSearchTimeout.current) clearTimeout(postsSearchTimeout.current);
    postsSearchTimeout.current = setTimeout(() => {
      fetchPosts(1, val.trim());
    }, 400);
  };

  // ----------------------------------------------------
  // User Actions: Ban / Unban
  // ----------------------------------------------------
  const handleConfirmBanToggle = async () => {
    if (!banModalUser) return;
    try {
      setActionLoading(true);
      const res = await toggleBanUser(banModalUser._id);
      if (res.success) {
        setUsers((prev) =>
          prev.map((u) =>
            u._id === banModalUser._id ? { ...u, isBanned: res.isBanned } : u,
          ),
        );
        setBanModalUser(null);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update user ban status.");
    } finally {
      setActionLoading(false);
    }
  };

  // ----------------------------------------------------
  // Post Actions: Pin, Verify, Delete
  // ----------------------------------------------------
  const handleTogglePin = async (post) => {
    try {
      const res = await togglePinPost(post._id);
      if (res.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p._id === post._id ? { ...p, isPinned: res.isPinned } : p,
          ),
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to toggle pin status.");
    }
  };

  const handleToggleVerify = async (post) => {
    try {
      const res = await toggleVerifyPost(post._id);
      if (res.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p._id === post._id ? { ...p, isVerified: res.isVerified } : p,
          ),
        );
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Failed to toggle project verification.",
      );
    }
  };

  const handleConfirmDeletePost = async () => {
    if (!deleteModalPost) return;
    try {
      setActionLoading(true);
      const res = await deleteAdminPost(deleteModalPost._id);
      if (res.success) {
        setPosts((prev) => prev.filter((p) => p._id !== deleteModalPost._id));
        setPostsTotalCount((prev) => Math.max(0, prev - 1));
        setStats((prev) => ({
          ...prev,
          totalPosts: Math.max(0, prev.totalPosts - 1),
        }));
        setDeleteModalPost(null);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete post.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-outline-variant/30 bg-surface-container-lowest/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/feed")}
              className="flex items-center gap-1.5 rounded-lg border border-outline-variant/40 px-3 py-1.5 text-xs font-medium text-on-surface-variant transition hover:border-primary hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to App</span>
            </button>

            <div className="h-4 w-[1px] bg-outline-variant/40" />

            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-500/20 text-purple-300 ring-1 ring-purple-500/30">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-headline text-base font-bold text-on-surface sm:text-lg">
                    Admin Dashboard
                  </h1>
                  <Badge variant="admin" className="text-[10px]">
                    Admin Mode
                  </Badge>
                </div>
                <p className="text-[11px] text-on-surface-variant">
                  Manage the CampusCode community.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              onClick={() => {
                fetchStats();
                fetchUsers(usersPage, usersSearch);
                fetchPosts(postsPage, postsSearch);
              }}
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mx-auto flex max-w-7xl gap-2 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
              activeTab === "overview"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
              activeTab === "users"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Users</span>
            {usersTotalCount > 0 && (
              <span className="rounded-full bg-surface-container-high px-1.5 py-0.2 text-[10px] text-on-surface-variant">
                {usersTotalCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("posts")}
            className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
              activeTab === "posts"
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Posts & Moderation</span>
            {postsTotalCount > 0 && (
              <span className="rounded-full bg-surface-container-high px-1.5 py-0.2 text-[10px] text-on-surface-variant">
                {postsTotalCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* ========================================================= */}
        {/* TAB 1: OVERVIEW & STATS CARDS                             */}
        {/* ========================================================= */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div>
              <h2 className="font-headline text-xl font-bold text-on-surface">
                Community Overview
              </h2>
              <p className="text-xs text-on-surface-variant">
                Real-time metrics and overall health of CampusCode.
              </p>
            </div>

            {/* Error state for stats */}
            {statsError && (
              <div className="flex items-center justify-between rounded-xl border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
                <span>{statsError}</span>
                <button
                  type="button"
                  onClick={fetchStats}
                  className="font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Stats Cards Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {/* Total Users */}
              <div className="rounded-2xl border border-outline-variant/40 bg-surface-container p-5 transition hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-on-surface-variant">
                    Total Users
                  </span>
                  <div className="rounded-lg bg-sky-500/10 p-2 text-sky-400">
                    <Users className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-3">
                  {loadingStats ? (
                    <div className="h-8 w-16 animate-pulse rounded bg-surface-container-high" />
                  ) : (
                    <p className="font-headline text-2xl font-bold text-on-surface">
                      {stats.totalUsers.toLocaleString()}
                    </p>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-on-surface-variant">
                  Registered developer accounts
                </p>
              </div>

              {/* Total Posts */}
              <div className="rounded-2xl border border-outline-variant/40 bg-surface-container p-5 transition hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-on-surface-variant">
                    Total Posts
                  </span>
                  <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400">
                    <FileText className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-3">
                  {loadingStats ? (
                    <div className="h-8 w-16 animate-pulse rounded bg-surface-container-high" />
                  ) : (
                    <p className="font-headline text-2xl font-bold text-on-surface">
                      {stats.totalPosts.toLocaleString()}
                    </p>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-on-surface-variant">
                  Total shared community posts
                </p>
              </div>

              {/* Total Comments */}
              <div className="rounded-2xl border border-outline-variant/40 bg-surface-container p-5 transition hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-on-surface-variant">
                    Total Comments
                  </span>
                  <div className="rounded-lg bg-amber-500/10 p-2 text-amber-400">
                    <MessageSquare className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-3">
                  {loadingStats ? (
                    <div className="h-8 w-16 animate-pulse rounded bg-surface-container-high" />
                  ) : (
                    <p className="font-headline text-2xl font-bold text-on-surface">
                      {stats.totalComments.toLocaleString()}
                    </p>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-on-surface-variant">
                  Discussions & feedback
                </p>
              </div>

              {/* Total Projects */}
              <div className="rounded-2xl border border-outline-variant/40 bg-surface-container p-5 transition hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-on-surface-variant">
                    Total Projects
                  </span>
                  <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
                    <FolderGit2 className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-3">
                  {loadingStats ? (
                    <div className="h-8 w-16 animate-pulse rounded bg-surface-container-high" />
                  ) : (
                    <p className="font-headline text-2xl font-bold text-on-surface">
                      {stats.totalProjects.toLocaleString()}
                    </p>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-on-surface-variant">
                  Showcased student builds
                </p>
              </div>

              {/* Verified Users */}
              <div className="rounded-2xl border border-outline-variant/40 bg-surface-container p-5 transition hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-on-surface-variant">
                    Verified Users
                  </span>
                  <div className="rounded-lg bg-sky-500/10 p-2 text-sky-400">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-3">
                  {loadingStats ? (
                    <div className="h-8 w-16 animate-pulse rounded bg-surface-container-high" />
                  ) : (
                    <p className="font-headline text-2xl font-bold text-on-surface">
                      {stats.verifiedUsers.toLocaleString()}
                    </p>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-on-surface-variant">
                  Email verified accounts
                </p>
              </div>
            </div>

            {/* Quick Actions / Moderation Shortlinks */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-outline-variant/40 bg-surface-container p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-3 text-primary">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-headline text-base font-bold text-on-surface">
                      User Management
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      Inspect user profiles, manage roles, and review banned
                      accounts.
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" onClick={() => setActiveTab("users")}>
                    Manage Users
                  </Button>
                </div>
              </div>

              <div className="rounded-2xl border border-outline-variant/40 bg-surface-container p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-tertiary/10 p-3 text-tertiary">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-headline text-base font-bold text-on-surface">
                      Post Moderation
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      Pin trending announcements, verify student projects, or
                      remove spam.
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" onClick={() => setActiveTab("posts")}>
                    Moderate Posts
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: USER MANAGEMENT                                    */}
        {/* ========================================================= */}
        {activeTab === "users" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-headline text-xl font-bold text-on-surface">
                  User Management
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Search, monitor, and regulate user privileges.
                </p>
              </div>

              {/* Search user */}
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
                <input
                  type="text"
                  value={usersSearch}
                  onChange={handleUserSearchChange}
                  placeholder="Search by name, @username or email..."
                  className="w-full rounded-full border border-outline-variant/40 bg-surface-container-high/80 py-2 pl-9 pr-8 text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {usersSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setUsersSearch("");
                      fetchUsers(1, "");
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-on-surface-variant hover:text-on-surface"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Error state */}
            {usersError && (
              <div className="flex items-center justify-between rounded-xl border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
                <span>{usersError}</span>
                <button
                  type="button"
                  onClick={() => fetchUsers(usersPage, usersSearch)}
                  className="font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Users Table / List */}
            <div className="overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container shadow-xl">
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-outline-variant/30 bg-surface-container-high/50 font-mono uppercase tracking-wider text-on-surface-variant">
                    <tr>
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Points</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20">
                    {loadingUsers ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i} className="animate-pulse">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-surface-container-high" />
                              <div className="space-y-1.5">
                                <div className="h-3 w-24 rounded bg-surface-container-high" />
                                <div className="h-2.5 w-16 rounded bg-surface-container-high" />
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-3 w-32 rounded bg-surface-container-high" />
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-5 w-14 rounded-full bg-surface-container-high" />
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-5 w-14 rounded-full bg-surface-container-high" />
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-3 w-10 rounded bg-surface-container-high" />
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-3 w-20 rounded bg-surface-container-high" />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="ml-auto h-7 w-16 rounded bg-surface-container-high" />
                          </td>
                        </tr>
                      ))
                    ) : users.length > 0 ? (
                      users.map((user) => (
                        <tr
                          key={user._id}
                          className="transition hover:bg-surface-container-high/40"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <Link to={`/profile/${user.username}`}>
                                <Avatar
                                  src={user.avatar}
                                  alt={user.name}
                                  size="sm"
                                />
                              </Link>
                              <div className="min-w-0">
                                <Link
                                  to={`/profile/${user.username}`}
                                  className="truncate font-semibold text-on-surface hover:text-primary"
                                >
                                  {user.name}
                                </Link>
                                <p className="font-mono text-[11px] text-on-surface-variant">
                                  @{user.username}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-on-surface-variant">
                            {user.email}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                user.role === "admin" ? "admin" : "default"
                              }
                            >
                              {user.role}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              {user.isBanned ? (
                                <Badge variant="danger" icon={UserX}>
                                  Banned
                                </Badge>
                              ) : (
                                <Badge variant="success" icon={UserCheck}>
                                  Active
                                </Badge>
                              )}
                              {user.isVerified && (
                                <Badge variant="verified">Verified</Badge>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono font-semibold text-primary">
                            {user.points || 0}
                          </td>
                          <td className="px-4 py-3 text-on-surface-variant">
                            {user.createdAt
                              ? new Date(user.createdAt).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )
                              : "N/A"}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {user.role === "admin" ? (
                              <span
                                className="inline-flex items-center gap-1 text-[11px] text-on-surface-variant/70"
                                title="Admin accounts cannot be banned"
                              >
                                <Lock className="h-3 w-3" />
                                Protected
                              </span>
                            ) : user.isBanned ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setBanModalUser(user)}
                                className="border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
                              >
                                Unban
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => setBanModalUser(user)}
                              >
                                Ban
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center">
                          <EmptyState
                            icon={Users}
                            title="No users found"
                            description={
                              usersSearch
                                ? `No users matching "${usersSearch}".`
                                : "There are no users registered yet."
                            }
                          />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Users Pagination */}
              {!loadingUsers && usersTotalPages > 1 && (
                <div className="flex items-center justify-between border-t border-outline-variant/30 px-4 py-3 text-xs text-on-surface-variant">
                  <span>
                    Page {usersPage} of {usersTotalPages} ({usersTotalCount}{" "}
                    total users)
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={usersPage <= 1}
                      onClick={() =>
                        fetchUsers(usersPage - 1, usersSearch)
                      }
                      icon={ChevronLeft}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={usersPage >= usersTotalPages}
                      onClick={() =>
                        fetchUsers(usersPage + 1, usersSearch)
                      }
                      icon={ChevronRight}
                      iconPosition="right"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: POST MODERATION                                    */}
        {/* ========================================================= */}
        {activeTab === "posts" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-headline text-xl font-bold text-on-surface">
                  Post Moderation
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Review, pin, verify, and moderate community posts.
                </p>
              </div>

              {/* Search posts */}
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
                <input
                  type="text"
                  value={postsSearch}
                  onChange={handlePostSearchChange}
                  placeholder="Search title or content..."
                  className="w-full rounded-full border border-outline-variant/40 bg-surface-container-high/80 py-2 pl-9 pr-8 text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {postsSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setPostsSearch("");
                      fetchPosts(1, "");
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-on-surface-variant hover:text-on-surface"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Error state */}
            {postsError && (
              <div className="flex items-center justify-between rounded-xl border border-error/30 bg-error-container/20 px-4 py-3 text-sm text-error">
                <span>{postsError}</span>
                <button
                  type="button"
                  onClick={() => fetchPosts(postsPage, postsSearch)}
                  className="font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Posts Table / List */}
            <div className="overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-container shadow-xl">
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-outline-variant/30 bg-surface-container-high/50 font-mono uppercase tracking-wider text-on-surface-variant">
                    <tr>
                      <th className="px-4 py-3">Author</th>
                      <th className="px-4 py-3">Post Title</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Metrics</th>
                      <th className="px-4 py-3">Badges</th>
                      <th className="px-4 py-3">Created</th>
                      <th className="px-4 py-3 text-right">Moderation Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20">
                    {loadingPosts ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i} className="animate-pulse">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-surface-container-high" />
                              <div className="space-y-1.5">
                                <div className="h-3 w-20 rounded bg-surface-container-high" />
                                <div className="h-2.5 w-14 rounded bg-surface-container-high" />
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-3 w-48 rounded bg-surface-container-high" />
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-5 w-14 rounded-full bg-surface-container-high" />
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-3 w-24 rounded bg-surface-container-high" />
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-5 w-14 rounded-full bg-surface-container-high" />
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-3 w-20 rounded bg-surface-container-high" />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="ml-auto h-7 w-28 rounded bg-surface-container-high" />
                          </td>
                        </tr>
                      ))
                    ) : posts.length > 0 ? (
                      posts.map((post) => {
                        const author = post.author || {};
                        return (
                          <tr
                            key={post._id}
                            className="transition hover:bg-surface-container-high/40"
                          >
                            {/* Author */}
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                <Link to={`/profile/${author.username}`}>
                                  <Avatar
                                    src={author.avatar}
                                    alt={author.name}
                                    size="sm"
                                  />
                                </Link>
                                <div className="min-w-0">
                                  <Link
                                    to={`/profile/${author.username}`}
                                    className="truncate font-semibold text-on-surface hover:text-primary"
                                  >
                                    {author.name || author.username || "Unknown"}
                                  </Link>
                                  <p className="font-mono text-[11px] text-on-surface-variant">
                                    @{author.username || "user"}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {/* Title & Preview Link */}
                            <td className="max-w-xs px-4 py-3">
                              <Link
                                to={`/posts/${post._id}`}
                                className="group flex items-center gap-1.5 font-bold text-on-surface transition hover:text-primary"
                              >
                                <span className="truncate">{post.title}</span>
                                <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition group-hover:opacity-100" />
                              </Link>
                              <p className="mt-0.5 line-clamp-1 text-[11px] text-on-surface-variant">
                                {post.content}
                              </p>
                            </td>

                            {/* Type */}
                            <td className="px-4 py-3">
                              <Badge variant="primary">{post.postType}</Badge>
                            </td>

                            {/* Metrics */}
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5 text-on-surface-variant">
                                <span className="flex items-center gap-1">
                                  <Eye className="h-3.5 w-3.5" />
                                  {post.views || 0}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Heart className="h-3.5 w-3.5 text-rose-400" />
                                  {post.likes?.length || 0}
                                </span>
                                <span className="flex items-center gap-1">
                                  <MessageCircle className="h-3.5 w-3.5" />
                                  {post.commentsCount || 0}
                                </span>
                              </div>
                            </td>

                            {/* Badges */}
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap items-center gap-1">
                                {post.isPinned && (
                                  <Badge variant="tertiary" icon={Pin}>
                                    Pinned
                                  </Badge>
                                )}
                                {post.isVerified && (
                                  <Badge variant="verified">Verified</Badge>
                                )}
                                {!post.isPinned && !post.isVerified && (
                                  <span className="text-[11px] text-on-surface-variant/60">
                                    Standard
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Created Date */}
                            <td className="px-4 py-3 text-on-surface-variant">
                              {post.createdAt
                                ? new Date(post.createdAt).toLocaleDateString(
                                    "en-IN",
                                    {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    },
                                  )
                                : "N/A"}
                            </td>

                            {/* Actions */}
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Toggle Pin */}
                                <button
                                  type="button"
                                  onClick={() => handleTogglePin(post)}
                                  title={post.isPinned ? "Unpin Post" : "Pin Post"}
                                  className={`rounded-lg p-1.5 transition ${
                                    post.isPinned
                                      ? "bg-tertiary/20 text-tertiary hover:bg-tertiary/30"
                                      : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                                  }`}
                                >
                                  {post.isPinned ? (
                                    <PinOff className="h-4 w-4" />
                                  ) : (
                                    <Pin className="h-4 w-4" />
                                  )}
                                </button>

                                {/* Toggle Verify */}
                                <button
                                  type="button"
                                  onClick={() => handleToggleVerify(post)}
                                  title={
                                    post.isVerified
                                      ? "Remove Verification"
                                      : "Verify Project"
                                  }
                                  className={`rounded-lg p-1.5 transition ${
                                    post.isVerified
                                      ? "bg-sky-500/20 text-sky-400 hover:bg-sky-500/30"
                                      : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                                  }`}
                                >
                                  {post.isVerified ? (
                                    <XCircle className="h-4 w-4" />
                                  ) : (
                                    <CheckCircle2 className="h-4 w-4" />
                                  )}
                                </button>

                                {/* Delete Post */}
                                <button
                                  type="button"
                                  onClick={() => setDeleteModalPost(post)}
                                  title="Delete Post"
                                  className="rounded-lg p-1.5 text-error/80 transition hover:bg-error-container/40 hover:text-error"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center">
                          <EmptyState
                            icon={FileText}
                            title="No posts found"
                            description={
                              postsSearch
                                ? `No posts matching "${postsSearch}".`
                                : "There are no posts available for moderation."
                            }
                          />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Posts Pagination */}
              {!loadingPosts && postsTotalPages > 1 && (
                <div className="flex items-center justify-between border-t border-outline-variant/30 px-4 py-3 text-xs text-on-surface-variant">
                  <span>
                    Page {postsPage} of {postsTotalPages} ({postsTotalCount}{" "}
                    total posts)
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={postsPage <= 1}
                      onClick={() =>
                        fetchPosts(postsPage - 1, postsSearch)
                      }
                      icon={ChevronLeft}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={postsPage >= postsTotalPages}
                      onClick={() =>
                        fetchPosts(postsPage + 1, postsSearch)
                      }
                      icon={ChevronRight}
                      iconPosition="right"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* MODAL 1: BAN / UNBAN CONFIRMATION                         */}
      {/* ========================================================= */}
      <Modal
        isOpen={Boolean(banModalUser)}
        onClose={() => setBanModalUser(null)}
        title={banModalUser?.isBanned ? "Unban User" : "Ban User"}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div
              className={`rounded-full p-3 ${
                banModalUser?.isBanned
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-error-container/40 text-error"
              }`}
            >
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-on-surface">
                {banModalUser?.isBanned ? "Restore user access?" : "Restrict user access?"}
              </p>
              <p className="font-mono text-xs text-on-surface-variant">
                @{banModalUser?.username} ({banModalUser?.name})
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-on-surface-variant">
            {banModalUser?.isBanned
              ? "Unbanning this user will restore their ability to log in, create posts, write comments, and participate in CampusCode activities."
              : "Banning this user will immediately block their account from accessing CampusCode features and participating in community discussions."}
          </p>

          <div className="flex justify-end gap-2 pt-3 border-t border-outline-variant/30">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setBanModalUser(null)}
            >
              Cancel
            </Button>
            <Button
              variant={banModalUser?.isBanned ? "primary" : "danger"}
              size="sm"
              loading={actionLoading}
              onClick={handleConfirmBanToggle}
            >
              {banModalUser?.isBanned ? "Confirm Unban" : "Confirm Ban"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ========================================================= */}
      {/* MODAL 2: DELETE POST CONFIRMATION                         */}
      {/* ========================================================= */}
      <Modal
        isOpen={Boolean(deleteModalPost)}
        onClose={() => setDeleteModalPost(null)}
        title="Delete Post"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-error-container/40 p-3 text-error">
              <Trash2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-on-surface">
                Permanently delete this post?
              </p>
              <p className="line-clamp-1 text-xs text-on-surface-variant">
                "{deleteModalPost?.title}"
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-on-surface-variant">
            This action cannot be undone. All attached Cloudinary media,
            associated comments, notifications, and points history linked to this
            post will be permanently removed.
          </p>

          <div className="flex justify-end gap-2 pt-3 border-t border-outline-variant/30">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteModalPost(null)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={actionLoading}
              onClick={handleConfirmDeletePost}
            >
              Delete Post
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminPanel;
