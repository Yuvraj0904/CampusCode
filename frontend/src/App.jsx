import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import CreatePost from "./pages/CreatePost";
import Sidebar from "./components/common/Sidebar";
import Header from "./components/common/Header";
import RightSidebar from "./components/common/RightSidebar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmail from "./pages/VerifyEmail";
import ProtectedRoute from "./routes/ProtectedRoute";
import Feed from "./pages/Feed";
import PostDetail from "./pages/PostDetail";
import AdminRoute from "./routes/AdminRoute";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import Leaderboard from "./pages/Leaderboard";
import SavedPosts from "./pages/SavedPosts";
import Explore from "./pages/Explore";
import AdminPanel from "./pages/AdminPanel";
import Settings from "./pages/Settings";
const PlaceholderPage = ({ title }) => {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="text-center">
        <h1 className="font-headline text-3xl font-bold text-on-surface">
          {title}
        </h1>

        <p className="mt-2 text-sm text-on-surface-variant">
          This page will be implemented next.
        </p>
      </div>
    </div>
  );
};

const AppShell = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const handleCreatePost = () => {
    navigate("/create-post");
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      {/* Desktop Sidebar */}
      <Sidebar
        onCreatePostClick={handleCreatePost}
        className="hidden lg:flex"
      />

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />

          <Sidebar
            onCreatePostClick={handleCreatePost}
            className="flex lg:hidden"
          />
        </>
      )}

      {/* Main Application Area */}
      <div className="min-h-screen lg:pl-[240px] xl:pr-[300px]">
        <Header
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
          isMobileMenuOpen={mobileMenuOpen}
          onCreatePostClick={handleCreatePost}
        />

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Routes>
            {/* Feed */}
            <Route path="/feed" element={<Feed />} />

            {/* Explore */}
            <Route
              path="/explore"
              element={<Explore />}
            />


            {/* Post */}
            <Route path="/posts/:id" element={<PostDetail />} />

            {/* Create Post */}
            <Route path="/create-post" element={<CreatePost />} />

            {/* Profile */}
            <Route
              path="/profile/:username"
              element={<Profile />}
            />

            <Route
              path="/profile/:username/edit"
              element={<EditProfile />}
            />

            {/* Settings */}
            <Route
              path="/settings"
              element={<Settings />}
            />

            {/* Notifications */}
            <Route
              path="/notifications"
              element={<Notifications />}
            />

            {/* Leaderboard */}
            <Route
              path="/leaderboard"
              element={<Leaderboard />}
            />

            {/* Saved */}
            <Route
              path="/saved"
              element={<SavedPosts />}
            />
          </Routes>
        </main>
      </div>

      {/* Right Sidebar */}
      <RightSidebar />
    </div>
  );
};

const App = () => {
  return (
    <Routes>
      {/* ================= PUBLIC ================= */}

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route path="/verify-email/:token" element={<VerifyEmail />} />

      {/* ================= PROTECTED ================= */}

      <Route element={<ProtectedRoute />}>
        <Route path="/*" element={<AppShell />} />
      </Route>

      {/* ================= ADMIN ================= */}

      <Route element={<AdminRoute />}>
        <Route
          path="/admin/dashboard"
          element={<AdminPanel />}
        />
      </Route>

      {/* ================= FALLBACK ================= */}

      <Route path="*" element={<Navigate to="/feed" replace />} />
    </Routes>
  );
};

export default App;
