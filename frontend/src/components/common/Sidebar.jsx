import React from "react";
import { NavLink } from "react-router-dom";
import Logo from "./Logo";
import Avatar from "./Avatar";
import Button from "./Button";
import { useAuth } from "../../context/AuthContext";
import {
  Home,
  Compass,
  Trophy,
  Bookmark,
  Bell,
  Settings,
  PlusSquare,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

const Sidebar = ({ onCreatePostClick, className = "" }) => {
  const { user } = useAuth();

  const navItems = [
    { label: "Home Feed", path: "/feed", icon: Home },
    { label: "Explore", path: "/explore", icon: Compass },
    { label: "Leaderboard", path: "/leaderboard", icon: Trophy },
    { label: "Saved Posts", path: "/saved", icon: Bookmark },
    { label: "Notifications", path: "/notifications", icon: Bell },
  ];

  if (user?.role === "admin") {
    navItems.push({ label: "Admin Panel", path: "/admin/dashboard", icon: ShieldCheck });
  }

  return (
    <aside
      className={`flex flex-col h-screen fixed left-0 top-0 bg-surface-lowest border-r border-white/5 w-60 p-5 z-40 ${className}`}
    >
      {/* Brand Logo */}
      <div className="mb-8 px-2">
        <Logo size="md" />
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto hide-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? "bg-primary/10 text-primary font-semibold shadow-sm border border-primary/20"
                    : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60"
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Create Post Action CTA */}
      <div className="my-4">
        <Button
          variant="primary"
          fullWidth
          icon={PlusSquare}
          onClick={onCreatePostClick}
          className="shadow-lg shadow-indigo-500/20"
        >
          Create Post
        </Button>
      </div>

      {/* Footer / User Profile snippet */}
      <div className="pt-4 border-t border-white/5 space-y-3">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              isActive
                ? "text-primary bg-primary/10"
                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
            }`
          }
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </NavLink>

        {user ? (
          <NavLink
            to={`/profile/${user.username}`}
            className="flex items-center gap-3 p-2 bg-surface-container rounded-xl border border-outline-variant/40 hover:border-primary/40 transition-all"
          >
            <Avatar src={user.avatar} alt={user.name} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-on-surface truncate">
                {user.name}
              </p>
              <p className="text-[11px] text-on-surface-variant truncate font-mono">
                @{user.username}
              </p>
            </div>
          </NavLink>
        ) : (
          <div className="flex gap-2 pt-1">
            <NavLink to="/login" className="w-full">
              <Button variant="secondary" size="sm" fullWidth>
                Log In
              </Button>
            </NavLink>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
