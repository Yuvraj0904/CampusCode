import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/common/Sidebar";
import Header from "./components/common/Header";
import RightSidebar from "./components/common/RightSidebar";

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

  const handleCreatePost = () => {
    // Create Post modal/page will be connected later.
    console.log("Create Post clicked");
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
      <div className="min-h-screen lg:pl-60 xl:pr-75">
        <Header
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
          isMobileMenuOpen={mobileMenuOpen}
          onCreatePostClick={handleCreatePost}
        />

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Routes>
            {/* Public */}
            <Route path="/" element={<PlaceholderPage title="CampusCode" />} />

            <Route path="/login" element={<PlaceholderPage title="Login" />} />

            <Route
              path="/register"
              element={<PlaceholderPage title="Register" />}
            />

            <Route
              path="/forgot-password"
              element={<PlaceholderPage title="Forgot Password" />}
            />

            <Route
              path="/reset-password/:token"
              element={<PlaceholderPage title="Reset Password" />}
            />

            <Route
              path="/verify-email/:token"
              element={<PlaceholderPage title="Verify Email" />}
            />

            {/* Authenticated */}
            <Route
              path="/feed"
              element={<PlaceholderPage title="Home Feed" />}
            />

            <Route
              path="/explore"
              element={<PlaceholderPage title="Explore" />}
            />

            <Route
              path="/posts/:id"
              element={<PlaceholderPage title="Post Details" />}
            />

            <Route
              path="/create-post"
              element={<PlaceholderPage title="Create Post" />}
            />

            <Route
              path="/profile/:username"
              element={<PlaceholderPage title="Profile" />}
            />

            <Route
              path="/settings"
              element={<PlaceholderPage title="Settings" />}
            />

            <Route
              path="/notifications"
              element={<PlaceholderPage title="Notifications" />}
            />

            <Route
              path="/leaderboard"
              element={<PlaceholderPage title="Leaderboard" />}
            />

            <Route
              path="/saved"
              element={<PlaceholderPage title="Saved Posts" />}
            />

            {/* Admin */}
            <Route
              path="/admin/dashboard"
              element={<PlaceholderPage title="Admin Dashboard" />}
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/feed" replace />} />
          </Routes>
        </main>
      </div>

      {/* Desktop Right Sidebar */}
      <RightSidebar />
    </div>
  );
};
export default AppShell;
